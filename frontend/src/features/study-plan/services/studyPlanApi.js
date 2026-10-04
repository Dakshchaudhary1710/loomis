// API client service template
export const apiClient = {
  get: async (url) => fetch(url).then(r => r.json()),
  post: async (url, body) => fetch(url, { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body) }).then(r => r.json()),
};
