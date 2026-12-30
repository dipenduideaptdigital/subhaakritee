import { asyncHandler } from "../../shared/utils/asyncHandler.js";
import { sendResponse } from "../../shared/utils/apiResponse.js";
import { createHash } from "node:crypto";
import * as forms from "./dynamic-forms.service.js";
import * as contacts from "../contacts/contacts.service.js";

const response = (res, data, statusCode = 200, meta = null) => sendResponse({ res, data, statusCode, meta });
export const list = asyncHandler(async (req, res) => {
  const result = await forms.listForms(req.query);
  response(res, result.data, 200, result.meta);
});
export const published = asyncHandler(async (req, res) => response(res, await forms.publishedList()));
export const get = asyncHandler(async (req, res) => response(res, await forms.getAdminForm(req.params.id)));
export const create = asyncHandler(async (req, res) => response(res, await forms.createForm(req.body, req.user.id), 201));
export const update = asyncHandler(async (req, res) => response(res, await forms.updateForm(req.params.id, req.body, req.user.id)));
export const archive = asyncHandler(async (req, res) => {
  await forms.archiveForm(req.params.id, req.user.id); response(res, null);
});
export const getRouting = asyncHandler(async (req, res) => response(res, await forms.getRouting()));
export const updateRouting = asyncHandler(async (req, res) => response(res, await forms.updateRouting(req.body, req.user.id)));
const selector = req => req.params.id ? { id: req.params.id } : { slug: req.params.slug };
export const publicGet = asyncHandler(async (req, res) => response(res, await forms.getPublicForm(selector(req))));
export const defaultGet = asyncHandler(async (req, res) => response(res, await forms.getDefaultForm()));
export const submit = asyncHandler(async (req, res) => {
  const ipAddress = req.ip || req.socket.remoteAddress || "unknown";
  const userAgent = (req.get("user-agent") || "unknown").slice(0, 191);
  const fingerprint = createHash("sha256").update(`${ipAddress}-${userAgent}`).digest("hex");
  response(res, await forms.submitForm(selector(req), req.body, { ipAddress, userAgent, fingerprint }), 201);
});
export const getLeadNotificationCount = asyncHandler(async (req, res) => {
  const data = await forms.getLeadNotificationCount(req.user.id);
  res.set("Cache-Control", "no-store");
  response(res, data);
});

export const openLeadNotifications = asyncHandler(async (req, res) => {
  const data = await forms.openLeadNotifications(req.user.id);
  res.set("Cache-Control", "no-store");
  response(res, data);
});

export const entries = asyncHandler(async (req, res) => {
  const result = await forms.getFormSubmissions(req.params.id, req.query);
  response(res, result.data, 200, result.meta);
});
export const detail = asyncHandler(async (req, res) => response(res, await forms.getSubmission(req.params.subId)));
export const status = asyncHandler(async (req, res) => response(res, await contacts.updateSubmissionWorkflowState(req.params.subId, req.body.status, req.body.note, req.user.id)));
export const restore = asyncHandler(async (req, res) => response(res, await contacts.executeExplicitLeadRestoration(req.params.subId, req.user.id, req.body.note)));
export const note = asyncHandler(async (req, res) => response(res, await contacts.appendInternalCollaborationNote(req.params.subId, req.user.id, req.body.text), 201));
export const remove = asyncHandler(async (req, res) => {
  await contacts.executeGDPRCompliantDataErasure(req.params.subId, req.user.id); response(res, null);
});