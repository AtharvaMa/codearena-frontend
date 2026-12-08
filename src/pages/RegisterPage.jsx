import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authService } from '../api/authService';

export default function RegisterPage() {
  const [name, setName] = useState('');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [registeredEmail, setRegisteredEmail] = useState('');
  const [resending, setResending] = useState(false);
  const [resendMessage, setResendMessage] = useState('');
  const { register } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);

    try {
      const data = await register(name, username, email, password);
      setRegisteredEmail(data?.email || email.trim().toLowerCase());
    } catch (err) {
      setError(err.response?.data?.message || err.response?.data || 'Registration failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!registeredEmail) return;
    setResending(true);
    setResendMessage('');
    setError('');
    try {
      const data = await authService.resendVerification(registeredEmail);
      setResendMessage(data?.message || 'Verification email resent. Please check your inbox.');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to resend verification email.');
    } finally {
      setResending(false);
    }
  };

  if (registeredEmail) {
    return (
      <div className="auth-page">
        <div className="auth-container">
          <div className="auth-card">
            <div className="auth-header">
              <div className="auth-icon">📧</div>
              <h1 className="auth-title">Verify Your Email</h1>
              <p className="auth-subtitle">
                We sent a verification link to <strong>{registeredEmail}</strong>
              </p>
            </div>

            <div className="alert alert-info" id="register-verify-notice">
              <span className="alert-icon">ℹ️</span>
              Click the link in your email to activate your account before signing in.
            </div>

            {resendMessage && (
              <div className="alert alert-success" id="register-resend-success">
                <span className="alert-icon">✉️</span>
                {resendMessage}
              </div>
            )}

            {error && (
              <div className="alert alert-error" id="register-resend-error">
                <span className="alert-icon">⚠️</span>
                {error}
              </div>
            )}

            <div className="verify-actions">
              <button
                type="button"
                onClick={handleResend}
                disabled={resending}
                className="btn btn-ghost btn-full"
                id="register-resend-btn"
              >
                {resending ? 'Sending...' : 'Resend Verification Email'}
              </button>

              <Link to="/login" className="btn btn-primary btn-full" id="register-goto-login">
                Go to Sign In
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <div className="auth-icon">🏆</div>
            <h1 className="auth-title">Join the Arena</h1>
            <p className="auth-subtitle">Create your account and start competing</p>
          </div>

          {error && (
            <div className="alert alert-error" id="register-error">
              <span className="alert-icon">⚠️</span>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="auth-form">
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="register-name" className="form-label">Full Name</label>
                <input
                  id="register-name"
                  type="text"
                  className="form-input"
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  autoFocus
                />
              </div>

              <div className="form-group">
                <label htmlFor="register-username" className="form-label">Username</label>
                <input
                  id="register-username"
                  type="text"
                  className="form-input"
                  placeholder="johndoe"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="register-email" className="form-label">Email</label>
              <input
                id="register-email"
                type="email"
                className="form-input"
                placeholder="john@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-row">
              <div className="form-group">
                <label htmlFor="register-password" className="form-label">Password</label>
                <input
                  id="register-password"
                  type="password"
                  className="form-input"
                  placeholder="Min 6 characters"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="register-confirm-password" className="form-label">Confirm Password</label>
                <input
                  id="register-confirm-password"
                  type="password"
                  className="form-input"
                  placeholder="Repeat password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-full"
              id="register-submit-btn"
              disabled={loading}
            >
              {loading ? (
                <span className="btn-loading">
                  <span className="spinner"></span>
                  Creating account...
                </span>
              ) : (
                'Create Account'
              )}
            </button>
          </form>

          <div className="auth-footer">
            <p>Already have an account? <Link to="/login" className="auth-link">Sign in</Link></p>
          </div>
        </div>

        <div className="auth-decoration">
          <div className="decoration-orb orb-1"></div>
          <div className="decoration-orb orb-2"></div>
          <div className="decoration-orb orb-3"></div>
        </div>
      </div>
    </div>
  );
}
