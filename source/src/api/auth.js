import api from './axiosInstance';

export const login = (payload) => api.post('/api/v1/login', payload);
export const register = (payload) => api.post('/api/v1/register', payload);
export const forgotPassword = (payload) => api.post('/api/v1/password/forgot', payload);
export const logout = () => api.get('/api/v1/logout');
