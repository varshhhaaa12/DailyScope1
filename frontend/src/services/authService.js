import api from './api';

export const authService = {
  async login(identifier, password) {
    const res = await api.post('/auth/login', { identifier, password });
    return res.data;
  },

  async register(username, email, password, full_name) {
    const res = await api.post('/auth/register', { username, email, password, full_name });
    return res.data;
  },

  async logout() {
    const res = await api.post('/auth/logout');
    return res.data;
  },

  async getMe() {
    const res = await api.get('/auth/me');
    return res.data;
  },

  async updateProfile(fullName, email) {
    const res = await api.put('/auth/profile', { full_name: fullName, email });
    return res.data;
  },

  async updatePreferences(theme, notificationPreferences) {
    const res = await api.put('/auth/preferences', {
      theme,
      notification_preferences: notificationPreferences
    });
    return res.data;
  },

  async changePassword(currentPassword, newPassword) {
    const res = await api.put('/auth/change-password', {
      current_password: currentPassword,
      new_password: newPassword
    });
    return res.data;
  }
};
