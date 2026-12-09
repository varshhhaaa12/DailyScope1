import api from './api';

export const notesService = {
  async getNotes(params = {}) {
    const res = await api.get('/notes', { params });
    return res.data;
  },

  async getNote(noteId) {
    const res = await api.get(`/notes/${noteId}`);
    return res.data;
  },

  async createNote(noteData) {
    const res = await api.post('/notes', noteData);
    return res.data;
  },

  async updateNote(noteId, noteData) {
    const res = await api.put(`/notes/${noteId}`, noteData);
    return res.data;
  },

  async deleteNote(noteId) {
    const res = await api.delete(`/notes/${noteId}`);
    return res.data;
  },

  async getCategories() {
    const res = await api.get('/notes/categories');
    return res.data;
  }
};
