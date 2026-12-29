import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import { problemService } from '../api/problemService';
import { submissionService } from '../api/submissionService';
import { useAuth } from '../context/AuthContext';

const languageOptions = [
  { value: 'java', label: 'Java', monacoLang: 'java' },
  { value: 'python', label: 'Python', monacoLang: 'python' },
  { value: 'cpp', label: 'C++', monacoLang: 'cpp' },
];

const starterTemplates = {
  java: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        // Read input and print output
    }
}`,
  python: `import sys

def main():
    # Read input and print output
    pass

if __name__ == "__main__":
    main()`,
  cpp: `#include <iostream>
using namespace std;

int main() {
    // Read input and print output
    return 0;
}`,
};

const difficultyConfig = {
  EASY: { label: 'Easy', className: 'badge-easy' },
  MEDIUM: { label: 'Medium', className: 'badge-medium' },
  HARD: { label: 'Hard', className: 'badge-hard' },
};

const verdictConfig = {
  PASSED: { label: 'Accepted', className: 'verdict-passed', icon: '✅' },
  FAILED: { label: 'Wrong Answer', className: 'verdict-failed', icon: '❌' },
  TLE: { label: 'Time Limit Exceeded', className: 'verdict-failed', icon: '⏱️' },
  MLE: { label: 'Memory Limit Exceeded', className: 'verdict-failed', icon: '💾' },
  CE: { label: 'Compilation Error', className: 'verdict-failed', icon: '🔴' },
  PENDING: { label: 'Pending...', className: 'verdict-pending', icon: '⏳' },
  RUNNING: { label: 'Running...', className: 'verdict-pending', icon: '⚙️' },
};

export default function ProblemDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();

  const [problem, setProblem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [language, setLanguage] = useState('java');
  const [code, setCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const isMountedRef = useRef(true);
  const pollRunIdRef = useRef(0);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      pollRunIdRef.current += 1;
    };
  }, []);

  useEffect(() => {
    pollRunIdRef.current += 1;
    fetchProblem();
  }, [id]);

  const fetchProblem = async () => {
    try {
      setLoading(true);
      setResult(null);
      const data = await problemService.getProblemById(id);
      setProblem(data);
      setCode(starterTemplates[language] || '');
    } catch (err) {
      setError('Failed to load problem. It may not exist.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleLanguageChange = (newLang) => {
    setLanguage(newLang);
    setCode(starterTemplates[newLang] || '');
  };

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  const isInProgressVerdict = (verdict) => verdict === 'PENDING' || verdict === 'RUNNING';

  const handleSubmit = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    const runId = ++pollRunIdRef.current;
    setSubmitting(true);
    setResult(null);

    try {
      // userId=1 is a placeholder — in production, decode from JWT
      const initial = await submissionService.submitCode(id, 1, code, language);
      if (!isMountedRef.current || pollRunIdRef.current !== runId) return;
      setResult(initial);

      let current = initial;
      const maxAttempts = 60; // ~48 seconds max
      let attempts = 0;

      while (
        isInProgressVerdict(current?.verdict) &&
        attempts < maxAttempts &&
        isMountedRef.current &&
        pollRunIdRef.current === runId
      ) {
        await sleep(800);
        if (!isMountedRef.current || pollRunIdRef.current !== runId) return;
        current = await submissionService.getSubmissionById(initial.id);
        if (!isMountedRef.current || pollRunIdRef.current !== runId) return;
        setResult(current);
        attempts++;
      }

      if (
        isInProgressVerdict(current?.verdict) &&
        isMountedRef.current &&
        pollRunIdRef.current === runId
      ) {
        setResult({
          ...current,
          verdict: 'FAILED',
          errorMessage: 'Judging timed out while waiting for a result. Please check again shortly.',
        });
      }
    } catch (err) {
      if (!isMountedRef.current || pollRunIdRef.current !== runId) return;
      setResult({
        verdict: 'CE',
        error: err.response?.data?.message || err.response?.data || 'Submission failed',
      });
      console.error(err);
    } finally {
      if (isMountedRef.current && pollRunIdRef.current === runId) {
        setSubmitting(false);
      }
    }
  };

  if (loading) {
    return (
      <div className="page-center">
        <div className="loading-container">
          <div className="loading-spinner-lg"></div>
          <p className="loading-text">Loading problem...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-center">
        <div className="error-state">
          <div className="error-icon">😵</div>
          <h2>Oops!</h2>
          <p>{error}</p>
          <button onClick={() => navigate('/problems')} className="btn btn-primary">
            Back to Problems
          </button>
        </div>
      </div>
    );
  }

  const config = difficultyConfig[problem?.difficulty] || { label: problem?.difficulty, className: '' };
  const langOption = languageOptions.find(l => l.value === language);

  return (
    <div className="workspace-container">
      {/* Left panel — Problem description */}
      <div className="problem-panel">
        <div className="problem-panel-header">
          <button onClick={() => navigate('/problems')} className="back-btn" id="back-to-problems">
            ← Back
          </button>
          <span className={`badge ${config.className}`}>{config.label}</span>
        </div>

        <h1 className="problem-detail-title" id="problem-title">{problem?.title}</h1>
        
        <div className="problem-meta">
          {problem?.timeComplexity && (
            <span className="meta-tag">⏱ {problem.timeComplexity}</span>
          )}
          {problem?.spaceComplexity && (
            <span className="meta-tag">💾 {problem.spaceComplexity}</span>
          )}
        </div>

        <div className="problem-detail-description">
          {problem?.description?.split('\n').map((line, i) => (
            <p key={i}>{line || '\u00A0'}</p>
          ))}
        </div>

        {problem?.testCases && problem.testCases.length > 0 && (
          <div className="test-cases-section">
            <h3 className="section-title">Sample Test Cases</h3>
            {problem.testCases.map((tc, index) => (
              <div key={index} className="test-case-card">
                <div className="test-case-block">
                  <span className="test-case-label">Input:</span>
                  <pre className="test-case-pre">{tc.input}</pre>
                </div>
                <div className="test-case-block">
                  <span className="test-case-label">Expected Output:</span>
                  <pre className="test-case-pre">{tc.output}</pre>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Right panel — Code editor */}
      <div className="editor-panel">
        <div className="toolbar">
          <div className="toolbar-left">
            <select
              value={language}
              onChange={(e) => handleLanguageChange(e.target.value)}
              className="language-select"
              id="language-selector"
            >
              {languageOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div className="toolbar-right">
            <button
              onClick={handleSubmit}
              disabled={submitting}
              className="btn btn-submit"
              id="submit-code-btn"
            >
              {submitting ? (
                <span className="btn-loading">
                  <span className="spinner"></span>
                  Judging...
                </span>
              ) : (
                <>🚀 Submit</>
              )}
            </button>
          </div>
        </div>

        <div className="editor-container">
          <Editor
            height="100%"
            language={langOption?.monacoLang || 'java'}
            theme="vs-dark"
            value={code}
            onChange={(value) => setCode(value || '')}
            options={{
              fontSize: 14,
              minimap: { enabled: false },
              scrollBeyondLastLine: false,
              padding: { top: 16 },
              wordWrap: 'on',
              automaticLayout: true,
            }}
          />
        </div>

        {/* Output console */}
        <div className="output-console">
          <h4 className="console-title">Output</h4>
          {result ? (
            <div className="result-container">
              <div className={`verdict-badge ${verdictConfig[result.verdict]?.className || ''}`}>
                <span className="verdict-icon">{verdictConfig[result.verdict]?.icon || '❓'}</span>
                <span className="verdict-label">{verdictConfig[result.verdict]?.label || result.verdict}</span>
                {result.failedTestCaseIndex != null && result.verdict !== 'PASSED' && (
                  <span className="failed-tc-badge">Test Case #{result.failedTestCaseIndex}</span>
                )}
              </div>
              <div className="results-grid">
                {result.executionTimeMs != null && (
                  <div className="stat-card">
                    <span className="stat-label">Runtime</span>
                    <span className="stat-value">{result.executionTimeMs} ms</span>
                  </div>
                )}
                {result.memoryUsedMb != null && (
                  <div className="stat-card">
                    <span className="stat-label">Memory</span>
                    <span className="stat-value">{result.memoryUsedMb} MB</span>
                  </div>
                )}
              </div>

              {/* Wrong Answer: show expected vs actual output */}
              {result.verdict === 'FAILED' && result.expectedOutput && (
                <div className="output-comparison">
                  <div className="output-block expected">
                    <span className="output-block-label">Expected Output</span>
                    <pre className="output-block-pre">{result.expectedOutput}</pre>
                  </div>
                  <div className="output-block actual">
                    <span className="output-block-label">Your Output</span>
                    <pre className="output-block-pre">{result.actualOutput || '(no output)'}</pre>
                  </div>
                </div>
              )}

              {/* Compilation Error: show error message */}
              {result.verdict === 'CE' && result.errorMessage && (
                <div className="error-output-section">
                  <span className="output-block-label">Compiler Error</span>
                  <pre className="error-output">{result.errorMessage}</pre>
                </div>
              )}

              {/* Generic error message (from catch block or execution errors) */}
              {result.errorMessage && result.verdict !== 'CE' && (
                <div className="error-output-section">
                  <span className="output-block-label">Error Details</span>
                  <pre className="error-output">{result.errorMessage}</pre>
                </div>
              )}

              {/* Fallback for client-side errors */}
              {result.error && (
                <pre className="error-output">{result.error}</pre>
              )}
            </div>
          ) : (
            <p className="console-placeholder">Submit your code to see results here</p>
          )}
        </div>
      </div>
    </div>
  );
}
