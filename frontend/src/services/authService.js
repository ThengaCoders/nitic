import { apiClient } from './apiClient';

export const authService = {
  sendSignupOtp: (payload) =>
    apiClient.post('/organizer/auth/register/otp', payload, { auth: false }),

  register: (payload) =>
    apiClient.post('/organizer/auth/register', payload, { auth: false }),

  login: (payload) =>
    apiClient.post('/organizer/auth/login', payload, { auth: false }),

  getMe: () => apiClient.get('/organizer/auth/me')
};
