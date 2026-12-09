import api from './api';

export const newsService = {
  async getHeadlines(params = {}) {
    const res = await api.get('/news/headlines', { params });
    return res.data;
  },

  async getCategories() {
    const res = await api.get('/news/categories');
    return res.data;
  },

  async searchNews(query, category = '', page = 1) {
    const res = await api.get('/news/search', {
      params: { q: query, category, page }
    });
    return res.data;
  },

  async getStatus() {
    const res = await api.get('/news/status');
    return res.data;
  },

  // Bookmarks
  async getBookmarks(params = {}) {
    const res = await api.get('/bookmarks', { params });
    return res.data;
  },

  async addBookmark(article) {
    const res = await api.post('/bookmarks', {
      article_url: article.url || article.article_url,
      title: article.title,
      source: article.source,
      category: article.category,
      image_url: article.image_url,
      description: article.description,
      published_at: article.published_at
    });
    return res.data;
  },

  async removeBookmark(bookmarkId) {
    const res = await api.delete(`/bookmarks/${bookmarkId}`);
    return res.data;
  },

  async removeBookmarkByUrl(url) {
    const res = await api.delete('/bookmarks/by-url', {
      params: { url }
    });
    return res.data;
  },

  async checkBookmark(url) {
    const res = await api.get('/bookmarks/check', {
      params: { url }
    });
    return res.data;
  }
};
