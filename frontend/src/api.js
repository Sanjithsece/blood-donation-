import axios from 'axios';

const API = axios.create({ baseURL: '/api' });

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const authAPI = {
  loginDonor:    (data) => API.post('/auth/login', { ...data, role: 'donor' }),
  loginHospital: (data) => API.post('/auth/login', { ...data, role: 'hospital' }),
  registerDonor:    (data) => API.post('/auth/register/donor', data),
  registerHospital: (data) => API.post('/auth/register/hospital', data),
};

export const donorAPI = {
  getNearby:    (params) => API.get('/donors/nearby', { params }),
  getCompatible:(params) => API.get('/donors/compatible', { params }),
  getProfile:   ()       => API.get('/donors/profile'),
  updateProfile:(data)   => API.put('/donors/profile', data),
  getStats:     ()       => API.get('/donors/stats'),
};

export const requestAPI = {
  create:     (data)   => API.post('/requests', data),
  getAll:     (params) => API.get('/requests', { params }),
  getHospital:()       => API.get('/requests/hospital'),
  getById:    (id)     => API.get(`/requests/${id}`),
  respond:    (id)     => API.post(`/requests/${id}/respond`),
  updateStatus:(id, status) => API.put(`/requests/${id}/status`, { status }),
  getStats:   ()       => API.get('/requests/stats/overview'),
};

export default API;
