import { StatusCodes } from "http-status-codes";
import { AppError } from "../../shared/errors/AppError.js";
import { verifyRecaptchaToken } from "../../shared/services/recaptcha.service.js";
import { queueAdminNotificationEmail } from "../../shared/services/notification.service.js";
import * as formRepo from "../contactForms/contactForms.repository.js";
import * as repo from "./contacts.repository.js";
import { findSettingByKey } from "../cms/cms.repository.js";
import { safeRedirect } from "../dynamic-forms/dynamic-forms.definition.js";
import xss from "xss";

export const executeContactSubmissionLifecycle = async (payload, clientIp, requestFingerprint) => {
  const currentWindowTrafficVolume = await repo.checkRateLimitThreshold(requestFingerprint, 10 * 60 * 1000);
  if (currentWindowTrafficVolume >= 5) {
    throw new AppError(
      "Rate limit threshold breached. Abuse monitoring active. Please retry your transmission sequence after 10 minutes.", 
      StatusCodes.TOO_MANY_REQUESTS
    );
  }

  const targetedActiveFormInstance = await formRepo.findFormById(payload.formId);
  if (!targetedActiveFormInstance || !targetedActiveFormInstance.isActive || targetedActiveFormInstance.status !== "PUBLISHED") {
    throw new AppError(
      "The targeted content ingestion intake contact form structure map reference is either disabled or non-existent inside system caches.", 
      StatusCodes.NOT_FOUND
    );
  }

  if (targetedActiveFormInstance.schema) {
    throw new AppError("This form requires the dynamic form submission endpoint.", StatusCodes.CONFLICT);
  }

  const rawEmail = payload.email.toLowerCase().trim();
  const rawMessage = payload.message.trim();
  
  const normalizedPhoneString = payload.phone ? payload.phone.replace(/[^0-9+]/g, "") : null;

  const isDuplicateActive = await repo.checkExactDuplicateSubmissionByHash(rawEmail, rawMessage, payload.formId);
  if (isDuplicateActive) {
    throw new AppError(
      "Duplicate submission blocked: An identical message pattern has already been processed within this specific form engine configuration during the past hour.", 
      StatusCodes.CONFLICT
    );
  }

  if (payload.recaptchaToken) {
    await verifyRecaptchaToken(payload.recaptchaToken, clientIp);
  }

  const cleanPayloadMappingRecord = {
    name: xss(payload.name.trim()),
    email: rawEmail,
    phone: normalizedPhoneString,
    subject: payload.subject ? xss(payload.subject.trim()) : null,
    message: xss(rawMessage),
    sourcePage: payload.sourcePage || null, 
    ipAddress: clientIp,
    userAgent: payload.userAgent || "unknown-agent",
    fingerprint: requestFingerprint,
    status: "NEW",
    isViewed: false,
    formId: targetedActiveFormInstance.id 
  };

  let savedSubmission;
  try {
    savedSubmission = await repo.persistSubmissionRecord(cleanPayloadMappingRecord, rawMessage);
  } catch (error) {
    if (error.code === "P2034") throw new AppError("Concurrent submission. Please retry.", 409);
    throw error;
  }
  
  void (async () => {
    const configured = targetedActiveFormInstance.notifyEmails;
    const fallback = Array.isArray(configured) && configured.length
      ? configured
      : (await findSettingByKey("contact_routing_settings"))?.value?.content?.notifyEmails || [];
    await queueAdminNotificationEmail(savedSubmission, fallback, targetedActiveFormInstance.name);
  })().catch(error => console.error("Contact notification could not be queued", error.code || "unknown"));

  return { 
    id: savedSubmission.id, 
    status: savedSubmission.status,
    successMessage: targetedActiveFormInstance.successMessage,
    redirectUrl: safeRedirect(targetedActiveFormInstance.redirectUrl) ? targetedActiveFormInstance.redirectUrl : null
  };
};

export const updateSubmissionWorkflowState = async (id, status, note, actorId) => {
  try {
    const scrubbedNoteText = note ? xss(note.trim()) : null;
    const updated = await repo.validateAndMutateStateWorkflow(id, status, scrubbedNoteText, actorId);
    if (!updated) throw new AppError("Submission not found.", StatusCodes.NOT_FOUND);
    return updated;
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError(error.message, StatusCodes.CONFLICT);
  }
};

export const executeExplicitLeadRestoration = async (id, actorId, internalReasonNote) => {
  try {
    const scrubbedReasonNoteStr = internalReasonNote ? xss(internalReasonNote.trim()) : null;
    const restoredRecord = await repo.processExplicitLeadRestorationTransaction(id, actorId, scrubbedReasonNoteStr);
    
    if (!restoredRecord) {
      throw new AppError("Target lead resource could not be found to complete restoration protocols.", StatusCodes.NOT_FOUND);
    }
    
    return restoredRecord;
  } catch (error) {
    if (error instanceof AppError) throw error;
    throw new AppError(error.message, StatusCodes.CONFLICT);
  }
};

export const appendInternalCollaborationNote = async (submissionId, authorId, noteText) => {
  const existingLead = await repo.findSubmissionDetailsById(submissionId);
  if (!existingLead) {
    throw new AppError("Target submission identity invalid, cross relational mapping constraint failure.", StatusCodes.NOT_FOUND);
  }

  const scrubbedInternalNoteText = xss(noteText.trim());

  return await repo.createInternalCollaborationNoteRecord(submissionId, authorId, scrubbedInternalNoteText);
};

export const getLeadSubmissionCollection = async (query) => {
  const { page, limit, ...filters } = query;
  const skip = (page - 1) * limit;

  const { records, total } = await repo.findSubmissionsPaginatedMatrix({ skip, take: limit, ...filters });

  return {
    data: records,
    meta: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    }
  };
};

export const getLeadDetailedAuditManifest = async (id) => {
  const record = await repo.findSubmissionDetailsById(id);
  if (!record) {
    throw new AppError("Lead manifest contextual tracking log reference index mismatch.", StatusCodes.NOT_FOUND);
  }

  if (!record.isViewed) {
    await repo.updateViewedReadStatusState(id, true);
    record.isViewed = true; 
  }

  return record;
};

export const fetchDashboardTelemetryMetrics = async (formId) => {
  return await repo.computeAdvancedDashboardTelemetryAggregations(formId);
};

export const executeGDPRCompliantDataErasure = async (id, actorId) => {
  const record = await repo.findSubmissionDetailsById(id);
  if (!record) {
    throw new AppError("Target lead snapshot variable invalid or already dropped from relational storage maps grid.", StatusCodes.NOT_FOUND);
  }

  await repo.anonymizeCompliantSubmissionData(id, actorId);
  return true;
};