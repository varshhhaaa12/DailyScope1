import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await login(identifier, password);
      if (data.success) {
        navigate('/');
      }
    } catch (err) {
      setError(err.message || 'Invalid login credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleFillDemo = () => {
    setIdentifier('demo_aspirant');
    setPassword('password123');
    setError('');
  };

  return (
    <div className="d-flex align-items-center justify-content-center min-vh-100 p-3" style={{ backgroundColor: 'var(--bg-primary)' }}>
      <div className="card ds-card p-4 p-md-5 w-100 shadow-lg" style={{ maxWidth: 440, borderRadius: 20 }}>
        {/* Brand Header */}
        <div className="text-center mb-4">
          <div 
            className="rounded-3 d-inline-flex align-items-center justify-content-center text-white mb-2 shadow"
            style={{
              width: 52,
              height: 52,
              background: 'linear-gradient(135deg, #2563eb, #7c3aed)',
              fontSize: '1.75rem'
            }}
          >
            <i className="bi bi-compass"></i>
          </div>
          <h3 className="brand-font fw-bold text-primary mb-1">DailyScope</h3>
          <p className="text-muted small">AI-Powered Current Affairs Hub</p>
        </div>

        {error && (
          <div className="alert alert-danger py-2 small d-flex align-items-center gap-2 mb-3">
            <i className="bi bi-exclamation-circle-fill"></i>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label small fw-semibold text-muted">Username or Email</label>
            <div className="position-relative">
              <i className="bi bi-person position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"></i>
              <input
                type="text"
                className="form-control ds-input ps-5"
                placeholder="aspirant@dailyscope.edu"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="mb-4">
            <label className="form-label small fw-semibold text-muted">Password</label>
            <div className="position-relative">
              <i className="bi bi-shield-lock position-absolute top-50 start-0 translate-middle-y ms-3 text-muted"></i>
              <input
                type="password"
                className="form-control ds-input ps-5"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn btn-ds-primary w-100 py-2 fw-semibold mb-3"
          >
            {loading ? (
              <>
                <span className="spinner-border spinner-border-sm me-2" role="status"></span>
                Authenticating...
              </>
            ) : (
              'Log In to Dashboard'
            )}
          </button>

          {/* Quick Demo Credentials Autofill Button */}
          <div className="p-3 rounded-3 border mb-3 text-center" style={{ backgroundColor: 'var(--bg-surface-secondary)', borderColor: 'var(--border-color)' }}>
            <div className="small text-muted mb-2">Portfolio Evaluator / Demo User</div>
            <button
              type="button"
              onClick={handleFillDemo}
              className="btn btn-sm btn-outline-primary py-1 px-3 fw-semibold w-100"
            >
              <i className="bi bi-lightning-charge-fill text-warning me-1"></i> Auto-fill Demo Credentials
            </button>
          </div>

          <div className="text-center small text-muted">
            Don't have an aspirant account?{' '}
            <Link to="/register" className="text-primary fw-semibold text-decoration-none">
              Register here
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
