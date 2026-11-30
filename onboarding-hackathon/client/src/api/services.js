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

// In-memory mock application state so changes (edits, uploads, decisions) persist across requests in mock mode
let mockApplication = {
  ...mockApplicationNeedsInfo,
  documents: [...(mockApplicationNeedsInfo.documents || [])],
};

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
  create: (form) => {
    if (USE_MOCK) {
      mockApplication = {
        ...mockApplication,
        id: 'mock-1',
        status: 'DRAFT',
        form: { ...mockApplication.form, ...form },
        documents: mockApplication.documents || [],
      };
      return fake({ application: mockApplication });
    }
    return httpClient.post('/applications', form);
  },

  getMine: () =>
    USE_MOCK ? fake({ applications: [mockApplication] }) : httpClient.get('/applications/me'),

  update: (id, form) => {
    if (USE_MOCK) {
      mockApplication = {
        ...mockApplication,
        form: { ...mockApplication.form, ...form },
      };
      return fake({ application: mockApplication });
    }
    return httpClient.patch(`/applications/${id}`, form);
  },

  uploadDocument: async (id, file, type) => {
    if (USE_MOCK) {
      let text = `Extracted text from ${file.name} (${type})`;
      try {
        if (typeof file.text === 'function') {
          text = await file.text();
        }
      } catch {
        // use default fallback text
      }

      const existingDocs = mockApplication.documents ? [...mockApplication.documents] : [];
      const index = existingDocs.findIndex((d) => d.type === type);
      const newDoc = {
        type,
        fileName: file.name,
        uploadedAt: new Date().toISOString(),
        text,
      };

      if (index >= 0) {
        existingDocs[index] = newDoc;
      } else {
        existingDocs.push(newDoc);
      }

      mockApplication = {
        ...mockApplication,
        documents: existingDocs,
      };
      return fake({ application: mockApplication });
    }
    const formData = new FormData();
    formData.append('type', type);
    formData.append('file', file);
    return httpClient.post(`/applications/${id}/documents`, formData);
  },

  submit: (id) => {
    if (USE_MOCK) {
      mockApplication = {
        ...mockApplication,
        status: 'READY_FOR_REVIEW',
        history: [
          ...(mockApplication.history || []),
          { status: 'READY_FOR_REVIEW', by: 'customer', at: new Date().toISOString() },
        ],
      };
      return fake({ application: mockApplication });
    }
    return httpClient.post(`/applications/${id}/submit`);
  },
};

export const reviewerApi = {
  list: (status) =>
    USE_MOCK
      ? fake({ applications: mockReviewerList.filter((a) => !status || a.status === status) })
      : httpClient.get('/reviewer/applications', { params: status ? { status } : {} }),

  getById: (id) =>
    USE_MOCK
      ? fake({ application: { ...mockApplication, id, status: 'READY_FOR_REVIEW' } })
      : httpClient.get(`/reviewer/applications/${id}`),

  decide: (id, decision, note) => {
    if (USE_MOCK) {
      const newStatus = DECISION_STATUS[decision] || 'READY_FOR_REVIEW';
      mockApplication = {
        ...mockApplication,
        id,
        status: newStatus,
        reviewerDecision: { decision, note, decidedAt: new Date().toISOString() },
        history: [
          ...(mockApplication.history || []),
          { status: newStatus, by: 'reviewer', at: new Date().toISOString(), note },
        ],
      };
      return fake({ application: mockApplication });
    }
    return httpClient.post(`/reviewer/applications/${id}/decision`, { decision, note });
  },
};
