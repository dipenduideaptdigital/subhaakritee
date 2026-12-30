import apiClient from './client';

const admin = '/admin/dynamic-forms';
const publicBase = '/dynamic-forms';
const idPath = id => encodeURIComponent(id);
const data = async request => (await request).data;

export const dynamicFormsApi = {
  getLeadNotificationCount: signal => data(apiClient.get(`${admin}/lead-notifications`, {
    signal, timeout: 10000
  })),
  openLeadNotifications: signal => data(apiClient.post(`${admin}/lead-notifications/read`, {}, {
    signal, timeout: 10000
  })),
  getPublic: (formId, signal) => data(apiClient.get(
    formId ? `${publicBase}/by-id/${idPath(formId)}` : `${publicBase}/default`, { signal }
  )),
  submit: (formId, body, signal) => data(apiClient.post(`${publicBase}/by-id/${idPath(formId)}/submit`, body, { signal })),
  list: (params, signal) => data(apiClient.get(admin, { params, signal })),
  entriesForms: (params, signal) => data(apiClient.get(`${admin}/submission-forms`, { params, signal })),
  published: signal => data(apiClient.get(`${admin}/published-list`, { signal })),
  get: (id, signal) => data(apiClient.get(`${admin}/${idPath(id)}`, { signal })),
  create: body => data(apiClient.post(admin, body)),
  update: (id, body) => data(apiClient.patch(`${admin}/${idPath(id)}`, body)),
  archive: id => data(apiClient.delete(`${admin}/${idPath(id)}`)),
  entries: (id, params, signal) => data(apiClient.get(`${admin}/${idPath(id)}/submissions`, { params, signal })),
  allEntries: (params, signal) => data(apiClient.get('/admin/contacts/submissions', { params, signal })),
  detail: (id, signal) => data(apiClient.get(`${admin}/submissions/${idPath(id)}`, { signal })),
  status: (id, status, note) => data(apiClient.patch(`${admin}/submissions/${idPath(id)}/status`, { status, ...(note ? { note } : {}) })),
  restore: (id, note) => data(apiClient.post(`${admin}/submissions/${idPath(id)}/restore`, { note })),
  note: (id, text) => data(apiClient.post(`${admin}/submissions/${idPath(id)}/notes`, { text })),
  remove: id => data(apiClient.delete(`${admin}/submissions/${idPath(id)}`)),
  getRouting: signal => data(apiClient.get(`${admin}/routing`, { signal })),
  saveRouting: body => data(apiClient.put(`${admin}/routing`, body))
};

const DEFAULT_FORM_CACHE_TTL = 60_000;
let defaultFormCache = null;
let defaultFormRequest = null;

export function getCachedDefaultForm() {
  return defaultFormCache && Date.now() < defaultFormCache.expiresAt
    ? defaultFormCache.definition
    : null;
}

export function preloadDefaultForm(force = false) {
  if (!force) {
    const cached = getCachedDefaultForm();
    if (cached) return Promise.resolve(cached);
  }

  if (defaultFormRequest) return defaultFormRequest;

  defaultFormCache = null;
  defaultFormRequest = dynamicFormsApi.getPublic(undefined)
    .then(result => {
      const definition = result.data;

      if (definition?.id && Array.isArray(definition.schema?.fields) && definition.schema.fields.length) {
        defaultFormCache = {
          definition,
          expiresAt: Date.now() + DEFAULT_FORM_CACHE_TTL
        };
      }

      return definition;
    })
    .finally(() => {
      defaultFormRequest = null;
    });

  return defaultFormRequest;
}