import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { newsService } from '../services/newsService';
import NewsCard from '../components/NewsCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

const CATEGORIES = [
  'All',
  'National Affairs',
  'International Affairs',
  'Politics and Governance',
  'Economy and Finance',
  'Business',
  'Science and Technology',
  'Environment',
  'Sports'
];

export default function News() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category') || 'All';
  const initialQuery = searchParams.get('q') || '';

  const [articles, setArticles] = useState([]);
  const [category, setCategory] = useState(initialCategory);
  const [searchQuery, setSearchQuery] = useState(initialQuery);
  const [page, setPage] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [statusInfo, setStatusInfo] = useState(null);

  // Sync state if URL query params change
  useEffect(() => {
    const urlCat = searchParams.get('category') || 'All';
    const urlQ = searchParams.get('q') || '';
    setCategory(urlCat);
    setSearchQuery(urlQ);
    fetchNews(urlCat, urlQ, 1, false);
  }, [searchParams]);

  const fetchNews = async (cat, q, pageNum, append = false) => {
    try {
      if (pageNum === 1) setLoading(true);
      else setLoadingMore(true);

      const params = {
        category: cat === 'All' ? '' : cat,
        q: q.trim(),
        page: pageNum,
        page_size: 9
      };

      const [newsData, statusData] = await Promise.all([
        newsService.getHeadlines(params),
        newsService.getStatus()
      ]);

      if (newsData.success) {
        if (append) {
          setArticles(prev => [...prev, ...newsData.articles]);
        } else {
          setArticles(newsData.articles || []);
        }
        setTotalResults(newsData.total_results || 0);
        setPage(pageNum);
      }
      if (statusData.success) {
        setStatusInfo(statusData);
      }
    } catch (err) {
      console.error('Failed to fetch news:', err);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const handleCategorySelect = (selectedCat) => {
    setCategory(selectedCat);
    const newParams = {};
    if (selectedCat !== 'All') newParams.category = selectedCat;
    if (searchQuery.trim()) newParams.q = searchQuery.trim();
    setSearchParams(newParams);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const newParams = {};
    if (category !== 'All') newParams.category = category;
    if (searchQuery.trim()) newParams.q = searchQuery.trim();
    setSearchParams(newParams);
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    const newParams = {};
    if (category !== 'All') newParams.category = category;
    setSearchParams(newParams);
  };

  const handleLoadMore = () => {
    fetchNews(category, searchQuery, page + 1, true);
  };

  return (
    <div className="news-page pb-5">
      {/* Header */}
      <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-4">
        <div>
          <h3 className="fw-bold mb-1">Current Affairs & News Feed</h3>
          <p className="text-secondary small mb-0">
            Curated national and international developments categorized for competitive exam study.
          </p>
        </div>

        {/* Status Badge */}
        {statusInfo && (
          <div className="d-inline-flex align-items-center gap-2 px-3 py-1 rounded-pill small border" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-color)' }}>
            <span className={`badge rounded-circle p-1 ${statusInfo.mode === 'live' ? 'bg-success' : 'bg-info'}`} style={{ width: 8, height: 8 }}></span>
            <span className="text-muted" style={{ fontSize: '0.78rem' }}>
              Mode: <strong className="text-primary">{statusInfo.provider}</strong>
            </span>
          </div>
        )}
      </div>

      {/* Search and Category Filter Toolbar */}
      <div className="card ds-card p-3 p-md-4 mb-4">
        {/* Search Bar */}
        <form onSubmit={handleSearchSubmit} className="d-flex gap-2 mb-3">
          <div className="position-relative flex-grow-1">
            <i className="bi bi-search position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"></i>
            <input
              type="text"
              className="form-control ds-input ps-5"
              placeholder="Search news by headline, organization, policy, or keyword..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                onClick={handleClearSearch}
                className="btn btn-sm position-absolute top-50 end-0 translate-middle-y me-2 text-muted"
                title="Clear Search"
              >
                <i className="bi bi-x-circle-fill"></i>
              </button>
            )}
          </div>
          <button type="submit" className="btn btn-ds-primary flex-shrink-0 px-4">
            Search
          </button>
        </form>

        {/* Categories scrollable pill row */}
        <div className="d-flex align-items-center gap-2 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => {
            const isSelected = category.toLowerCase() === cat.toLowerCase();
            return (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategorySelect(cat)}
                className={`btn btn-sm rounded-pill px-3 py-1 flex-shrink-0 transition ${
                  isSelected
                    ? 'btn-primary text-white shadow-sm fw-semibold'
                    : 'btn-outline-secondary'
                }`}
                style={!isSelected ? {
                  backgroundColor: 'var(--bg-surface)',
                  borderColor: 'var(--border-color)',
                  color: 'var(--text-secondary)',
                  fontSize: '0.82rem'
                } : { fontSize: '0.82rem' }}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Results Header */}
      <div className="d-flex align-items-center justify-content-between mb-3">
        <div className="small text-muted">
          Showing <strong className="text-primary">{articles.length}</strong> of <strong className="text-primary">{totalResults}</strong> articles
          {category !== 'All' && <span> in <strong className="text-primary">{category}</strong></span>}
          {searchQuery && <span> matching "<strong className="text-primary">{searchQuery}</strong>"</span>}
        </div>
      </div>

      {/* Articles Grid */}
      {loading ? (
        <LoadingSpinner message="Fetching latest headlines..." />
      ) : articles.length === 0 ? (
        <EmptyState
          icon="bi-newspaper"
          title="No articles found"
          description="Try adjusting your search keywords or switching category filters."
          actionText="Reset Filters"
          onAction={() => {
            setCategory('All');
            setSearchQuery('');
            setSearchParams({});
          }}
        />
      ) : (
        <>
          <div className="row g-4">
            {articles.map((article) => (
              <div key={article.id} className="col-md-6 col-lg-4">
                <NewsCard article={article} />
              </div>
            ))}
          </div>

          {/* Load More Button */}
          {articles.length < totalResults && (
            <div className="text-center mt-5">
              <button
                onClick={handleLoadMore}
                disabled={loadingMore}
                className="btn btn-ds-outline px-4 py-2"
              >
                {loadingMore ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                    Loading more...
                  </>
                ) : (
                  <>Load More Articles <i className="bi bi-chevron-down ms-1"></i></>
                )}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
