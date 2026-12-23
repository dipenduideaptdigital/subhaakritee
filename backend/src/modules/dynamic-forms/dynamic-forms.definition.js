export const LEGACY_SCHEMA = Object.freeze({
  version: 1,
  fields: [
    { id: "legacy_name", key: "name", type: "text", label: "Name", required: true, width: "half", minLength: 2, maxLength: 100 },
    { id: "legacy_email", key: "email", type: "email", label: "Email", required: true, width: "half" },
    { id: "legacy_phone", key: "phone", type: "phone", label: "Phone", required: false, width: "half" },
    { id: "legacy_subject", key: "subject", type: "text", label: "Subject", required: false, width: "half", maxLength: 191 },
    { id: "legacy_message", key: "message", type: "textarea", label: "Message", required: true, width: "full", minLength: 2, maxLength: 5000, rows: 4 }
  ].map(field => ({ ...field, placeholder: "" }))
});

export const safeRedirect = value => {
  if (!value) return true;
  return value.startsWith("/") && !value.startsWith("//") && !/[\\\u0000-\u0020\u007f]/.test(value);
};

export const getDefinition = form => ({
  version: form.version,
  fields: (form.schema || LEGACY_SCHEMA).fields
});

export const getSettings = form => {
  const redirectUrl = safeRedirect(form.redirectUrl) ? form.redirectUrl || "" : "";
  return {
    submitButton: {
      text: form.settings?.submitButton?.text || "Submit",
      processingText: form.settings?.submitButton?.processingText || "Please wait..."
    },
    successAction: {
      type: redirectUrl ? "redirect" : "message",
      message: form.successMessage || "Thank you! Your submission has been received.",
      redirectUrl
    }
  };
};

export const getSubmissionPayload = record => record.payload || {
  name: record.name || "", email: record.email || "", phone: record.phone || "",
  subject: record.subject || "", message: record.message || ""
};

export const serializeSubmission = record => ({
  ...record,
  payload: getSubmissionPayload(record),
  schemaSnapshot: record.schemaSnapshot || LEGACY_SCHEMA,
  form: record.form ? {
    ...record.form, title: record.form.name,
    schema: record.schemaSnapshot || LEGACY_SCHEMA
  } : undefined,
  ...(record.internalNotes ? {
    notes: record.internalNotes.map(note => ({ ...note, text: note.note }))
  } : {})
});