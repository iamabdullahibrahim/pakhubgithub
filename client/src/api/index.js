import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('pakhub_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('pakhub_token');
      localStorage.removeItem('pakhub_user');
    }
    return Promise.reject(err);
  }
);

export const auth = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/me', data),
};

export const repos = {
  list: (params) => api.get('/repos', { params }),
  get: (owner, name) => api.get(`/repos/${owner}/${name}`),
  create: (data) => api.post('/repos', data),
  update: (owner, name, data) => api.put(`/repos/${owner}/${name}`, data),
  delete: (owner, name) => api.delete(`/repos/${owner}/${name}`),
  star: (owner, name) => api.post(`/repos/${owner}/${name}/star`),
  unstar: (owner, name) => api.post(`/repos/${owner}/${name}/unstar`),
};

export const files = {
  list: (owner, name, path) => api.get(`/repos/${owner}/${name}/contents`, { params: { path } }),
  get: (owner, name, path) => api.get(`/repos/${owner}/${name}/file`, { params: { path } }),
  save: (owner, name, data) => api.put(`/repos/${owner}/${name}/contents`, data),
  createDir: (owner, name, data) => api.post(`/repos/${owner}/${name}/create-dir`, data),
  delete: (owner, name, path) => api.delete(`/repos/${owner}/${name}/contents`, { params: { path } }),
};

export const issues = {
  list: (owner, name, state) => api.get(`/repos/${owner}/${name}/issues`, { params: { state } }),
  get: (owner, name, id) => api.get(`/repos/${owner}/${name}/issues/${id}`),
  create: (owner, name, data) => api.post(`/repos/${owner}/${name}/issues`, data),
  update: (owner, name, id, data) => api.patch(`/repos/${owner}/${name}/issues/${id}`, data),
};

export const pulls = {
  list: (owner, name, state) => api.get(`/repos/${owner}/${name}/pulls`, { params: { state } }),
  get: (owner, name, id) => api.get(`/repos/${owner}/${name}/pulls/${id}`),
  create: (owner, name, data) => api.post(`/repos/${owner}/${name}/pulls`, data),
  update: (owner, name, id, data) => api.patch(`/repos/${owner}/${name}/pulls/${id}`, data),
};

export const users = {
  get: (username) => api.get(`/users/${username}`),
  follow: (username) => api.post(`/users/${username}/follow`),
  unfollow: (username) => api.post(`/users/${username}/unfollow`),
  followers: (username) => api.get(`/users/${username}/followers`),
  following: (username) => api.get(`/users/${username}/following`),
};

export const search = {
  all: (q) => api.get('/search', { params: { q } }),
  users: (q) => api.get('/search', { params: { q, type: 'users' } }),
  repos: (q) => api.get('/search', { params: { q, type: 'repos' } }),
};

export const labels = {
  list: (owner, name) => api.get(`/repos/${owner}/${name}/labels`),
  create: (owner, name, data) => api.post(`/repos/${owner}/${name}/labels`, data),
  update: (owner, name, id, data) => api.patch(`/repos/${owner}/${name}/labels/${id}`, data),
  delete: (owner, name, id) => api.delete(`/repos/${owner}/${name}/labels/${id}`),
};

export const milestones = {
  list: (owner, name, state) => api.get(`/repos/${owner}/${name}/milestones`, { params: { state } }),
  create: (owner, name, data) => api.post(`/repos/${owner}/${name}/milestones`, data),
  update: (owner, name, id, data) => api.patch(`/repos/${owner}/${name}/milestones/${id}`, data),
  delete: (owner, name, id) => api.delete(`/repos/${owner}/${name}/milestones/${id}`),
};

export const releases = {
  list: (owner, name) => api.get(`/repos/${owner}/${name}/releases`),
  create: (owner, name, data) => api.post(`/repos/${owner}/${name}/releases`, data),
  update: (owner, name, id, data) => api.patch(`/repos/${owner}/${name}/releases/${id}`, data),
  delete: (owner, name, id) => api.delete(`/repos/${owner}/${name}/releases/${id}`),
};

export const wiki = {
  get: (owner, name, slug) => api.get(`/repos/${owner}/${name}/wiki`, { params: { slug } }),
  save: (owner, name, data) => api.post(`/repos/${owner}/${name}/wiki`, data),
  delete: (owner, name, slug) => api.delete(`/repos/${owner}/${name}/wiki/${slug}`),
};

export const projects = {
  list: (owner, name) => api.get(`/repos/${owner}/${name}/projects`),
  create: (owner, name, data) => api.post(`/repos/${owner}/${name}/projects`, data),
  get: (owner, name, id) => api.get(`/repos/${owner}/${name}/projects/${id}`),
  createCard: (owner, name, id, data) => api.post(`/repos/${owner}/${name}/projects/${id}/cards`, data),
  updateCard: (owner, name, id, cardId, data) => api.patch(`/repos/${owner}/${name}/projects/${id}/cards/${cardId}`, data),
  deleteCard: (owner, name, id, cardId) => api.delete(`/repos/${owner}/${name}/projects/${id}/cards/${cardId}`),
  delete: (owner, name, id) => api.delete(`/repos/${owner}/${name}/projects/${id}`),
};

