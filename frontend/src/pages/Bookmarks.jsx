import React, { useState, useEffect } from 'react';
import { newsService } from '../services/newsService';
import NewsCard from '../components/NewsCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function Bookmarks() {
  const [bookmarks, setBookmarks] = useState([]);
  const [category, setCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookmarks();
  }, [category]);

  const fetchBookmarks = async () => {
    try {
      setLoading(true);
      const params = {};
      if (category !== 'All') params.category = category;
      if (searchQuery.trim()) params.q = searchQuery.trim();

      const data = await newsService.getBookmarks(params);
      if (data.success) {
        setBookmarks(data.bookmarks || []);
      }
    } catch (err) {
      console.error('Failed to load bookmarks:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchBookmarks();
  };

  const handleBookmarkChanged = (isSaved, article) => {
    if (!isSaved) {
      setBookmarks(prev => prev.filter(b => b.article_url !== (article.url || article.article_url)));
    }
  };

  const categories = ['All', ...new Set(bookmarks.map(b => b.category).filter(Boolean))];

  return (
    <div className="bookmarks-page pb-5">
      <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-4">
        <div>
          <h3 className="fw-bold mb-1">Bookmarked Articles</h3>
          <p className="text-secondary small mb-0">
            Your saved repository of key news events and analytical editorials for exam revision.
          </p>
        </div>

        <div className="badge bg-warning bg-opacity-10 text-dark border border-warning px-3 py-2 rounded-pill small fw-semibold">
          <i className="bi bi-bookmark-star-fill text-warning me-1"></i> {bookmarks.length} Saved Items
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="card ds-card p-3 p-md-4 mb-4">
        <form onSubmit={handleSearchSubmit} className="row g-2 align-items-center">
          <div className="col-md-7 position-relative">
            <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"></i>
            <input
              type="text"
              className="form-control ds-input ps-5"
              placeholder="Search saved articles by headline, keyword..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="col-md-3">
            <select
              className="form-select ds-input"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {categories.map((c) => (
                <option key={c} value={c}>{c === 'All' ? 'All Categories' : c}</option>
              ))}
            </select>
          </div>

          <div className="col-md-2">
            <button type="submit" className="btn btn-ds-primary w-100">
              Filter
            </button>
          </div>
        </form>
      </div>

      {/* Bookmarks Grid */}
      {loading ? (
        <LoadingSpinner message="Loading your bookmarks..." />
      ) : bookmarks.length === 0 ? (
        <EmptyState
          icon="bi-bookmark-star"
          title="No bookmarks saved"
          description="Browse news articles and click the bookmark ribbon icon to save articles here for later study."
          actionText="Browse News Feed"
          onAction={() => window.location.href = '/news'}
        />
      ) : (
        <div className="row g-4">
          {bookmarks.map((bm) => (
            <div key={bm.id} className="col-md-6 col-lg-4">
              <NewsCard
                article={{
                  ...bm,
                  url: bm.article_url,
                  bookmark_id: bm.id
                }}
                initialBookmarked={true}
                onBookmarkChanged={handleBookmarkChanged}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
