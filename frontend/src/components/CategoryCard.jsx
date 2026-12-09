import React from 'react';

const CATEGORY_ICONS = {
  'National Affairs': { icon: 'bi-flag-fill', color: '#3b82f6', bg: 'rgba(59, 130, 246, 0.1)' },
  'International Affairs': { icon: 'bi-globe-americas', color: '#8b5cf6', bg: 'rgba(139, 92, 246, 0.1)' },
  'Politics and Governance': { icon: 'bi-building-fill', color: '#f59e0b', bg: 'rgba(245, 158, 11, 0.1)' },
  'Economy and Finance': { icon: 'bi-currency-exchange', color: '#10b981', bg: 'rgba(16, 185, 129, 0.1)' },
  'Business': { icon: 'bi-briefcase-fill', color: '#06b6d4', bg: 'rgba(6, 182, 212, 0.1)' },
  'Science and Technology': { icon: 'bi-cpu-fill', color: '#ec4899', bg: 'rgba(236, 72, 153, 0.1)' },
  'Environment': { icon: 'bi-tree-fill', color: '#22c55e', bg: 'rgba(34, 197, 94, 0.1)' },
  'Sports': { icon: 'bi-trophy-fill', color: '#f97316', bg: 'rgba(249, 115, 22, 0.1)' }
};

export default function CategoryCard({ category, isSelected = false, onClick }) {
  const meta = CATEGORY_ICONS[category.name] || {
    icon: 'bi-folder-fill',
    color: '#3b82f6',
    bg: 'rgba(59, 130, 246, 0.1)'
  };

  return (
    <div
      onClick={onClick}
      className={`card ds-card ds-card-hover p-3 text-start cursor-pointer transition h-100 ${
        isSelected ? 'border-primary shadow' : ''
      }`}
      style={{
        cursor: 'pointer',
        backgroundColor: isSelected ? 'var(--brand-primary-light)' : 'var(--bg-surface)',
        borderColor: isSelected ? 'var(--brand-primary)' : 'var(--border-color)'
      }}
    >
      <div className="d-flex align-items-center gap-3">
        <div
          className="rounded-3 d-flex align-items-center justify-content-center"
          style={{
            width: 44,
            height: 44,
            backgroundColor: meta.bg,
            color: meta.color,
            fontSize: '1.25rem'
          }}
        >
          <i className={`bi ${meta.icon}`}></i>
        </div>

        <div className="flex-grow-1 overflow-hidden">
          <h6 className="fw-bold mb-1 text-truncate" style={{ fontSize: '0.92rem' }}>
            {category.name}
          </h6>
          <span className="text-muted small" style={{ fontSize: '0.75rem' }}>
            {category.article_count || 'Latest'} articles
          </span>
        </div>

        <i className="bi bi-chevron-right text-muted fs-6"></i>
      </div>
    </div>
  );
}
