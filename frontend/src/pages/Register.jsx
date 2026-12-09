import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (username.length < 3) {
      setError('Username must be at least 3 characters.');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      const data = await register(username, email, password, fullName);
      if (data.success) {
        navigate('/');
      }
    } catch (err) {
      setError(err.message || 'Registration failed. Please check your details.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="d-flex align-items-center justify-content-center min-vh-100 p-3" style={{ backgroundColor: 'var(--bg-primary)' }}>
      <div className="card ds-card p-4 p-md-5 w-100 shadow-lg" style={{ maxWidth: 460, borderRadius: 20 }}>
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
          <h3 className="brand-font fw-bold text-primary mb-1">Create DailyScope Account</h3>
          <p className="text-muted small">Begin your current affairs and competitive study tracker</p>
        </div>

        {error && (
          <div className="alert alert-danger py-2 small d-flex align-items-center gap-2 mb-3">
            <i className="bi bi-exclamation-circle-fill"></i>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label small fw-semibold text-muted">Full Name</label>
            <input
              type="text"
              className="form-control ds-input"
              placeholder="e.g. Alex Sharma"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label small fw-semibold text-muted">Username</label>
            <input
              type="text"
              className="form-control ds-input"
              placeholder="e.g. aspirant_alex"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
          </div>

          <div className="mb-3">
            <label className="form-label small fw-semibold text-muted">Email Address</label>
            <input
              type="email"
              className="form-control ds-input"
              placeholder="alex@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="row g-2 mb-4">
            <div className="col-md-6">
              <label className="form-label small fw-semibold text-muted">Password</label>
              <input
                type="password"
                className="form-control ds-input"
                placeholder="Min 6 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <div className="col-md-6">
              <label className="form-label small fw-semibold text-muted">Confirm</label>
              <input
                type="password"
                className="form-control ds-input"
                placeholder="Confirm password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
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
                Creating account...
              </>
            ) : (
              'Register & Start Learning'
            )}
          </button>

          <div className="text-center small text-muted">
            Already have an account?{' '}
            <Link to="/login" className="text-primary fw-semibold text-decoration-none">
              Log in
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}
