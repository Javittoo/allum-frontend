const BASE = process.env.REACT_APP_API_URL || 'http://localhost:3001';
const getToken = () => localStorage.getItem('allum_token');

async function request(method, path, body, auth = true) {
  const headers = { 'Content-Type': 'application/json' };
  if (auth) { const token = getToken(); if (token) headers['Authorization'] = `Bearer ${token}`; }
  const res = await fetch(`${BASE}${path}`, { method, headers, body: body ? JSON.stringify(body) : undefined });
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || 'Error del servidor');
  return data;
}

export const api = {
  register: (d) => request('POST', '/api/auth/register', d, false),
  login: (d) => request('POST', '/api/auth/login', d, false),
  me: () => request('GET', '/api/auth/me'),
  createSpace: (d) => request('POST', '/api/spaces', d),
  getMySpace: () => request('GET', '/api/spaces/my'),
  updateSpace: (d) => request('PUT', '/api/spaces/my', d),
  getPublicSpace: (slug) => request('GET', `/api/spaces/${slug}`, null, false),
  getMembers: () => request('GET', '/api/members'),
  getMemberStats: () => request('GET', '/api/members/stats'),
  joinSpace: (spaceId) => request('POST', `/api/members/join/${spaceId}`, {}),
  getModules: (spaceId) => request('GET', `/api/modules/${spaceId}`),
  createModule: (spaceId, d) => request('POST', `/api/modules/${spaceId}`, d),
  updateModule: (moduleId, d) => request('PUT', `/api/modules/${moduleId}`, d),
  completeModule: (moduleId) => request('POST', `/api/modules/${moduleId}/complete`, {}),
  getFeed: (spaceId) => request('GET', `/api/posts/${spaceId}`),
  createPost: (spaceId, d) => request('POST', `/api/posts/${spaceId}`, d),
  likePost: (postId) => request('POST', `/api/posts/${postId}/like`, {}),
  submitCheckin: (spaceId, d) => request('POST', `/api/checkins/${spaceId}`, d),
  getCheckins: (spaceId) => request('GET', `/api/checkins/${spaceId}`),
  getRanking: (spaceId) => request('GET', `/api/checkins/${spaceId}/ranking`),
};