import api from './api';

export const quizService = {
  async getQuestions(category = '', limit = 10) {
    const res = await api.get('/quiz/questions', {
      params: { category, limit }
    });
    return res.data;
  },

  async submitQuiz(answers, category = 'All') {
    const res = await api.post('/quiz/submit', { answers, category });
    return res.data;
  },

  async getHistory(limit = 20) {
    const res = await api.get('/quiz/history', { params: { limit } });
    return res.data;
  },

  async getAttemptDetail(attemptId) {
    const res = await api.get(`/quiz/attempts/${attemptId}`);
    return res.data;
  },

  async getCategories() {
    const res = await api.get('/quiz/categories');
    return res.data;
  }
};

export const calendarService = {
  async getEvents(year, month) {
    const res = await api.get('/calendar/events', { params: { year, month } });
    return res.data;
  },

  async createEvent(eventData) {
    const res = await api.post('/calendar/events', eventData);
    return res.data;
  },

  async updateEvent(eventId, eventData) {
    const res = await api.put(`/calendar/events/${eventId}`, eventData);
    return res.data;
  },

  async toggleEvent(eventId) {
    const res = await api.patch(`/calendar/events/${eventId}/toggle`);
    return res.data;
  },

  async deleteEvent(eventId) {
    const res = await api.delete(`/calendar/events/${eventId}`);
    return res.data;
  }
};

export const notificationService = {
  async getNotifications() {
    const res = await api.get('/notifications');
    return res.data;
  },

  async markRead(id) {
    const res = await api.put(`/notifications/${id}/read`);
    return res.data;
  },

  async markAllRead() {
    const res = await api.put('/notifications/mark-all-read');
    return res.data;
  },

  async deleteNotification(id) {
    const res = await api.delete(`/notifications/${id}`);
    return res.data;
  }
};

export const dashboardService = {
  async getStats() {
    const res = await api.get('/dashboard/stats');
    return res.data;
  },

  async getRecentNotes() {
    const res = await api.get('/dashboard/recent-notes');
    return res.data;
  },

  async getHeadlines() {
    const res = await api.get('/dashboard/headlines');
    return res.data;
  }
};

export const progressService = {
  async getSummary() {
    const res = await api.get('/progress/summary');
    return res.data;
  },

  async getChartData() {
    const res = await api.get('/progress/chart-data');
    return res.data;
  }
};
