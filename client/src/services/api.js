const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const TOKEN_KEY = 'skillxchange_token';

export const getToken = () => localStorage.getItem(TOKEN_KEY) || '';
export const setToken = (token) => {
  if (token) localStorage.setItem(TOKEN_KEY, token);
  else localStorage.removeItem(TOKEN_KEY);
};

async function request(endpoint, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const config = { ...options, headers };
  if (config.body && typeof config.body === 'object') {
    config.body = JSON.stringify(config.body);
  }

  const response = await fetch(`${BASE_URL}${endpoint}`, config);
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || `Request failed (${response.status})`);
  }
  return data;
}

export const api = {
  // 01 Authentication
  register: (payload) => request('/auth/register', { method: 'POST', body: payload }),
  login: (payload) => request('/auth/login', { method: 'POST', body: payload }),
  getMe: () => request('/auth/me'),

  // 02 Student Profiles & 03 Skill Management & 04 Skill Discovery
  getStudents: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/students${query ? `?${query}` : ''}`);
  },
  updateProfile: (payload) => request('/students/profile', { method: 'PUT', body: payload }),
  addSkill: (payload) => request('/students/skills', { method: 'POST', body: payload }),
  deleteSkill: (type, skillId) => request(`/students/skills/${type}/${skillId}`, { method: 'DELETE' }),

  // 05 Exchange Requests
  getRequests: () => request('/requests'),
  sendRequest: (payload) => request('/requests', { method: 'POST', body: payload }),
  respondRequest: (id, status) => request(`/requests/${id}`, { method: 'PATCH', body: { status } }),
  cancelRequest: (id) => request(`/requests/${id}`, { method: 'DELETE' }),

  // 06 Learning Time Estimator
  getGoals: () => request('/estimator'),
  createGoal: (payload) => request('/estimator', { method: 'POST', body: payload }),
  updateGoal: (id, payload) => request(`/estimator/${id}`, { method: 'PATCH', body: payload }),
  deleteGoal: (id) => request(`/estimator/${id}`, { method: 'DELETE' }),
};
