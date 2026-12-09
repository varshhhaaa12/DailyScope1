import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { dashboardService } from '../services/quizService';
import { newsService } from '../services/newsService';
import StatCard from '../components/StatCard';
import NewsCard from '../components/NewsCard';
import LoadingSpinner from '../components/LoadingSpinner';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [activities, setActivities] = useState([]);
  const [recentNotes, setRecentNotes] = useState([]);
  const [headlines, setHeadlines] = useState([]);
  const [categories, setCategories] = useState([]);
  const [apiStatus, setApiStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      const [statsData, notesData, newsData, catsData, statusData] = await Promise.allSettled([
        dashboardService.getStats(),
        dashboardService.getRecentNotes(),
        dashboardService.getHeadlines(),
        newsService.getCategories(),
        newsService.getStatus()
      ]);

      if (statsData.status === 'fulfilled' && statsData.value.success) {
        setStats(statsData.value.stats);
        setActivities(statsData.value.recent_activities || []);
      }
      if (notesData.status === 'fulfilled' && notesData.value.success) {
        setRecentNotes(notesData.value.notes || []);
      }
      if (newsData.status === 'fulfilled' && newsData.value.success) {
        setHeadlines(newsData.value.articles || []);
      }
      if (catsData.status === 'fulfilled' && catsData.value.success) {
        setCategories(catsData.value.categories || []);
      }
      if (statusData.status === 'fulfilled' && statusData.value.success) {
        setApiStatus(statusData.value);
      }
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const currentDateStr = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  });

  if (loading) {
    return <LoadingSpinner message="Preparing your current affairs workspace..." />;
  }

  return (
    <div className="dashboard-page pb-5">
      {/* Welcome Banner */}
      <div 
        className="ds-card p-4 p-md-5 mb-4 position-relative overflow-hidden text-white"
        style={{
          background: 'linear-gradient(135deg, #1e3a8a, #2563eb 50%, #4f46e5)',
          borderRadius: 18,
          boxShadow: '0 10px 25px -5px rgba(37, 99, 235, 0.3)'
        }}
      >
        <div className="position-relative" style={{ zIndex: 2 }}>
          <div className="d-flex align-items-center gap-2 mb-2 opacity-90">
            <i className="bi bi-calendar3"></i>
            <span className="small text-uppercase tracking-wider">{currentDateStr}</span>
          </div>
          <h2 className="display-6 fw-bold mb-2">
            Welcome back, {user?.full_name?.split(' ')[0] || user?.username || 'Aspirant'}! 👋
          </h2>
          <p className="opacity-90 mb-4" style={{ maxWidth: 640 }}>
            Stay ahead in your competitive exam journey. Track top national and international developments, revise your rich-text notes, and benchmark your progress today.
          </p>

          <div className="d-flex flex-wrap gap-2">
            <Link to="/quiz" className="btn btn-light fw-semibold text-primary px-3 py-2 rounded-3 shadow-sm">
              <i className="bi bi-play-circle-fill me-2"></i> Take Daily Quiz
            </Link>
            <Link to="/notes" className="btn btn-outline-light fw-medium px-3 py-2 rounded-3">
              <i className="bi bi-pencil-square me-2"></i> Create Study Note
            </Link>
            <Link to="/news" className="btn btn-outline-light fw-medium px-3 py-2 rounded-3">
              <i className="bi bi-newspaper me-2"></i> Browse Latest News
            </Link>
          </div>
        </div>
      </div>

      {/* Mode / API status indicator banner */}
      {apiStatus?.mode === 'curated_demo' && (
        <div className="alert alert-info border-0 rounded-3 d-flex align-items-center justify-content-between p-3 mb-4 shadow-sm" style={{ backgroundColor: 'var(--brand-primary-light)', color: 'var(--text-primary)' }}>
          <div className="d-flex align-items-center gap-3">
            <i className="bi bi-info-circle-fill fs-4 text-primary"></i>
            <div>
              <span className="fw-semibold">Educational Demo Mode:</span> Curated current-affairs headlines active. To connect live international news providers, add a free <code className="px-1 bg-white rounded text-dark">NEWS_API_KEY</code> in the backend environment.
            </div>
          </div>
          <Link to="/news" className="btn btn-sm btn-primary flex-shrink-0 ms-2">
            Explore News
          </Link>
        </div>
      )}

      {/* Study Metrics Overview */}
      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-3">
          <StatCard
            title="Bookmarked Articles"
            value={stats?.total_bookmarks ?? 0}
            subtitle="Saved for exam revision"
            icon="bi-bookmark-star-fill"
            iconColor="primary"
            iconBg="rgba(37, 99, 235, 0.12)"
          />
        </div>
        <div className="col-6 col-lg-3">
          <StatCard
            title="Study Notes"
            value={stats?.total_notes ?? 0}
            subtitle="Rich-text summaries"
            icon="bi-journal-check"
            iconColor="success"
            iconBg="rgba(16, 185, 129, 0.12)"
          />
        </div>
        <div className="col-6 col-lg-3">
          <StatCard
            title="Quizzes Completed"
            value={stats?.quizzes_completed ?? 0}
            subtitle="Current affairs tests"
            icon="bi-patch-question-fill"
            iconColor="warning"
            iconBg="rgba(245, 158, 11, 0.12)"
          />
        </div>
        <div className="col-6 col-lg-3">
          <StatCard
            title="Avg Quiz Score"
            value={`${stats?.avg_quiz_score ?? 0}%`}
            subtitle={`Highest: ${stats?.max_quiz_score ?? 0}%`}
            icon="bi-trophy-fill"
            iconColor="danger"
            iconBg="rgba(239, 68, 68, 0.12)"
          />
        </div>
      </div>

      {/* Category Pills Quick Filter */}
      <div className="mb-4">
        <div className="d-flex align-items-center justify-content-between mb-3">
          <h5 className="fw-bold mb-0">Browse by Category</h5>
          <Link to="/categories" className="text-primary small text-decoration-none fw-semibold">
            View All Categories <i className="bi bi-arrow-right"></i>
          </Link>
        </div>
        <div className="d-flex flex-wrap gap-2">
          {categories.slice(0, 8).map((cat) => (
            <button
              key={cat.name}
              onClick={() => navigate(`/news?category=${encodeURIComponent(cat.name)}`)}
              className="btn btn-sm btn-outline-secondary rounded-pill px-3 py-1 d-flex align-items-center gap-2 hover-bg"
              style={{
                backgroundColor: 'var(--bg-surface)',
                borderColor: 'var(--border-color)',
                color: 'var(--text-primary)',
                fontSize: '0.85rem'
              }}
            >
              <span>{cat.name}</span>
              <span className="badge rounded-pill bg-primary bg-opacity-10 text-primary" style={{ fontSize: '0.7rem' }}>
                {cat.article_count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Grid: Latest News (2 cols) & Study Workspace (1 col) */}
      <div className="row g-4">
        {/* Left Column: Recent News Feed */}
        <div className="col-lg-8">
          <div className="d-flex align-items-center justify-content-between mb-3">
            <div className="d-flex align-items-center gap-2">
              <span className="rounded-circle bg-danger p-1 animate-pulse" style={{ width: 8, height: 8 }}></span>
              <h5 className="fw-bold mb-0">Top Headlines & Current Developments</h5>
            </div>
            <Link to="/news" className="text-primary small text-decoration-none fw-semibold">
              Full News Feed <i className="bi bi-arrow-right"></i>
            </Link>
          </div>

          <div className="row g-3">
            {headlines.map((article) => (
              <div key={article.id} className="col-md-6">
                <NewsCard article={article} />
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Daily Challenge + Recent Notes + Activity */}
        <div className="col-lg-4">
          {/* Daily Quiz Challenge Widget */}
          <div 
            className="ds-card p-4 mb-4 position-relative overflow-hidden"
            style={{
              background: 'linear-gradient(135deg, rgba(37, 99, 235, 0.08), rgba(99, 102, 241, 0.08))',
              borderColor: 'rgba(37, 99, 235, 0.2)'
            }}
          >
            <div className="d-flex align-items-center gap-2 text-primary fw-bold small text-uppercase mb-2">
              <i className="bi bi-lightning-charge-fill text-warning fs-5"></i>
              Daily Current Affairs Quiz
            </div>
            <h6 className="fw-bold mb-2">Test Your Preparedness</h6>
            <p className="text-secondary small mb-3">
              Practice timed multi-choice questions spanning National, Global Diplomacy, Space Science, and Economic Policies.
            </p>
            <Link to="/quiz" className="btn btn-ds-primary btn-sm w-100 py-2 d-flex align-items-center justify-content-center gap-2">
              <span>Start Today's Quiz</span>
              <i className="bi bi-arrow-right"></i>
            </Link>
          </div>

          {/* Recent Notes Card */}
          <div className="card ds-card p-4 mb-4">
            <div className="d-flex align-items-center justify-content-between mb-3">
              <h6 className="fw-bold mb-0">Recent Study Notes</h6>
              <Link to="/notes" className="small text-primary text-decoration-none">
                All Notes
              </Link>
            </div>

            {recentNotes.length === 0 ? (
              <div className="text-center text-muted py-3 small">
                No study notes created yet.<br />
                <Link to="/notes" className="btn btn-sm btn-outline-primary mt-2">
                  Create First Note
                </Link>
              </div>
            ) : (
              <div className="d-flex flex-column gap-2">
                {recentNotes.map((note) => (
                  <Link
                    key={note.id}
                    to={`/notes?id=${note.id}`}
                    className="p-2 rounded-3 text-decoration-none transition border d-flex flex-column hover-bg"
                    style={{ borderColor: 'var(--border-color)', backgroundColor: 'var(--bg-surface)' }}
                  >
                    <div className="fw-semibold text-truncate small" style={{ color: 'var(--text-primary)' }}>
                      {note.title}
                    </div>
                    <div className="d-flex align-items-center justify-content-between text-muted mt-1" style={{ fontSize: '0.72rem' }}>
                      <span className="badge bg-secondary bg-opacity-10 text-secondary">{note.category}</span>
                      <span>{note.note_date || 'Saved'}</span>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Recent Activity Timeline */}
          <div className="card ds-card p-4">
            <h6 className="fw-bold mb-3">Recent Study Activity</h6>
            {activities.length === 0 ? (
              <div className="text-center text-muted py-2 small">
                No recent study activity recorded.
              </div>
            ) : (
              <div className="d-flex flex-column gap-3">
                {activities.map((act, idx) => (
                  <div key={idx} className="d-flex align-items-start gap-2">
                    <span 
                      className={`badge rounded-circle p-1 mt-1 ${
                        act.type === 'quiz' ? 'bg-warning' : act.type === 'note' ? 'bg-success' : 'bg-primary'
                      }`}
                      style={{ width: 8, height: 8 }}
                    />
                    <div className="overflow-hidden">
                      <div className="text-truncate fw-medium" style={{ fontSize: '0.8rem', color: 'var(--text-primary)' }}>
                        {act.title}
                      </div>
                      <div className="text-muted" style={{ fontSize: '0.7rem' }}>
                        {act.activity_date ? new Date(act.activity_date).toLocaleString(undefined, { dateStyle: 'short', timeStyle: 'short' }) : 'Recently'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
