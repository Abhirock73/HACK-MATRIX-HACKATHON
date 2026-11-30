// API functions, one per endpoint in docs/api-contract.md.
// Set VITE_USE_MOCK=true in client/.env to use fake data when the backend is not running.
import httpClient from './httpClient';
import { mockApplicationNeedsInfo, mockReviewerList } from './mockData';

const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

// Fake a network call: small delay + a copy of the data.
const fake = (data) => new Promise((resolve) => setTimeout(() => resolve(structuredClone(data)), 300));

const mockUser = (email) => ({
  id: 'mock-user',
  name: email.split('@')[0],
  email,
  role: email.startsWith('reviewer') ? 'reviewer' : 'customer',
});

const DECISION_STATUS = { APPROVE: 'APPROVED', REJECT: 'REJECTED', REQUEST_INFO: 'NEEDS_INFO' };

export const authApi = {
  login: (email, password) =>
    USE_MOCK
      ? fake({ user: mockUser(email), token: 'mock-token' })
      : httpClient.post('/auth/login', { email, password }),

  register: (name, email, password) =>
    USE_MOCK
      ? fake({ user: { ...mockUser(email), name, role: 'customer' }, token: 'mock-token' })
      : httpClient.post('/auth/register', { name, email, password }),
};

export const applicationApi = {
  create: (form) =>
    USE_MOCK
      ? fake({ application: { ...mockApplicationNeedsInfo, status: 'DRAFT', form } })
      : httpClient.post('/applications', form),

  getMine: () =>
    USE_MOCK ? fake({ applications: [mockApplicationNeedsInfo] }) : httpClient.get('/applications/me'),

  update: (id, form) =>
    USE_MOCK
      ? fake({ application: { ...mockApplicationNeedsInfo, form: { ...mockApplicationNeedsInfo.form, ...form } } })
      : httpClient.patch(`/applications/${id}`, form),

  uploadDocument: (id, file, type) => {
    if (USE_MOCK) {
      const documents = [{ type, fileName: file.name, uploadedAt: new Date().toISOString() }];
      return fake({ application: { ...mockApplicationNeedsInfo, documents } });
    }
    const formData = new FormData();
    formData.append('type', type);
    formData.append('file', file);
    return httpClient.post(`/applications/${id}/documents`, formData);
  },

  submit: (id) =>
    USE_MOCK ? fake({ application: mockApplicationNeedsInfo }) : httpClient.post(`/applications/${id}/submit`),
};

export const reviewerApi = {
  list: (status) =>
    USE_MOCK
      ? fake({ applications: mockReviewerList.filter((a) => !status || a.status === status) })
      : httpClient.get('/reviewer/applications', { params: status ? { status } : {} }),

  getById: (id) =>
    USE_MOCK
      ? fake({ application: { ...mockApplicationNeedsInfo, id, status: 'READY_FOR_REVIEW' } })
      : httpClient.get(`/reviewer/applications/${id}`),

  decide: (id, decision, note) =>
    USE_MOCK
      ? fake({ application: { ...mockApplicationNeedsInfo, id, status: DECISION_STATUS[decision] } })
      : httpClient.post(`/reviewer/applications/${id}/decision`, { decision, note }),
};
