// API functions — one per endpoint in docs/api-contract.md.
// TODO (A): implement each; when VITE_USE_MOCK === 'true' return data from mockData.js.
export const authApi = {
  login: async (email, password) => {},
  register: async (name, email, password) => {},
};

export const applicationApi = {
  create: async (form) => {},
  getMine: async () => {},
  update: async (id, form) => {},
  uploadDocument: async (id, file, type) => {},
  submit: async (id) => {},
};

export const reviewerApi = {
  list: async (status) => {},
  getById: async (id) => {},
  decide: async (id, decision, note) => {},
};