export const reviews = {
  list: (owner, name, prId) => api.get(`/repos/${owner}/${name}/reviews/${prId}`),
  create: (owner, name, prId, data) => api.post(`/repos/${owner}/${name}/reviews/${prId}`, data),
  delete: (owner, name, prId, commentId) => api.delete(`/repos/${owner}/${name}/reviews/${prId}/${commentId}`),
};

export const history = {
  get: (owner, name, path) => api.get(`/repos/${owner}/${name}/history`, { params: { path } }),
  blame: (owner, name, path) => api.get(`/repos/${owner}/${name}/blame`, { params: { path } }),
};

export const webhooks = {
  list: (owner, name) => api.get(`/repos/${owner}/${name}/webhooks`),
  create: (owner, name, data) => api.post(`/repos/${owner}/${name}/webhooks`, data),
  update: (owner, name, id, data) => api.patch(`/repos/${owner}/${name}/webhooks/${id}`, data),
  delete: (owner, name, id) => api.delete(`/repos/${owner}/${name}/webhooks/${id}`),
};

export const templates = {
  list: (owner, name) => api.get(`/repos/${owner}/${name}/templates`),
  save: (owner, name, data) => api.post(`/repos/${owner}/${name}/templates`, data),
  delete: (owner, name, id) => api.delete(`/repos/${owner}/${name}/templates/${id}`),
};

export const starred = {
  list: () => api.get('/starred'),
};

export const gists = {
  list: (params) => api.get('/gists', { params }),
  get: (id) => api.get(`/gists/${id}`),
  create: (data) => api.post('/gists', data),
  update: (id, data) => api.put(`/gists/${id}`, data),
  delete: (id) => api.delete(`/gists/${id}`),
  star: (id) => api.post(`/gists/${id}/star`),
};

export const codeSearch = {
  search: (owner, name, q) => api.get(`/repos/${owner}/${name}/code-search`, { params: { q } }),
};

export const diff = {
  get: (owner, name, params) => api.get(`/repos/${owner}/${name}/diff`, { params }),
};

export const savedReplies = {
  list: () => api.get('/saved-replies'),
  create: (data) => api.post('/saved-replies', data),
  update: (id, data) => api.put(`/saved-replies/${id}`, data),
  delete: (id) => api.delete(`/saved-replies/${id}`),
};

export const tokens = {
  list: () => api.get('/tokens'),
  create: (data) => api.post('/tokens', data),
  delete: (id) => api.delete(`/tokens/${id}`),
};

export const notificationSettings = {
  get: () => api.get('/notifications/settings'),
  update: (data) => api.put('/notifications/settings', data),
};

export const branches = {
  list: (owner, name) => api.get(`/repos/${owner}/${name}/branches`),
  create: (owner, name, data) => api.post(`/repos/${owner}/${name}/branches`, data),
  delete: (owner, name, branchName) => api.delete(`/repos/${owner}/${name}/branches/${branchName}`),
};

export const discussions = {
  list: (owner, name, params) => api.get(`/repos/${owner}/${name}/discussions`, { params }),
  get: (owner, name, id) => api.get(`/repos/${owner}/${name}/discussions/${id}`),
  create: (owner, name, data) => api.post(`/repos/${owner}/${name}/discussions`, data),
  addComment: (owner, name, id, data) => api.post(`/repos/${owner}/${name}/discussions/${id}/comments`, data),
  update: (owner, name, id, data) => api.patch(`/repos/${owner}/${name}/discussions/${id}`, data),
};

export const pulse = {
  get: (owner, name) => api.get(`/repos/${owner}/${name}/pulse`),
};

export const organizations = {
  list: () => api.get('/organizations'),
  get: (name) => api.get(`/organizations/${name}`),
  create: (data) => api.post('/organizations', data),
  addMember: (name, data) => api.post(`/organizations/${name}/members`, data),
  removeMember: (name, userId) => api.delete(`/organizations/${name}/members/${userId}`),
};

export const workflows = {
  list: (owner, name) => api.get(`/repos/${owner}/${name}/actions/workflows`),
  get: (owner, name, id) => api.get(`/repos/${owner}/${name}/actions/workflows/${id}`),
  create: (owner, name, data) => api.post(`/repos/${owner}/${name}/actions/workflows`, data),
  update: (owner, name, id, data) => api.put(`/repos/${owner}/${name}/actions/workflows/${id}`, data),
  delete: (owner, name, id) => api.delete(`/repos/${owner}/${name}/actions/workflows/${id}`),
  trigger: (owner, name, id) => api.post(`/repos/${owner}/${name}/actions/workflows/${id}/trigger`),
};

export const pages = {
  get: (owner, name) => api.get(`/repos/${owner}/${name}/pages`),
  save: (owner, name, data) => api.post(`/repos/${owner}/${name}/pages`, data),
};

export const dependencies = {
  list: (owner, name) => api.get(`/repos/${owner}/${name}/dependencies`),
};

export const codeowners = {
  get: (owner, name) => api.get(`/repos/${owner}/${name}/codeowners`),
};

