import { createHash } from "node:crypto";
import { isDeepStrictEqual } from "node:util";
import { Prisma } from "@prisma/client";
import { prisma } from "../../config/db.js";
import { AppError } from "../../shared/errors/AppError.js";
import { generateSlug } from "../../shared/utils/slugify.js";
import { verifyRecaptchaToken } from "../../shared/services/recaptcha.service.js";
import { queueAdminNotificationEmail } from "../../shared/services/notification.service.js";
import { findSettingByKey, upsertSetting } from "../cms/cms.repository.js";
import * as contactService from "../contacts/contacts.service.js";
import { getDefinition, getSettings, serializeSubmission } from "./dynamic-forms.definition.js";
import { buildSubmissionSchema } from "./dynamic-forms.validation.js";
import xss from "xss";

const ROUTING_KEY = "contact_routing_settings";
const fail = (message, status) => { throw new AppError(message, status); };
const published = { isActive: true, status: "PUBLISHED" };
const adminForm = form => ({
  ...form, title: form.name, schema: getDefinition(form), settings: getSettings(form)
});
const publicForm = form => ({
  id: form.id, title: form.name, slug: form.slug, description: form.description,
  schema: getDefinition(form), settings: getSettings(form), version: form.version
});

export const getRouting = async () => {
  const value = (await findSettingByKey(ROUTING_KEY))?.value?.content;
  return {
    notifyEmails: Array.isArray(value?.notifyEmails) ? value.notifyEmails : [],
    defaultFormId: value?.defaultFormId || null
  };
};

export const updateRouting = async (body, actorId) => {
  if (body.defaultFormId && !await prisma.contactForm.findFirst({ where: { id: body.defaultFormId, ...published } }))
    fail("Choose a published default form.", 400);
  await upsertSetting(ROUTING_KEY, { content: body }, actorId);
  return body;
};

const recipientsFor = async form => {
  if (Array.isArray(form.notifyEmails) && form.notifyEmails.length) return form.notifyEmails;
  return (await getRouting()).notifyEmails;
};

export const listForms = async query => {
  const { page, limit, search, status } = query;
  const where = {
    ...(status ? { status } : {}),
    ...(search ? { OR: [{ name: { contains: search } }, { slug: { contains: search } }] } : {})
  };
  const [records, total] = await prisma.$transaction([
    prisma.contactForm.findMany({
      where, skip: (page - 1) * limit, take: limit,
      orderBy: [{ updatedAt: "desc" }, { id: "desc" }],
      select: { id: true, name: true, slug: true, status: true, isActive: true, version: true, updatedAt: true,
        _count: { select: { submissions: { where: { deletedAt: null } } } } }
    }),
    prisma.contactForm.count({ where })
  ]);
  return {
    data: records.map(record => ({ ...record, title: record.name })),
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) }
  };
};

export const publishedList = () => prisma.contactForm.findMany({
  where: published, orderBy: { name: "asc" }, select: { id: true, name: true, slug: true }
}).then(forms => forms.map(form => ({ ...form, title: form.name })));

export const getAdminForm = async id => {
  const form = await prisma.contactForm.findUnique({ where: { id } });
  if (!form) fail("Form not found.", 404);
  return adminForm(form);
};

const formWrite = (body, version, actorId, slug) => ({
  name: body.title, slug, ...(body.description !== undefined ? { description: body.description } : {}),
  status: body.status, isActive: body.status === "PUBLISHED",
  schema: { version, fields: body.schema.fields }, version,
  settings: { submitButton: body.settings.submitButton },
  successMessage: body.settings.successAction.message,
  redirectUrl: body.settings.successAction.type === "redirect" ? body.settings.successAction.redirectUrl : null,
  ...(body.notifyEmails !== undefined ? { notifyEmails: body.notifyEmails } : {}),
  updatedById: actorId
});

const uniqueSlug = (body, current) => {
  const slug = body.slug || current?.slug || generateSlug(body.title).slice(0, 100).replace(/-+$/, "");
  if (slug === "default" || !/^[a-z0-9-]{1,100}$/.test(slug)) fail("Enter a valid form slug.", 400);
  return slug;
};

const translateConflict = error => {
  if (error.code === "P2002") fail("This form slug is already in use.", 409);
  if (error.code === "P2034") fail("Concurrent form update. Reload and try again.", 409);
  throw error;
};

export const createForm = async (body, actorId) => {
  try {
    return adminForm(await prisma.contactForm.create({
      data: { ...formWrite(body, 1, actorId, uniqueSlug(body)), authorId: actorId }
    }));
  } catch (error) { translateConflict(error); }
};

export const updateForm = async (id, body, actorId) => {
  const form = await prisma.contactForm.findUnique({ where: { id } });
  if (!form) fail("Form not found.", 404);
  if (body.schema.version !== form.version) fail("Form version changed. Reload before editing.", 409);
  const changed = !isDeepStrictEqual(getDefinition(form).fields, body.schema.fields);
  const version = form.version + (changed ? 1 : 0);
  const data = formWrite(body, version, actorId, uniqueSlug(body, form));
  if (!form.schema && !changed) delete data.schema;
  try {
    const result = await prisma.contactForm.updateMany({ where: { id, updatedAt: form.updatedAt, version: form.version }, data });
    if (result.count !== 1) fail("Form changed. Reload and try again.", 409);
    return getAdminForm(id);
  } catch (error) { translateConflict(error); }
};

export const archiveForm = async (id, actorId) => {
  const result = await prisma.contactForm.updateMany({
    where: { id }, data: { status: "ARCHIVED", isActive: false, updatedById: actorId }
  });
  if (!result.count) fail("Form not found.", 404);
};

