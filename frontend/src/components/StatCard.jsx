import React from 'react';

export default function StatCard({ title, value, subtitle, icon, iconColor = 'primary', iconBg }) {
  return (
    <div className="card ds-card p-3 h-100">
      <div className="d-flex align-items-center justify-content-between mb-2">
        <span className="text-secondary fw-semibold small" style={{ fontSize: '0.82rem' }}>
          {title}
        </span>
        <div
          className={`rounded-3 d-flex align-items-center justify-content-center text-${iconColor}`}
          style={{
            width: 38,
            height: 38,
            backgroundColor: iconBg || 'var(--brand-primary-light)',
            fontSize: '1.1rem'
          }}
        >
          <i className={`bi ${icon}`}></i>
        </div>
      </div>

      <div className="brand-font fw-bold fs-3 text-primary mb-1">
        {value}
      </div>

      {subtitle && (
        <div className="text-muted small" style={{ fontSize: '0.75rem' }}>
          {subtitle}
        </div>
      )}
    </div>
  );
}