export const statuses = {
  list: (owner, name, sha) => api.get(`/repos/${owner}/${name}/status/${sha}`),
  create: (owner, name, data) => api.post(`/repos/${owner}/${name}/status`, data),
};

export const branchProtection = {
  get: (owner, name, branch) => api.get(`/repos/${owner}/${name}/branch-protection/${branch}`),
  update: (owner, name, branch, data) => api.put(`/repos/${owner}/${name}/branch-protection/${branch}`, data),
  remove: (owner, name, branch) => api.delete(`/repos/${owner}/${name}/branch-protection/${branch}`),
};

export const deployKeys = {
  list: (owner, name) => api.get(`/repos/${owner}/${name}/keys`),
  create: (owner, name, data) => api.post(`/repos/${owner}/${name}/keys`, data),
  delete: (owner, name, id) => api.delete(`/repos/${owner}/${name}/keys/${id}`),
};

export const topics = {
  update: (owner, name, topics) => api.put(`/repos/${owner}/${name}/topics`, { topics }),
  get: (owner, name) => api.get(`/repos/${owner}/${name}/topics`),
};

export const advancedSearch = {
  issues: (owner, name, params) => api.get(`/repos/${owner}/${name}/search-advanced`, { params: { ...params, type: 'issues' } }),
  pulls: (owner, name, params) => api.get(`/repos/${owner}/${name}/search-advanced`, { params: { ...params, type: 'pulls' } }),
};

export const insights = {
  contributors: (owner, name) => api.get(`/repos/${owner}/${name}/insights/contributors`),
  commitActivity: (owner, name) => api.get(`/repos/${owner}/${name}/insights/commit-activity`),
  codeFrequency: (owner, name) => api.get(`/repos/${owner}/${name}/insights/code-frequency`),
};

export const securityAdvisories = {
  list: (owner, name) => api.get(`/repos/${owner}/${name}/security-advisories`),
  create: (owner, name, data) => api.post(`/repos/${owner}/${name}/security-advisories`, data),
  update: (owner, name, id, data) => api.patch(`/repos/${owner}/${name}/security-advisories/${id}`, data),
};

export const collaborators = {
  list: (owner, name) => api.get(`/repos/${owner}/${name}/collaborators`),
  add: (owner, name, data) => api.post(`/repos/${owner}/${name}/collaborators`, data),
  update: (owner, name, userId, data) => api.patch(`/repos/${owner}/${name}/collaborators/${userId}`, data),
  remove: (owner, name, userId) => api.delete(`/repos/${owner}/${name}/collaborators/${userId}`),
};

export const licenses = {
  get: (owner, name) => api.get(`/repos/${owner}/${name}/license`),
  set: (owner, name, data) => api.put(`/repos/${owner}/${name}/license`, data),
  list: () => api.get('/repos/licenses/list'),
};

export const tags = {
  list: (owner, name) => api.get(`/repos/${owner}/${name}/tags`),
  create: (owner, name, data) => api.post(`/repos/${owner}/${name}/tags`, data),
  delete: (owner, name, tagName) => api.delete(`/repos/${owner}/${name}/tags/${tagName}`),
};

export const actionsSecrets = {
  list: (owner, name) => api.get(`/repos/${owner}/${name}/actions/secrets`),
  createSecret: (owner, name, data) => api.post(`/repos/${owner}/${name}/actions/secrets`, data),
  deleteSecret: (owner, name, secretName) => api.delete(`/repos/${owner}/${name}/actions/secrets/${secretName}`),
  createVariable: (owner, name, data) => api.post(`/repos/${owner}/${name}/actions/variables`, data),
  deleteVariable: (owner, name, varName) => api.delete(`/repos/${owner}/${name}/actions/variables/${varName}`),
};

export const communityProfile = {
  get: (owner, name) => api.get(`/repos/${owner}/${name}/community`),
  createFile: (owner, name, data) => api.post(`/repos/${owner}/${name}/community/files`, data),
};

export const rulesets = {
  list: (owner, name) => api.get(`/repos/${owner}/${name}/rulesets`),
  create: (owner, name, data) => api.post(`/repos/${owner}/${name}/rulesets`, data),
  update: (owner, name, id, data) => api.put(`/repos/${owner}/${name}/rulesets/${id}`, data),
  delete: (owner, name, id) => api.delete(`/repos/${owner}/${name}/rulesets/${id}`),
};

export const actionsRunners = {
  list: (owner, name) => api.get(`/repos/${owner}/${name}/actions/runners`),
  create: (owner, name, data) => api.post(`/repos/${owner}/${name}/actions/runners`, data),
  delete: (owner, name, id) => api.delete(`/repos/${owner}/${name}/actions/runners/${id}`),
};

export const environments = {
  list: (owner, name) => api.get(`/repos/${owner}/${name}/environments`),
  create: (owner, name, data) => api.post(`/repos/${owner}/${name}/environments`, data),
  update: (owner, name, id, data) => api.put(`/repos/${owner}/${name}/environments/${id}`, data),
  delete: (owner, name, id) => api.delete(`/repos/${owner}/${name}/environments/${id}`),
};

export default api;
