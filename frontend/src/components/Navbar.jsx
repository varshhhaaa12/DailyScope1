import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { notificationService } from '../services/quizService';

export default function Navbar({ onToggleSidebar }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState([]);
  const [showNotifMenu, setShowNotifMenu] = useState(false);

  const fetchNotifs = async () => {
    if (!user) return;
    try {
      const data = await notificationService.getNotifications();
      if (data.success) {
        setNotifications(data.notifications.slice(0, 4));
        setUnreadCount(data.unread_count);
      }
    } catch (err) {
      // ignore
    }
  };

  useEffect(() => {
    fetchNotifs();
    const interval = setInterval(fetchNotifs, 45000);
    return () => clearInterval(interval);
  }, [user]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/news?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchQuery('');
    }
  };

  return (
    <header 
      className="sticky-top border-bottom d-flex align-items-center justify-content-between px-3 px-md-4"
      style={{
        height: 'var(--navbar-height)',
        backgroundColor: 'var(--bg-surface)',
        borderColor: 'var(--border-color)',
        zIndex: 1030
      }}
    >
      <div className="d-flex align-items-center gap-3">
        {/* Mobile menu trigger */}
        <button
          className="btn btn-sm btn-outline-secondary d-lg-none"
          onClick={onToggleSidebar}
          aria-label="Toggle navigation menu"
        >
          <i className="bi bi-list fs-5"></i>
        </button>

        {/* Global Search Bar */}
        <form onSubmit={handleSearchSubmit} className="d-none d-sm-flex align-items-center position-relative" style={{ width: 280 }}>
          <i className="bi bi-search position-absolute text-muted ms-3" style={{ pointerEvents: 'none' }}></i>
          <input
            type="search"
            className="form-control form-control-sm ds-input ps-5 py-2"
            placeholder="Search current affairs, topics..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </form>
      </div>

      {/* Right controls */}
      <div className="d-flex align-items-center gap-2 gap-md-3">
        {/* Dark/Light mode toggle */}
        <button
          onClick={toggleTheme}
          className="btn btn-sm btn-outline-secondary rounded-circle d-flex align-items-center justify-content-center"
          style={{ width: 38, height: 38 }}
          title={`Switch to ${theme === 'light' ? 'Dark' : 'Light'} mode`}
        >
          <i className={`bi ${theme === 'light' ? 'bi-moon-stars-fill text-secondary' : 'bi-sun-fill text-warning'} fs-6`}></i>
        </button>

        {/* Notifications dropdown */}
        <div className="position-relative">
          <button
            onClick={() => setShowNotifMenu(!showNotifMenu)}
            className="btn btn-sm btn-outline-secondary rounded-circle d-flex align-items-center justify-content-center position-relative"
            style={{ width: 38, height: 38 }}
            title="Notifications"
          >
            <i className="bi bi-bell-fill fs-6 text-secondary"></i>
            {unreadCount > 0 && (
              <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger" style={{ fontSize: '0.65rem' }}>
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {showNotifMenu && (
            <div 
              className="position-absolute end-0 mt-2 rounded-3 shadow-lg border p-2"
              style={{
                width: 320,
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-color)',
                zIndex: 1050
              }}
            >
              <div className="d-flex align-items-center justify-content-between p-2 border-bottom" style={{ borderColor: 'var(--border-color)' }}>
                <span className="fw-bold small">Notifications</span>
                <Link to="/notifications" onClick={() => setShowNotifMenu(false)} className="small text-primary text-decoration-none">
                  View All
                </Link>
              </div>

              <div className="py-2">
                {notifications.length === 0 ? (
                  <div className="text-center text-muted py-3 small">No notifications yet.</div>
                ) : (
                  notifications.map((n) => (
                    <div key={n.id} className="p-2 rounded-2 hover-bg mb-1" style={{ fontSize: '0.8rem' }}>
                      <div className="d-flex align-items-center justify-content-between">
                        <span className="fw-semibold text-truncate">{n.title}</span>
                        {!n.is_read && <span className="badge bg-primary p-1 rounded-circle" style={{ width: 6, height: 6 }}></span>}
                      </div>
                      <div className="text-muted text-truncate">{n.message}</div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile Avatar & dropdown */}
        {user ? (
          <Link
            to="/profile"
            className="d-flex align-items-center gap-2 text-decoration-none p-1 rounded-3 hover-bg"
            title="View Profile"
          >
            <div 
              className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center fw-bold shadow-sm"
              style={{ width: 36, height: 36 }}
            >
              {user.username?.charAt(0).toUpperCase() || 'U'}
            </div>
            <div className="d-none d-md-block text-start" style={{ lineHeight: 1.2 }}>
              <div className="fw-semibold" style={{ fontSize: '0.85rem', color: 'var(--text-primary)' }}>
                {user.full_name?.split(' ')[0] || user.username}
              </div>
              <div className="text-muted" style={{ fontSize: '0.7rem' }}>Aspirant</div>
            </div>
          </Link>
        ) : (
          <div className="d-flex align-items-center gap-2">
            <Link to="/login" className="btn btn-sm btn-outline-primary">Log in</Link>
            <Link to="/register" className="btn btn-sm btn-ds-primary">Register</Link>
          </div>
        )}
      </div>
    </header>
  );
}
