import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { problemService } from '../api/problemService';

const difficultyConfig = {
  EASY: { label: 'Easy', className: 'badge-easy' },
  MEDIUM: { label: 'Medium', className: 'badge-medium' },
  HARD: { label: 'Hard', className: 'badge-hard' },
};

export default function ProblemsPage() {
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('ALL');

  useEffect(() => {
    fetchProblems();
  }, []);

  const fetchProblems = async () => {
    try {
      const data = await problemService.getProblems();
      setProblems(data);
    } catch (err) {
      setError('Failed to load problems. Make sure the backend is running.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredProblems = filter === 'ALL'
    ? problems
    : problems.filter(p => p.difficulty === filter);

  if (loading) {
    return (
      <div className="page-center">
        <div className="loading-container">
          <div className="loading-spinner-lg"></div>
          <p className="loading-text">Loading problems...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="problems-page">
      <div className="problems-header">
        <div className="problems-header-top">
          <div className="problems-header-content">
            <h1 className="page-title">
              <span className="title-icon">📋</span>
              Problem Set
            </h1>
            <p className="page-subtitle">
              Choose a challenge and sharpen your skills
            </p>
          </div>
          <Link to="/problems/new" className="btn btn-primary" id="problems-create-btn">
            + Submit Question
          </Link>
        </div>

        <div className="filter-bar" id="difficulty-filter">
          {['ALL', 'EASY', 'MEDIUM', 'HARD'].map((level) => (
            <button
              key={level}
              className={`filter-btn ${filter === level ? 'filter-active' : ''} ${level !== 'ALL' ? `filter-${level.toLowerCase()}` : ''}`}
              onClick={() => setFilter(level)}
              id={`filter-${level.toLowerCase()}`}
            >
              {level === 'ALL' ? 'All' : difficultyConfig[level]?.label || level}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="alert alert-error" id="problems-error">
          <span className="alert-icon">⚠️</span>
          {error}
        </div>
      )}

      {filteredProblems.length === 0 && !error ? (
        <div className="empty-state">
          <div className="empty-icon">🔍</div>
          <h3>No problems found</h3>
          <p>
            {filter !== 'ALL'
              ? `No ${filter.toLowerCase()} problems available. Try a different filter.`
              : 'No problems available yet. Check back later!'}
          </p>
        </div>
      ) : (
        <div className="problems-list">
          {filteredProblems.map((problem, index) => {
            const config = difficultyConfig[problem.difficulty] || { label: problem.difficulty, className: '' };
            return (
              <Link
                to={`/problems/${problem.id}`}
                key={problem.id}
                className="problem-card"
                id={`problem-card-${problem.id}`}
                style={{ animationDelay: `${index * 0.05}s` }}
              >
                <div className="problem-card-left">
                  <span className="problem-number">#{problem.id}</span>
                  <div className="problem-info">
                    <h3 className="problem-title">{problem.title}</h3>
                    <p className="problem-description-preview">
                      {problem.description?.substring(0, 120)}
                      {problem.description?.length > 120 ? '...' : ''}
                    </p>
                  </div>
                </div>
                <div className="problem-card-right">
                  <span className={`badge ${config.className}`}>
                    {config.label}
                  </span>
                  <span className="problem-arrow">→</span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
