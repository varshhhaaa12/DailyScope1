import React, { useState } from 'react';
import { newsService } from '../services/newsService';

export default function NewsCard({ article, initialBookmarked = false, onBookmarkChanged }) {
  const [isBookmarked, setIsBookmarked] = useState(initialBookmarked);
  const [loadingBookmark, setLoadingBookmark] = useState(false);
  const [imgError, setImgError] = useState(false);

  const fallbackImages = [
    'https://images.unsplash.com/photo-1585829365295-ab7cd400c167?w=600',
    'https://images.unsplash.com/photo-1504711434969-e33886168f5c?w=600',
    'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600',
    'https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?w=600'
  ];
  const placeholderImg = fallbackImages[Math.abs(article.title?.length || 0) % fallbackImages.length];

  const handleBookmarkToggle = async () => {
    setLoadingBookmark(true);
    try {
      if (isBookmarked) {
        if (article.bookmark_id) {
          await newsService.removeBookmark(article.bookmark_id);
        } else {
          await newsService.removeBookmarkByUrl(article.url || article.article_url);
        }
        setIsBookmarked(false);
        if (onBookmarkChanged) onBookmarkChanged(false, article);
      } else {
        await newsService.addBookmark(article);
        setIsBookmarked(true);
        if (onBookmarkChanged) onBookmarkChanged(true, article);
      }
    } catch (err) {
      console.error('Error toggling bookmark:', err);
    } finally {
      setLoadingBookmark(false);
    }
  };

  const formattedDate = article.published_at
    ? new Date(article.published_at).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      })
    : 'Recent';

  return (
    <div className="card ds-card ds-card-hover h-100 overflow-hidden d-flex flex-column">
      {/* Thumbnail */}
      <div className="position-relative" style={{ height: 180, backgroundColor: 'var(--bg-surface-secondary)' }}>
        <img
          src={!imgError && article.image_url ? article.image_url : placeholderImg}
          alt={article.title}
          onError={() => setImgError(true)}
          className="w-100 h-100 object-fit-cover"
          loading="lazy"
        />
        {/* Category Pill */}
        <span 
          className="position-absolute top-0 start-0 m-2 badge bg-dark bg-opacity-75 text-white fw-medium py-1 px-2 rounded-2"
          style={{ fontSize: '0.72rem', backdropFilter: 'blur(4px)' }}
        >
          {article.category || 'General'}
        </span>

        {/* Bookmark Action Button */}
        <button
          onClick={handleBookmarkToggle}
          disabled={loadingBookmark}
          className={`position-absolute top-0 end-0 m-2 btn btn-sm rounded-circle d-flex align-items-center justify-content-center shadow-sm ${
            isBookmarked ? 'btn-warning text-dark' : 'btn-light text-secondary'
          }`}
          style={{ width: 34, height: 34 }}
          title={isBookmarked ? 'Remove Bookmark' : 'Save Article'}
        >
          <i className={`bi ${isBookmarked ? 'bi-bookmark-star-fill text-dark' : 'bi-bookmark'} fs-6`}></i>
        </button>
      </div>

      {/* Card Content */}
      <div className="card-body p-3 d-flex flex-column flex-grow-1">
        {/* Source & Date */}
        <div className="d-flex align-items-center justify-content-between text-muted mb-2" style={{ fontSize: '0.75rem' }}>
          <span className="fw-semibold text-primary text-truncate me-2">
            <i className="bi bi-broadcast me-1"></i>
            {article.source || 'News Source'}
          </span>
          <span className="flex-shrink-0">
            <i className="bi bi-clock me-1"></i>
            {formattedDate}
          </span>
        </div>

        {/* Headline */}
        <h6 className="card-title fw-bold mb-2 line-clamp-2" style={{ fontSize: '0.98rem', lineHeight: 1.35 }}>
          {article.title}
        </h6>

        {/* Summary Description */}
        <p className="card-text text-secondary small flex-grow-1 line-clamp-3 mb-3" style={{ fontSize: '0.82rem', lineHeight: 1.45 }}>
          {article.description || 'Click Read Article to access comprehensive coverage, editorial commentary, and contextual background on this topic.'}
        </p>

        {/* Actions */}
        <div className="d-flex align-items-center justify-content-between pt-2 border-top mt-auto" style={{ borderColor: 'var(--border-color)' }}>
          <a
            href={article.url || article.article_url}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-sm btn-outline-primary py-1 px-3 rounded-2 fw-medium d-inline-flex align-items-center gap-1"
            style={{ fontSize: '0.8rem' }}
          >
            <span>Read Article</span>
            <i className="bi bi-box-arrow-up-right fs-7"></i>
          </a>

          <button
            onClick={handleBookmarkToggle}
            className="btn btn-sm btn-link text-decoration-none text-muted p-0"
            style={{ fontSize: '0.78rem' }}
          >
            {isBookmarked ? (
              <span className="text-warning fw-semibold"><i className="bi bi-check2"></i> Saved</span>
            ) : (
              <span>Save</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