const findPublished = async selector => {
  const form = await prisma.contactForm.findFirst({ where: { ...selector, ...published } });
  if (!form) fail("Form is currently unavailable.", 404);
  return form;
};

export const getPublicForm = async selector => publicForm(await findPublished(selector));

export const getDefaultForm = async () => {
  const { defaultFormId } = await getRouting();
  return getPublicForm(defaultFormId ? { id: defaultFormId } : { slug: "main-contact" });
};

const hash = value => createHash("sha256").update(value).digest("hex");
const canonical = (fields, payload) => {
  const findKey = key => Object.keys(payload).find(value => value.toLowerCase() === key);
  const get = key => payload[findKey(key)] || "";
  const typed = type => fields.find(field => field.type === type && payload[field.key])?.key;
  const name = get("name") || get("fullname") || [get("firstname"), get("lastname")].filter(Boolean).join(" ");
  return {
    name: name.slice(0, 191), email: (payload[typed("email")] || "").slice(0, 191),
    phone: (get("phone") || payload[typed("phone")] || "").slice(0, 191) || null,
    subject: get("subject").slice(0, 191) || null, message: get("message") || null
  };
};

export const submitForm = async (selector, body, metadata) => {
  const form = await findPublished(selector);
  if (form.version !== body.formVersion) fail("Form has changed. Reload and try again.", 409);
  const definition = getDefinition(form);
  const parsed = await buildSubmissionSchema(definition.fields).parseAsync(body.payload);
  const payload = Object.fromEntries(definition.fields.map(field => [field.key, xss(parsed[field.key] || "")]));
  const payloadHash = hash(JSON.stringify(Object.keys(payload).sort().map(key => [key, payload[key]])));
  const identity = canonical(definition.fields, payload);
  await verifyRecaptchaToken(body.recaptchaToken, metadata.ipAddress);
  let submission;
  try {
    submission = await prisma.$transaction(async tx => {
      const latest = await tx.contactForm.findUnique({ where: { id: form.id } });
      if (!latest || !latest.isActive || latest.status !== "PUBLISHED" || latest.version !== form.version ||
          latest.updatedAt.getTime() !== form.updatedAt.getTime())
        fail("Form has changed. Reload and try again.", 409);
      const count = await tx.contactSubmission.count({
        where: { fingerprint: metadata.fingerprint, createdAt: { gte: new Date(Date.now() - 600000) } }
      });
      if (count >= 5) fail("Too many submissions. Try again in 10 minutes.", 429);

      const boundary = new Date(Date.now() - 3600000);
      const duplicate = await tx.contactSubmission.findFirst({
        where: { formId: form.id, deletedAt: null, createdAt: { gte: boundary },
          OR: [
            { payloadHash, ...(identity.email ? { email: identity.email } : { fingerprint: metadata.fingerprint }) },
            ...(identity.email && identity.message ? [{ email: identity.email, messageHash: hash(identity.message) }] : [])
          ]
        }, select: { id: true }
      });
      if (duplicate) fail("An identical submission already exists. Please wait before retrying.", 409);
      const created = await tx.contactSubmission.create({ data: {
        ...identity, payload, payloadHash,
        messageHash: identity.message ? hash(identity.message) : null,
        formId: form.id, formVersion: form.version, schemaSnapshot: definition,
        sourcePage: body.sourcePage || null, ...metadata,
        status: "NEW", isViewed: false
      } });
      await tx.contactSubmissionLog.create({ data: {
        submissionId: created.id, fromStatus: "NEW", toStatus: "NEW", note: "Submission created"
      } });
      return created;
    }, { isolationLevel: Prisma.TransactionIsolationLevel.Serializable });
  } catch (error) { translateConflict(error); }

  void recipientsFor(form).then(recipients => queueAdminNotificationEmail(submission, recipients, form.name))
    .catch(error => console.error("Contact notification could not be queued", error.code || "unknown"));
  return { submissionId: submission.id, successAction: getSettings(form).successAction };
};

const leadNotificationFilter = { deletedAt: null };

export const getLeadNotificationCount = async (userId, db = prisma) => {
  const user = await db.user.findUnique({
    where: { id: userId },
    select: { leadNotificationsSeenAt: true }
  });
  if (!user) fail("Account not found.", 404);

  const unreadCount = await db.contactSubmission.count({
    where: {
      ...leadNotificationFilter,
      createdAt: { gte: user.leadNotificationsSeenAt }
    }
  });
  return { unreadCount };
};

export const openLeadNotifications = async (userId, db = prisma) => {
  return db.$transaction(async tx => {
    const [row] = await tx.$queryRaw`SELECT CURRENT_TIMESTAMP(3) AS cutoff`;
    const cutoff = row.cutoff;

    const items = await tx.contactSubmission.findMany({
      where: {
        ...leadNotificationFilter,
        createdAt: { lt: cutoff }
      },
      orderBy: [{ createdAt: "desc" }, { id: "desc" }],
      take: 10,
      select: {
        id: true,
        formId: true,
        createdAt: true,
        form: { select: { name: true } }
      }
    });

    await tx.user.updateMany({
      where: { id: userId, leadNotificationsSeenAt: { lt: cutoff } },
      data: { leadNotificationsSeenAt: cutoff }
    });

    return { items, unreadCount: 0 };
  });
};

export const getFormSubmissions = async (id, query) => {
  if (!await prisma.contactForm.findUnique({ where: { id }, select: { id: true } })) fail("Form not found.", 404);
  const result = await contactService.getLeadSubmissionCollection({ ...query, formId: id });
  return { data: result.data.map(serializeSubmission), meta: result.meta };
};

export const getSubmission = async id => serializeSubmission(await contactService.getLeadDetailedAuditManifest(id));