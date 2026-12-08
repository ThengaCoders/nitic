import { apiClient } from './apiClient';

export const accountService = {
  updateProfile: (payload) => apiClient.patch('/organizer/account/profile', payload),
  updatePassword: (payload) => apiClient.patch('/organizer/account/password', payload)
};
