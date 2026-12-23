export const FIELD_TYPES = [
  ['text', 'Short text'], ['email', 'Email'], ['phone', 'Phone'],
  ['textarea', 'Long text'], ['select', 'Dropdown']
];

export const errorMessage = (error, fallback = 'Something went wrong. Please try again.') => {
  const response = error?.response?.data;
  return response?.errors?.[0]?.message || response?.message || fallback;
};

export const safeInternalPath = path => typeof path === 'string' && path.startsWith('/') &&
  !path.startsWith('//') && !/[\\\u0000-\u0020\u007f]/.test(path);

export const emptyValues = fields => Object.fromEntries(fields.map(field => [field.key, '']));
export const fieldErrorMap = error => Object.fromEntries(
  (Array.isArray(error?.response?.data?.errors) ? error.response.data.errors : [])
    .filter(item => typeof item.field === 'string')
    .map(item => [item.field.replace(/^payload\./, ''), item.message])
);
export const blankForm = () => ({
  title: 'Untitled Form', slug: '', description: '', status: 'DRAFT',
  schema: { version: 1, fields: [] },
  settings: {
    submitButton: { text: 'Submit', processingText: 'Please wait...' },
    successAction: { type: 'message', message: 'Thank you! Your submission has been received.', redirectUrl: '' }
  },
  notifyEmails: []
});
export const editorForm = data => ({
  title: data.title || data.name || '', slug: data.slug || '', description: data.description || '',
  status: data.status, schema: { version: data.schema.version, fields: data.schema.fields },
  settings: {
    submitButton: { ...blankForm().settings.submitButton, ...data.settings?.submitButton },
    successAction: { ...blankForm().settings.successAction, ...data.settings?.successAction }
  },
  notifyEmails: Array.isArray(data.notifyEmails) ? data.notifyEmails : []
});
export const makeField = (type, existing = []) => {
  const uid = globalThis.crypto?.randomUUID?.().replace(/-/g, '') || Math.random().toString(36).slice(2) + Date.now().toString(36);
  let key = type === 'text' ? 'name' : type === 'textarea' ? 'message' : type;
  if (existing.some(field => field.key.toLowerCase() === key)) key += '_' + uid.slice(0, 8);
  return {
    id: 'fld_' + uid, key, type, label: FIELD_TYPES.find(([value]) => value === type)?.[1] || type,
    placeholder: '', required: false, width: type === 'textarea' ? 'full' : 'half',
    ...(type === 'select' ? { options: ['Option 1'] } : {})
  };
};
export const duplicateField = (field, existing) => {
  const fresh = makeField(field.type, existing);
  return { ...field, id: fresh.id, key: (field.key.slice(0, 36) + '_copy_' + fresh.id.slice(-10)), label: (field.label.slice(0, 143) + ' (Copy)'), ...(field.options ? { options: [...field.options] } : {}) };
};

export const validateForm = (form, status) => {
  if (form.title.trim().length < 2 || form.title.trim().length > 100) return 'Enter a title between 2 and 100 characters.';
  if (form.slug && (!/^[a-z0-9-]{1,100}$/.test(form.slug) || form.slug === 'default')) return 'Enter a valid, non-reserved slug.';
  if (status === 'PUBLISHED' && !form.schema.fields.length) return 'Add at least one field before publishing.';
  if (form.schema.fields.length > 40) return 'A form can contain up to 40 fields.';
  const keys = new Set();
  for (const field of form.schema.fields) {
    const key = field.key.toLowerCase();
    if (!/^[a-zA-Z0-9_]{1,64}$/.test(field.key) || ['constructor', 'prototype', '__proto__'].includes(key)) return 'Every field needs a valid data key.';
    if (keys.has(key)) return 'Data keys must be unique.';
    keys.add(key);
    if (!field.label.trim()) return 'Each field needs a label.';
    if (field.type === 'select' && (!field.options?.length || field.options.length > 50 || field.options.some(option => option.length > 191) || new Set(field.options).size !== field.options.length)) return 'Each dropdown needs unique options.';
    if (field.minLength !== undefined && (!Number.isInteger(field.minLength) || field.minLength < 0 || field.minLength > 5000)) return 'Minimum length must be a whole number from 0 to 5000.';
    if (field.maxLength !== undefined && (!Number.isInteger(field.maxLength) || field.maxLength < 1 || field.maxLength > 5000)) return 'Maximum length must be a whole number from 1 to 5000.';
    if (field.rows !== undefined && (!Number.isInteger(field.rows) || field.rows < 2 || field.rows > 12)) return 'Rows must be a whole number from 2 to 12.';
    if (field.minLength !== undefined && field.minLength > (field.maxLength ?? (field.type === 'text' ? 191 : 5000))) return 'Minimum length cannot exceed maximum length.';
  }
  if (!form.settings.submitButton.text.trim() || !form.settings.submitButton.processingText.trim()) return 'Enter both button labels.';
  if (form.settings.successAction.type === 'redirect' && !safeInternalPath(form.settings.successAction.redirectUrl)) return 'Enter a safe internal redirect, e.g. /thank-you.';
  return '';
};
export const savePayload = (form, status) => ({
  title: form.title.trim(), ...(form.slug ? { slug: form.slug } : {}),
  description: form.description.trim() || null, status,
  schema: form.schema, settings: {
    submitButton: form.settings.submitButton,
    successAction: {
      ...form.settings.successAction,
      redirectUrl: form.settings.successAction.type === 'redirect' ? form.settings.successAction.redirectUrl.trim() : ''
    }
  }, notifyEmails: form.notifyEmails
});
export const transitionOptions = {
  NEW: ['IN_PROGRESS', 'SPAM', 'ARCHIVED'],
  IN_PROGRESS: ['RESOLVED', 'SPAM', 'ARCHIVED'],
  RESOLVED: ['ARCHIVED'], SPAM: ['ARCHIVED'], ARCHIVED: []
};
export const statusLabel = status => (status || '').replaceAll('_', ' ').toLowerCase().replace(/\b\w/g, char => char.toUpperCase());
export const leadName = lead => lead?.name || lead?.email || 'Submission';

export const normalizePageBlocks = blocks => blocks.map(({ id, ...block }) => {
  if (block.type !== 'contactForm') return block;
  const data = { ...block.data };
  if (!data.redirectPath?.trim()) delete data.redirectPath;
  else data.redirectPath = data.redirectPath.trim();
  return { ...block, data };
});

export const contactBlockError = blocks => {
  for (const block of blocks || []) {
    if (block.type !== 'contactForm') continue;
    if (!block.data?.formId) return 'Select a published form for every Contact Form block.';
    const redirect = block.data.redirectPath?.trim();
    if (redirect && (!safeInternalPath(redirect) || redirect.length > 250)) return 'Use a valid internal redirect path for the Contact Form block.';
  }
  return '';
};