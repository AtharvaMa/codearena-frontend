import { useState, useEffect, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { authService } from '../api/authService';

export default function VerifyEmailPage() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');

  const [status, setStatus] = useState(token ? 'verifying' : 'error');
  const [message, setMessage] = useState(
    token ? 'Verifying your email address...' : 'Verification link is missing a token.'
  );
  const [resendEmail, setResendEmail] = useState('');
  const [resending, setResending] = useState(false);
  const [resendStatus, setResendStatus] = useState({ type: '', text: '' });

  // Prevent React StrictMode from consuming the single-use token twice in dev
  const calledForTokenRef = useRef(null);

  useEffect(() => {
    if (!token || calledForTokenRef.current === token) {
      return;
    }
    calledForTokenRef.current = token;

    const verify = async () => {
      try {
        const data = await authService.verifyEmail(token);
        setStatus('success');
        setMessage(data?.message || 'Email verified successfully! You can now sign in.');
      } catch (err) {
        setStatus('error');
        setMessage(
          err.response?.data?.message || 'Verification link is invalid or has expired.'
        );
        if (err.response?.data?.email) {
          setResendEmail(err.response.data.email);
        }
      }
    };

    verify();
  }, [token]);

  const handleResend = async (e) => {
    e.preventDefault();
    if (!resendEmail.trim()) return;

    setResending(true);
    setResendStatus({ type: '', text: '' });
    try {
      const data = await authService.resendVerification(resendEmail.trim());
      setResendStatus({
        type: 'success',
        text: data?.message || 'Verification email sent. Please check your inbox.',
      });
    } catch (err) {
      setResendStatus({
        type: 'error',
        text: err.response?.data?.message || 'Could not resend verification email.',
      });
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-card">
          <div className="auth-header">
            <div className="auth-icon">
              {status === 'verifying' ? '⏳' : status === 'success' ? '✅' : '📧'}
            </div>
            <h1 className="auth-title">
              {status === 'verifying'
                ? 'Verifying Email'
                : status === 'success'
                ? 'Email Verified'
                : 'Verification Failed'}
            </h1>
            <p className="auth-subtitle">{message}</p>
          </div>

          {status === 'verifying' && (
            <div className="verify-loading-box">
              <div className="loading-spinner-lg"></div>
            </div>
          )}

          {status === 'success' && (
            <div className="verify-actions">
              <div className="alert alert-success" id="verify-success">
                <span className="alert-icon">🎉</span>
                Your account is active. You can now sign in and start solving problems.
              </div>
              <Link to="/login" className="btn btn-primary btn-full" id="verify-login-btn">
                Continue to Sign In
              </Link>
            </div>
          )}

          {status === 'error' && (
            <div className="verify-actions">
              <div className="alert alert-error" id="verify-error">
                <span className="alert-icon">⚠️</span>
                {message}
              </div>

              {resendStatus.text && (
                <div
                  className={`alert ${resendStatus.type === 'success' ? 'alert-success' : 'alert-error'}`}
                  id="resend-feedback"
                >
                  <span className="alert-icon">{resendStatus.type === 'success' ? '✉️' : '⚠️'}</span>
                  {resendStatus.text}
                </div>
              )}

              <form onSubmit={handleResend} className="auth-form">
                <div className="form-group">
                  <label htmlFor="resend-email" className="form-label">
                    Request a new verification link
                  </label>
                  <input
                    id="resend-email"
                    type="email"
                    className="form-input"
                    placeholder="Enter your registered email"
                    value={resendEmail}
                    onChange={(e) => setResendEmail(e.target.value)}
                    required
                  />
                </div>
                <button
                  type="submit"
                  className="btn btn-primary btn-full"
                  disabled={resending}
                  id="resend-submit-btn"
                >
                  {resending ? 'Sending...' : 'Resend Verification Email'}
                </button>
              </form>

              <div className="auth-footer">
                <p>
                  Back to <Link to="/login" className="auth-link">Sign in</Link>
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
