import { z } from "zod";
import { safeRedirect } from "./dynamic-forms.definition.js";
import { RESERVED_SUBMISSION_EMAILS } from "../contacts/contacts.validation.js";

const reservedKeys = new Set(["__proto__", "prototype", "constructor"]);
const keySchema = z.string().min(1).max(64)
  .regex(/^[a-zA-Z0-9_]+$/)
  .refine(key => !reservedKeys.has(key.toLowerCase()), "Reserved data key");
const fieldDefinition = z.object({
  id: z.string().min(1).max(100),
  key: keySchema,
  type: z.enum(["text", "email", "phone", "textarea", "select"]),
  label: z.string().trim().min(1).max(150),
  placeholder: z.string().max(200).default(""),
  required: z.boolean().default(false),
  width: z.enum(["full", "half"]).default("full"),
  minLength: z.number().int().min(0).max(5000).optional(),
  maxLength: z.number().int().min(1).max(5000).optional(),
  rows: z.number().int().min(2).max(12).optional(),
  options: z.array(z.string().trim().min(1).max(191)).min(1).max(50).optional()
}).strict().superRefine((field, ctx) => {
  const text = ["text", "textarea"].includes(field.type);
  const fail = (key, message) => ctx.addIssue({ code: "custom", path: [key], message });
  if (!text && (field.minLength !== undefined || field.maxLength !== undefined))
    fail("maxLength", "Length settings are for text fields only.");
  if (text && (field.minLength || 0) > (field.maxLength || (field.type === "text" ? 191 : 5000)))
    fail("minLength", "Minimum length must not exceed maximum length.");
  if (field.rows !== undefined && field.type !== "textarea") fail("rows", "Rows are for textarea only.");
  if (field.type === "select") {
    if (!field.options?.length || new Set(field.options).size !== field.options.length)
      fail("options", "Please provide unique dropdown options.");
  } else if (field.options !== undefined) fail("options", "Only select fields can have options.");
});

const definitionSchema = z.object({
  version: z.number().int().positive().max(2147483646),
  fields: z.array(fieldDefinition).max(40)
}).strict().superRefine(({ fields }, ctx) => {
  for (const property of ["id", "key"]) {
    const values = fields.map(f => f[property].toLowerCase());
    if (new Set(values).size !== values.length)
      ctx.addIssue({ code: "custom", path: ["fields"], message: `Field ${property}s must be unique.` });
  }
});

export const recipientsSchema = z.array(z.string().trim().toLowerCase().max(191).email()).max(25)
  .transform(values => [...new Set(values)]);
const settingsSchema = z.object({
  submitButton: z.object({
    text: z.string().trim().min(1).max(80),
    processingText: z.string().trim().min(1).max(80)
  }).strict(),
  successAction: z.object({
    type: z.enum(["message", "redirect"]),
    message: z.string().trim().max(500),
    redirectUrl: z.string().trim().max(500).refine(safeRedirect, "Use a safe internal path.").optional()
  }).strict().superRefine((action, ctx) => {
    if (action.type === "redirect" && !action.redirectUrl)
      ctx.addIssue({ code: "custom", path: ["redirectUrl"], message: "Redirect path is required." });
  })
}).strict();

export const formStatus = z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]);
export const saveFormSchema = z.object({
  title: z.string().trim().min(2).max(100),
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9-]+$/).max(100).optional(),
  description: z.string().trim().max(2000).nullable().optional(),
  status: formStatus,
  schema: definitionSchema,
  settings: settingsSchema,
  notifyEmails: recipientsSchema.optional()
}).strict().superRefine((data, ctx) => {
  if (data.status === "PUBLISHED" && data.schema.fields.length === 0)
    ctx.addIssue({ code: "custom", path: ["schema", "fields"], message: "Add at least one field before publishing." });
});
export const formListQuery = z.object({
  page: z.coerce.number().int().min(1).max(100000).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
  search: z.string().trim().max(100).optional(),
  status: formStatus.optional()
}).strict();
export const idParam = z.object({ id: z.string().cuid() }).strict();
export const subParam = z.object({ subId: z.string().cuid() }).strict();
export const slugParam = z.object({ slug: z.string().regex(/^[a-z0-9-]+$/).max(100) }).strict();
export const submitSchema = z.object({
  payload: z.unknown().refine(value =>
    value !== null && typeof value === "object" && !Array.isArray(value) &&
    Object.keys(value).every(key => keySchema.safeParse(key).success),
    "Invalid form field keys."
  ).pipe(z.record(keySchema, z.string().max(5000))),
  formVersion: z.number().int().positive(),
  sourcePage: z.string().trim().max(191).refine(value => value.startsWith("/") && safeRedirect(value)).optional(),
  recaptchaToken: z.string().trim().min(1).max(4096)
}).strict().refine(data => Object.keys(data.payload).length <= 40, "Too many fields");
export const noteSchema = z.object({ text: z.string().trim().min(1).max(2000) }).strict();
export const routingSchema = z.object({
  notifyEmails: recipientsSchema,
  defaultFormId: z.string().cuid().nullable()
}).strict();

export const buildSubmissionSchema = fields => {
  const shape = {};
  for (const field of fields) {
    let validator = z.string().trim();
    switch (field.type) {
      case "text":
      case "textarea":
        validator = validator.min(Math.max(1, field.minLength || 0))
          .max(field.maxLength || (field.type === "text" ? 191 : 5000));
        break;
      case "email":
        validator = validator.max(150).email().toLowerCase()
          .refine(value => !RESERVED_SUBMISSION_EMAILS.includes(value.toLowerCase()), "Email is not accepted.");
        break;
      case "phone":
        validator = validator.regex(/^\+?[0-9 .()-]{7,20}$/)
          .refine(value => value.replace(/\D/g, "").length >= 7 && value.replace(/\D/g, "").length <= 15, "Enter a valid phone number.");
        break;
      case "select":
        validator = validator.refine(value => field.options.includes(value), "Select an available option.");
        break;
      default:
        throw new Error("Unsupported form field type");
    }
    shape[field.key] = field.required ? validator : z.union([z.literal(""), validator]).optional();
  }
  return z.object(shape).strict();
};