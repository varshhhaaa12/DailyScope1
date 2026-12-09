import React, { useState, useEffect } from 'react';
import { notificationService } from '../services/quizService';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    try {
      setLoading(true);
      const data = await notificationService.getNotifications();
      if (data.success) {
        setNotifications(data.notifications || []);
        setUnreadCount(data.unread_count || 0);
      }
    } catch (err) {
      console.error('Failed to load notifications:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkRead = async (id) => {
    try {
      await notificationService.markRead(id);
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, is_read: 1 } : n));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (err) {
      console.error('Error marking as read:', err);
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await notificationService.markAllRead();
      setNotifications(prev => prev.map(n => ({ ...n, is_read: 1 })));
      setUnreadCount(0);
    } catch (err) {
      console.error('Error marking all as read:', err);
    }
  };

  const handleDelete = async (id) => {
    try {
      await notificationService.deleteNotification(id);
      const target = notifications.find(n => n.id === id);
      setNotifications(prev => prev.filter(n => n.id !== id));
      if (target && !target.is_read) {
        setUnreadCount(prev => Math.max(0, prev - 1));
      }
    } catch (err) {
      console.error('Error deleting notification:', err);
    }
  };

  const getIconForType = (type) => {
    switch (type) {
      case 'quiz':
        return { icon: 'bi-patch-question-fill', color: 'text-warning', bg: 'rgba(245, 158, 11, 0.1)' };
      case 'event':
        return { icon: 'bi-calendar-check-fill', color: 'text-success', bg: 'rgba(16, 185, 129, 0.1)' };
      default:
        return { icon: 'bi-bell-fill', color: 'text-primary', bg: 'rgba(37, 99, 235, 0.1)' };
    }
  };

  return (
    <div className="notifications-page pb-5">
      <div className="d-flex flex-column flex-md-row align-items-md-center justify-content-between gap-3 mb-4">
        <div>
          <h3 className="fw-bold mb-1">Notifications & Study Reminders</h3>
          <p className="text-secondary small mb-0">
            Automated alerts for daily quizzes, upcoming schedule milestones, and editorial releases.
          </p>
        </div>

        {notifications.length > 0 && (
          <button
            onClick={handleMarkAllRead}
            disabled={unreadCount === 0}
            className="btn btn-outline-secondary btn-sm d-flex align-items-center gap-1"
          >
            <i className="bi bi-check2-all"></i>
            <span>Mark All as Read</span>
          </button>
        )}
      </div>

      {loading ? (
        <LoadingSpinner message="Checking notifications..." />
      ) : notifications.length === 0 ? (
        <EmptyState
          icon="bi-bell-slash"
          title="No notifications"
          description="You are fully caught up! Daily study reminders and quiz alerts will appear here."
        />
      ) : (
        <div className="card ds-card p-3">
          <div className="d-flex flex-column gap-2">
            {notifications.map((n) => {
              const meta = getIconForType(n.type);
              return (
                <div
                  key={n.id}
                  className={`p-3 rounded-3 border d-flex align-items-start gap-3 transition ${
                    !n.is_read ? 'border-primary border-opacity-50' : ''
                  }`}
                  style={{
                    backgroundColor: !n.is_read ? 'var(--brand-primary-light)' : 'var(--bg-surface)',
                    borderColor: 'var(--border-color)'
                  }}
                >
                  <div
                    className="rounded-3 d-flex align-items-center justify-content-center flex-shrink-0"
                    style={{ width: 40, height: 40, backgroundColor: meta.bg }}
                  >
                    <i className={`bi ${meta.icon} ${meta.color} fs-5`}></i>
                  </div>

                  <div className="flex-grow-1 overflow-hidden">
                    <div className="d-flex align-items-center justify-content-between mb-1">
                      <h6 className="fw-semibold mb-0" style={{ fontSize: '0.92rem' }}>
                        {n.title}
                        {!n.is_read && (
                          <span className="badge bg-primary ms-2 rounded-pill" style={{ fontSize: '0.65rem' }}>
                            New
                          </span>
                        )}
                      </h6>
                      <span className="text-muted small" style={{ fontSize: '0.72rem' }}>
                        {n.created_at ? new Date(n.created_at).toLocaleDateString() : 'Recent'}
                      </span>
                    </div>

                    <p className="text-secondary small mb-2" style={{ lineHeight: 1.4 }}>
                      {n.message}
                    </p>

                    <div className="d-flex gap-2">
                      {!n.is_read && (
                        <button
                          onClick={() => handleMarkRead(n.id)}
                          className="btn btn-sm btn-link text-primary p-0 text-decoration-none small"
                        >
                          Mark as read
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(n.id)}
                        className="btn btn-sm btn-link text-danger p-0 text-decoration-none small ms-3"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
