import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand" id="navbar-logo">
          <span className="brand-icon">⚔️</span>
          <span className="brand-text">Code<span className="brand-accent">Arena</span></span>
        </Link>

        <div className="navbar-links">
          <Link to="/problems" className="nav-link" id="nav-problems">
            Problems
          </Link>
          <Link to="/problems/new" className="nav-link" id="nav-submit-question">
            + Submit Question
          </Link>
          
          {isAuthenticated ? (
            <div className="nav-user-section">
              <span className="nav-username">
                <span className="user-avatar">{user?.username?.[0]?.toUpperCase() || '?'}</span>
                {user?.username}
              </span>
              <button onClick={handleLogout} className="btn btn-ghost" id="nav-logout-btn">
                Logout
              </button>
            </div>
          ) : (
            <div className="nav-auth-section">
              <Link to="/login" className="btn btn-ghost" id="nav-login-btn">
                Login
              </Link>
              <Link to="/register" className="btn btn-primary" id="nav-register-btn">
                Sign Up
              </Link>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
