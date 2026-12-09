import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { authService } from '../services/authService';

export default function Profile() {
  const { user, refreshUser } = useAuth();
  const { theme, setTheme } = useTheme();

  // Profile fields
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [profileMsg, setProfileMsg] = useState('');
  const [profileError, setProfileError] = useState('');
  const [updatingProfile, setUpdatingProfile] = useState(false);

  // Password fields
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [pwdMsg, setPwdMsg] = useState('');
  const [pwdError, setPwdError] = useState('');
  const [changingPwd, setChangingPwd] = useState(false);

  // Preferences fields
  const [digestPref, setDigestPref] = useState(user?.notification_preferences?.daily_digest ?? true);
  const [quizPref, setQuizPref] = useState(user?.notification_preferences?.quiz_reminders ?? true);
  const [eventPref, setEventPref] = useState(user?.notification_preferences?.event_alerts ?? true);
  const [prefMsg, setPrefMsg] = useState('');

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setProfileMsg('');
    setProfileError('');
    setUpdatingProfile(true);
    try {
      const res = await authService.updateProfile(fullName, email);
      if (res.success) {
        setProfileMsg('Profile updated successfully!');
        await refreshUser();
      }
    } catch (err) {
      setProfileError(err.message || 'Failed to update profile.');
    } finally {
      setUpdatingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setPwdMsg('');
    setPwdError('');

    if (newPassword !== confirmPassword) {
      setPwdError('New passwords do not match.');
      return;
    }
    if (newPassword.length < 6) {
      setPwdError('New password must be at least 6 characters long.');
      return;
    }

    setChangingPwd(true);
    try {
      const res = await authService.changePassword(currentPassword, newPassword);
      if (res.success) {
        setPwdMsg('Password updated successfully!');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      }
    } catch (err) {
      setPwdError(err.message || 'Failed to update password.');
    } finally {
      setChangingPwd(false);
    }
  };

  const handleSavePreferences = async (e) => {
    e.preventDefault();
    setPrefMsg('');
    try {
      await authService.updatePreferences(theme, {
        daily_digest: digestPref,
        quiz_reminders: quizPref,
        event_alerts: eventPref
      });
      setPrefMsg('Preferences saved successfully!');
      await refreshUser();
      setTimeout(() => setPrefMsg(''), 3000);
    } catch (err) {
      alert('Error saving preferences: ' + err.message);
    }
  };

  return (
    <div className="profile-page pb-5">
      <div className="mb-4">
        <h3 className="fw-bold mb-1">Aspirant Profile & Preferences</h3>
        <p className="text-secondary small mb-0">
          Manage your account credentials, dark mode theme preferences, and revision notification settings.
        </p>
      </div>

      <div className="row g-4">
        {/* Left Column: Account Details */}
        <div className="col-lg-6">
          {/* User Bio Card */}
          <div className="card ds-card p-4 mb-4">
            <div className="d-flex align-items-center gap-3 mb-4">
              <div 
                className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center fw-bold shadow-sm"
                style={{ width: 64, height: 64, fontSize: '1.5rem' }}
              >
                {user?.username?.charAt(0).toUpperCase() || 'U'}
              </div>
              <div>
                <h5 className="fw-bold mb-1">{user?.full_name || user?.username}</h5>
                <span className="badge bg-primary bg-opacity-10 text-primary me-2">@{user?.username}</span>
                <span className="text-muted small">DailyScope Aspirant</span>
              </div>
            </div>

            <form onSubmit={handleUpdateProfile}>
              <h6 className="fw-bold mb-3">Personal Information</h6>

              {profileMsg && <div className="alert alert-success py-2 small">{profileMsg}</div>}
              {profileError && <div className="alert alert-danger py-2 small">{profileError}</div>}

              <div className="mb-3">
                <label className="form-label small fw-semibold text-muted">Full Name</label>
                <input
                  type="text"
                  className="form-control ds-input"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>

              <div className="mb-4">
                <label className="form-label small fw-semibold text-muted">Email Address</label>
                <input
                  type="email"
                  className="form-control ds-input"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <button type="submit" disabled={updatingProfile} className="btn btn-ds-primary btn-sm px-4">
                {updatingProfile ? 'Saving...' : 'Update Profile'}
              </button>
            </form>
          </div>

          {/* Change Password Card */}
          <div className="card ds-card p-4">
            <h6 className="fw-bold mb-3">Security & Password</h6>

            {pwdMsg && <div className="alert alert-success py-2 small">{pwdMsg}</div>}
            {pwdError && <div className="alert alert-danger py-2 small">{pwdError}</div>}

            <form onSubmit={handleChangePassword}>
              <div className="mb-3">
                <label className="form-label small fw-semibold text-muted">Current Password</label>
                <input
                  type="password"
                  className="form-control ds-input"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                />
              </div>

              <div className="mb-3">
                <label className="form-label small fw-semibold text-muted">New Password</label>
                <input
                  type="password"
                  className="form-control ds-input"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
              </div>

              <div className="mb-4">
                <label className="form-label small fw-semibold text-muted">Confirm New Password</label>
                <input
                  type="password"
                  className="form-control ds-input"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>

              <button type="submit" disabled={changingPwd} className="btn btn-outline-primary btn-sm px-4">
                {changingPwd ? 'Updating...' : 'Change Password'}
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Study & App Preferences */}
        <div className="col-lg-6">
          <div className="card ds-card p-4 h-100">
            <h6 className="fw-bold mb-3">Application Preferences</h6>

            {prefMsg && <div className="alert alert-success py-2 small">{prefMsg}</div>}

            <form onSubmit={handleSavePreferences}>
              {/* Theme Settings */}
              <div className="mb-4">
                <label className="form-label small fw-semibold text-muted mb-2">Display Theme</label>
                <div className="d-flex gap-3">
                  <div 
                    onClick={() => setTheme('light')}
                    className={`card p-3 flex-grow-1 cursor-pointer transition border text-center ${theme === 'light' ? 'border-primary shadow-sm' : ''}`}
                    style={{ cursor: 'pointer', backgroundColor: theme === 'light' ? 'var(--brand-primary-light)' : 'var(--bg-surface)' }}
                  >
                    <i className="bi bi-sun-fill text-warning fs-3 mb-1"></i>
                    <div className="fw-semibold small">Light Theme</div>
                  </div>

                  <div 
                    onClick={() => setTheme('dark')}
                    className={`card p-3 flex-grow-1 cursor-pointer transition border text-center ${theme === 'dark' ? 'border-primary shadow-sm' : ''}`}
                    style={{ cursor: 'pointer', backgroundColor: theme === 'dark' ? 'var(--brand-primary-light)' : 'var(--bg-surface)' }}
                  >
                    <i className="bi bi-moon-stars-fill text-primary fs-3 mb-1"></i>
                    <div className="fw-semibold small">Dark Theme</div>
                  </div>
                </div>
              </div>

              {/* Notification Toggles */}
              <div className="mb-4">
                <label className="form-label small fw-semibold text-muted mb-3">In-App Notification Alerts</label>

                <div className="form-check form-switch mb-3">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id="digestCheck"
                    checked={digestPref}
                    onChange={(e) => setDigestPref(e.target.checked)}
                  />
                  <label className="form-check-label small" htmlFor="digestCheck">
                    <strong>Daily News Digest</strong> — Morning briefing notifications on top national events
                  </label>
                </div>

                <div className="form-check form-switch mb-3">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id="quizCheck"
                    checked={quizPref}
                    onChange={(e) => setQuizPref(e.target.checked)}
                  />
                  <label className="form-check-label small" htmlFor="quizCheck">
                    <strong>Quiz Reminders</strong> — Alerts for new current affairs quizzes
                  </label>
                </div>

                <div className="form-check form-switch mb-4">
                  <input
                    className="form-check-input"
                    type="checkbox"
                    id="eventCheck"
                    checked={eventPref}
                    onChange={(e) => setEventPref(e.target.checked)}
                  />
                  <label className="form-check-label small" htmlFor="eventCheck">
                    <strong>Study Planner Alerts</strong> — Notifications on scheduled target days
                  </label>
                </div>
              </div>

              <button type="submit" className="btn btn-ds-primary btn-sm px-4">
                Save Preferences
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
