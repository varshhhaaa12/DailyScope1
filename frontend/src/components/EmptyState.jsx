import React from 'react';

export default function EmptyState({ icon = 'bi-inbox', title, description, actionText, onAction }) {
  return (
    <div className="card ds-card text-center p-5 my-4">
      <div 
        className="rounded-circle d-inline-flex align-items-center justify-content-center text-secondary mx-auto mb-3"
        style={{ width: 64, height: 64, backgroundColor: 'var(--bg-surface-secondary)' }}
      >
        <i className={`bi ${icon} fs-2`}></i>
      </div>
      <h5 className="fw-bold mb-2">{title}</h5>
      {description && <p className="text-muted small mx-auto mb-3" style={{ maxWidth: 420 }}>{description}</p>}
      {actionText && onAction && (
        <div>
          <button onClick={onAction} className="btn btn-ds-primary btn-sm">
            {actionText}
          </button>
        </div>
      )}
    </div>
  );
}
