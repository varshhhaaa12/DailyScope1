import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Sidebar({ isOpen, onClose }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [
    { to: '/', label: 'Dashboard', icon: 'bi-grid-1x2-fill' },
    { to: '/news', label: 'News Feed', icon: 'bi-newspaper' },
    { to: '/categories', label: 'Categories', icon: 'bi-collection' },
    { to: '/bookmarks', label: 'Bookmarks', icon: 'bi-bookmark-star-fill' },
    { to: '/notes', label: 'Notes & Editor', icon: 'bi-journal-richtext' },
    { to: '/quiz', label: 'Daily Quiz', icon: 'bi-patch-question-fill' },
    { to: '/calendar', label: 'Study Planner', icon: 'bi-calendar3' },
    { to: '/progress', label: 'Learning Progress', icon: 'bi-bar-chart-line-fill' },
    { to: '/notifications', label: 'Notifications', icon: 'bi-bell-fill' },
    { to: '/profile', label: 'Profile', icon: 'bi-person-circle' }
  ];

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div 
          className="position-fixed top-0 start-0 w-100 h-100 bg-dark bg-opacity-50 d-lg-none"
          style={{ zIndex: 1040 }}
          onClick={onClose}
        />
      )}

      <aside
        className={`d-flex flex-column border-end position-fixed top-0 bottom-0 start-0 ${
          isOpen ? 'show' : ''
        }`}
        style={{
          width: 'var(--sidebar-width)',
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-color)',
          zIndex: 1045,
          transition: 'transform 0.3s ease',
          transform: isOpen || window.innerWidth >= 992 ? 'translateX(0)' : 'translateX(-100%)'
        }}
      >
        {/* Brand header */}
        <div className="d-flex align-items-center justify-content-between p-3 border-bottom" style={{ borderColor: 'var(--border-color)', height: 'var(--navbar-height)' }}>
          <div className="d-flex align-items-center gap-2">
            <div 
              className="rounded-3 d-flex align-items-center justify-content-center text-white"
              style={{
                width: 36,
                height: 36,
                background: 'linear-gradient(135deg, #2563eb, #7c3aed)',
                fontWeight: 800,
                fontSize: '1.2rem'
              }}
            >
              <i className="bi bi-compass"></i>
            </div>
            <div>
              <span className="brand-font fs-5 text-primary fw-bold">DailyScope</span>
              <span className="d-block text-muted" style={{ fontSize: '0.65rem', letterSpacing: '0.05em', textTransform: 'uppercase' }}>Current Affairs Hub</span>
            </div>
          </div>
          <button 
            className="btn btn-sm btn-link text-muted d-lg-none p-1"
            onClick={onClose}
            aria-label="Close menu"
          >
            <i className="bi bi-x-lg fs-5"></i>
          </button>
        </div>

        {/* Navigation list */}
        <div className="p-3 flex-grow-1 overflow-y-auto">
          <div className="text-uppercase text-muted fw-semibold mb-2 px-2" style={{ fontSize: '0.68rem', letterSpacing: '0.08em' }}>
            Menu
          </div>
          <nav className="nav nav-pills flex-column gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => { if (window.innerWidth < 992) onClose(); }}
                className={({ isActive }) =>
                  `nav-link d-flex align-items-center gap-3 px-3 py-2 rounded-3 text-decoration-none transition ${
                    isActive
                      ? 'bg-primary text-white fw-semibold shadow-sm'
                      : 'text-secondary hover-bg'
                  }`
                }
                style={({ isActive }) => ({
                  color: isActive ? '#ffffff' : 'var(--text-secondary)',
                  backgroundColor: isActive ? 'var(--brand-primary)' : 'transparent',
                  fontSize: '0.92rem'
                })}
              >
                <i className={`bi ${item.icon} fs-5`}></i>
                <span>{item.label}</span>
              </NavLink>
            ))}
          </nav>

          {/* Quick Quiz Callout */}
          <div 
            className="mt-4 p-3 rounded-3 text-white position-relative overflow-hidden"
            style={{
              background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
              boxShadow: '0 4px 12px rgba(59, 130, 246, 0.25)'
            }}
          >
            <div className="fw-bold mb-1" style={{ fontSize: '0.9rem' }}>Daily Challenge</div>
            <div className="small opacity-90 mb-2" style={{ fontSize: '0.78rem' }}>10 questions to test today's news mastery</div>
            <button 
              className="btn btn-light btn-sm fw-semibold w-100 text-primary py-1"
              style={{ fontSize: '0.8rem' }}
              onClick={() => {
                navigate('/quiz');
                if (window.innerWidth < 992) onClose();
              }}
            >
              Start Quiz <i className="bi bi-arrow-right ms-1"></i>
            </button>
          </div>
        </div>

        {/* User profile footer */}
        {user && (
          <div className="p-3 border-top mt-auto" style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-surface-secondary)' }}>
            <div className="d-flex align-items-center justify-content-between">
              <div className="d-flex align-items-center gap-2 overflow-hidden me-2">
                <div 
                  className="rounded-circle bg-primary bg-opacity-10 text-primary d-flex align-items-center justify-content-center fw-bold"
                  style={{ width: 34, height: 34, flexShrink: 0 }}
                >
                  {user.username?.charAt(0).toUpperCase() || 'U'}
                </div>
                <div className="overflow-hidden text-truncate">
                  <div className="fw-semibold text-truncate" style={{ fontSize: '0.85rem' }}>{user.full_name || user.username}</div>
                  <div className="text-muted text-truncate" style={{ fontSize: '0.72rem' }}>@{user.username}</div>
                </div>
              </div>
              <button 
                onClick={handleLogout}
                className="btn btn-sm btn-outline-danger p-1 rounded-2"
                title="Log out"
                style={{ width: 30, height: 30 }}
              >
                <i className="bi bi-box-arrow-right"></i>
              </button>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
