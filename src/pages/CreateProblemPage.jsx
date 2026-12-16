import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { problemService } from '../api/problemService';

const createEmptyTestCase = (hidden = false) => ({
  inputData: '',
  expectedOutput: '',
  hidden,
});

const initialFormState = {
  title: '',
  description: '',
  difficulty: 'EASY',
  timeComplexity: '',
  spaceComplexity: '',
  timeLimitMs: 1000,
  memoryLimitMb: 256,
  boilerplateJava: '',
  boilerplatePython: '',
  boilerplateCpp: '',
  driverJava: '',
  driverPython: '',
  driverCpp: '',
};

const difficultyOptions = [
  { value: 'EASY', label: 'Easy', className: 'filter-easy' },
  { value: 'MEDIUM', label: 'Medium', className: 'filter-medium' },
  { value: 'HARD', label: 'Hard', className: 'filter-hard' },
];

export default function CreateProblemPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState(initialFormState);
  const [testCases, setTestCases] = useState([createEmptyTestCase(false)]);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [createdProblem, setCreatedProblem] = useState(null);

  const handleFieldChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleTestCaseChange = (index, field, value) => {
    setTestCases((prev) =>
      prev.map((tc, i) => (i === index ? { ...tc, [field]: value } : tc))
    );
  };

  const handleAddTestCase = () => {
    setTestCases((prev) => [...prev, createEmptyTestCase(true)]);
  };

  const handleRemoveTestCase = (index) => {
    if (testCases.length <= 1) return;
    setTestCases((prev) => prev.filter((_, i) => i !== index));
  };

  const handleReset = () => {
    setForm(initialFormState);
    setTestCases([createEmptyTestCase(false)]);
    setShowAdvanced(false);
    setError('');
    setCreatedProblem(null);
  };

  const buildPayload = () => {
    const optionalString = (val) => (val && val.trim() ? val.trim() : null);

    return {
      title: form.title.trim(),
      description: form.description.trim(),
      difficulty: form.difficulty,
      timeComplexity: optionalString(form.timeComplexity),
      spaceComplexity: optionalString(form.spaceComplexity),
      timeLimitMs: Number(form.timeLimitMs) || 1000,
      memoryLimitMb: Number(form.memoryLimitMb) || 256,
      boilerplateJava: optionalString(form.boilerplateJava),
      boilerplatePython: optionalString(form.boilerplatePython),
      boilerplateCpp: optionalString(form.boilerplateCpp),
      driverJava: optionalString(form.driverJava),
      driverPython: optionalString(form.driverPython),
      driverCpp: optionalString(form.driverCpp),
      testCases: testCases.map((tc) => ({
        inputData: tc.inputData,
        expectedOutput: tc.expectedOutput,
        hidden: Boolean(tc.hidden),
      })),
    };
  };

  const validateForm = () => {
    if (!form.title.trim()) {
      return 'Problem title is required.';
    }
    if (!form.description.trim()) {
      return 'Problem description is required.';
    }
    if (Number(form.timeLimitMs) <= 0 || Number(form.memoryLimitMb) <= 0) {
      return 'Time limit and memory limit must be positive numbers.';
    }
    if (testCases.length === 0) {
      return 'Add at least one test case.';
    }
    for (let i = 0; i < testCases.length; i += 1) {
      if (!testCases[i].inputData.trim()) {
        return `Test case #${i + 1} input cannot be blank.`;
      }
      if (!testCases[i].expectedOutput.trim()) {
        return `Test case #${i + 1} expected output cannot be blank.`;
      }
    }
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setCreatedProblem(null);

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      const saved = await problemService.createProblem(buildPayload());
      setCreatedProblem(saved);
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        (typeof err.response?.data === 'string' ? err.response.data : '') ||
        'Failed to submit question. Please check the fields and backend connection.';
      setError(msg);
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (createdProblem) {
    return (
      <div className="create-problem-page">
        <div className="create-success-card" id="create-problem-success">
          <div className="success-icon">🎉</div>
          <h1 className="page-title">Question Submitted!</h1>
          <p className="page-subtitle">
            <strong>#{createdProblem.id} — {createdProblem.title}</strong> has been saved to CodeArena.
          </p>
          <div className="create-success-meta">
            <span className={`badge badge-${(createdProblem.difficulty || 'EASY').toLowerCase()}`}>
              {createdProblem.difficulty}
            </span>
            <span className="meta-tag">
              {createdProblem.testCases?.length ?? testCases.length} Test Case(s)
            </span>
          </div>
          <div className="create-success-actions">
            <Link
              to={`/problems/${createdProblem.id}`}
              className="btn btn-submit"
              id="view-created-problem-btn"
            >
              Open Problem →
            </Link>
            <button
              type="button"
              onClick={handleReset}
              className="btn btn-primary"
              id="create-another-problem-btn"
            >
              + Submit Another Question
            </button>
            <Link to="/problems" className="btn btn-ghost" id="back-to-problem-set-btn">
              Back to Problem Set
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="create-problem-page">
      <div className="create-problem-header">
        <button
          type="button"
          onClick={() => navigate('/problems')}
          className="back-btn"
          id="create-back-btn"
        >
          ← Back to Problems
        </button>
        <div className="create-header-text">
          <h1 className="page-title">
            <span className="title-icon">📝</span>
            Submit New Question
          </h1>
          <p className="page-subtitle">
            Create a coding problem with test cases directly from the frontend
          </p>
        </div>
      </div>

      {error && (
        <div className="alert alert-error" id="create-problem-error">
          <span className="alert-icon">⚠️</span>
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="create-problem-form">
        {/* Basic Information */}
        <section className="form-section-card">
          <div className="form-section-header">
            <h2 className="form-section-title">Problem Details</h2>
            <span className="form-section-hint">Required fields for the problem statement</span>
          </div>

          <div className="form-group">
            <label htmlFor="problem-title-input" className="form-label">
              Title <span className="required-star">*</span>
            </label>
            <input
              id="problem-title-input"
              type="text"
              className="form-input"
              placeholder="e.g. Two Sum"
              value={form.title}
              onChange={(e) => handleFieldChange('title', e.target.value)}
              required
              autoFocus
            />
          </div>

          <div className="form-group">
            <span className="form-label">
              Difficulty <span className="required-star">*</span>
            </span>
            <div className="difficulty-selector" id="problem-difficulty-selector">
              {difficultyOptions.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  id={`difficulty-opt-${opt.value.toLowerCase()}`}
                  className={`filter-btn ${opt.className} ${
                    form.difficulty === opt.value ? 'filter-active' : ''
                  }`}
                  onClick={() => handleFieldChange('difficulty', opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="problem-description-input" className="form-label">
              Description <span className="required-star">*</span>
            </label>
            <textarea
              id="problem-description-input"
              className="form-input form-textarea"
              rows={7}
              placeholder="Describe the problem statement, input/output format, and constraints..."
              value={form.description}
              onChange={(e) => handleFieldChange('description', e.target.value)}
              required
            />
          </div>
        </section>

        {/* Complexity & Execution Limits */}
        <section className="form-section-card">
          <div className="form-section-header">
            <h2 className="form-section-title">Complexity & Limits</h2>
            <span className="form-section-hint">Optional metadata and judge constraints</span>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="problem-time-complexity" className="form-label">
                Expected Time Complexity
              </label>
              <input
                id="problem-time-complexity"
                type="text"
                className="form-input"
                placeholder="e.g. O(n)"
                value={form.timeComplexity}
                onChange={(e) => handleFieldChange('timeComplexity', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="problem-space-complexity" className="form-label">
                Expected Space Complexity
              </label>
              <input
                id="problem-space-complexity"
                type="text"
                className="form-input"
                placeholder="e.g. O(1)"
                value={form.spaceComplexity}
                onChange={(e) => handleFieldChange('spaceComplexity', e.target.value)}
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="problem-time-limit" className="form-label">
                Time Limit (ms)
              </label>
              <input
                id="problem-time-limit"
                type="number"
                min={100}
                step={100}
                className="form-input"
                value={form.timeLimitMs}
                onChange={(e) => handleFieldChange('timeLimitMs', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label htmlFor="problem-memory-limit" className="form-label">
                Memory Limit (MB)
              </label>
              <input
                id="problem-memory-limit"
                type="number"
                min={16}
                step={16}
                className="form-input"
                value={form.memoryLimitMb}
                onChange={(e) => handleFieldChange('memoryLimitMb', e.target.value)}
              />
            </div>
          </div>
        </section>

        {/* Test Cases */}
        <section className="form-section-card">
          <div className="form-section-header form-section-header-row">
            <div>
              <h2 className="form-section-title">Test Cases</h2>
              <span className="form-section-hint">
                Visible test cases appear on the problem page; hidden test cases are used only during judging.
              </span>
            </div>
            <button
              type="button"
              onClick={handleAddTestCase}
              className="btn btn-ghost"
              id="add-test-case-btn"
            >
              + Add Test Case
            </button>
          </div>

          <div className="tc-editor-list">
            {testCases.map((tc, index) => (
              <div key={index} className="tc-editor-card" id={`test-case-editor-${index}`}>
                <div className="tc-editor-header">
                  <div className="tc-editor-title-row">
                    <span className="tc-index-badge">Test Case #{index + 1}</span>
                    <span className={`tc-visibility-pill ${tc.hidden ? 'is-hidden' : 'is-visible'}`}>
                      {tc.hidden ? '🔒 Hidden' : '👁️ Sample (Visible)'}
                    </span>
                  </div>
                  <div className="tc-editor-controls">
                    <label className="tc-checkbox-label">
                      <input
                        type="checkbox"
                        checked={tc.hidden}
                        onChange={(e) => handleTestCaseChange(index, 'hidden', e.target.checked)}
                        id={`tc-hidden-${index}`}
                      />
                      <span>Hidden</span>
                    </label>
                    {testCases.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveTestCase(index)}
                        className="btn-remove-tc"
                        id={`tc-remove-${index}`}
                      >
                        Remove
                      </button>
                    )}
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor={`tc-input-${index}`} className="form-label">
                      Input (stdin) <span className="required-star">*</span>
                    </label>
                    <textarea
                      id={`tc-input-${index}`}
                      className="form-input form-textarea form-textarea-mono"
                      rows={3}
                      placeholder={"e.g.\n4\n2 7 11 15\n9"}
                      value={tc.inputData}
                      onChange={(e) => handleTestCaseChange(index, 'inputData', e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor={`tc-output-${index}`} className="form-label">
                      Expected Output (stdout) <span className="required-star">*</span>
                    </label>
                    <textarea
                      id={`tc-output-${index}`}
                      className="form-input form-textarea form-textarea-mono"
                      rows={3}
                      placeholder={"e.g.\n0 1"}
                      value={tc.expectedOutput}
                      onChange={(e) =>
                        handleTestCaseChange(index, 'expectedOutput', e.target.value)
                      }
                      required
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Optional Boilerplate & Driver Code */}
        <section className="form-section-card">
          <button
            type="button"
            className="advanced-toggle-btn"
            id="toggle-advanced-templates-btn"
            onClick={() => setShowAdvanced((prev) => !prev)}
          >
            <div>
              <h2 className="form-section-title">Boilerplate & Driver Code (Optional)</h2>
              <span className="form-section-hint">
                Optional language-specific starter templates and driver wrappers
              </span>
            </div>
            <span className="advanced-chevron">{showAdvanced ? '▲ Hide' : '▼ Show'}</span>
          </button>

          {showAdvanced && (
            <div className="advanced-fields-grid">
              <div className="form-group">
                <label htmlFor="boilerplate-java" className="form-label">Boilerplate — Java</label>
                <textarea
                  id="boilerplate-java"
                  className="form-input form-textarea form-textarea-mono"
                  rows={4}
                  placeholder="Optional Java starter code"
                  value={form.boilerplateJava}
                  onChange={(e) => handleFieldChange('boilerplateJava', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="driver-java" className="form-label">Driver — Java</label>
                <textarea
                  id="driver-java"
                  className="form-input form-textarea form-textarea-mono"
                  rows={4}
                  placeholder="Optional Java driver code"
                  value={form.driverJava}
                  onChange={(e) => handleFieldChange('driverJava', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="boilerplate-python" className="form-label">Boilerplate — Python</label>
                <textarea
                  id="boilerplate-python"
                  className="form-input form-textarea form-textarea-mono"
                  rows={4}
                  placeholder="Optional Python starter code"
                  value={form.boilerplatePython}
                  onChange={(e) => handleFieldChange('boilerplatePython', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="driver-python" className="form-label">Driver — Python</label>
                <textarea
                  id="driver-python"
                  className="form-input form-textarea form-textarea-mono"
                  rows={4}
                  placeholder="Optional Python driver code"
                  value={form.driverPython}
                  onChange={(e) => handleFieldChange('driverPython', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label htmlFor="boilerplate-cpp" className="form-label">Boilerplate — C++</label>
                <textarea
                  id="boilerplate-cpp"
                  className="form-input form-textarea form-textarea-mono"
                  rows={4}
                  placeholder="Optional C++ starter code"
                  value={form.boilerplateCpp}
                  onChange={(e) => handleFieldChange('boilerplateCpp', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="driver-cpp" className="form-label">Driver — C++</label>
                <textarea
                  id="driver-cpp"
                  className="form-input form-textarea form-textarea-mono"
                  rows={4}
                  placeholder="Optional C++ driver code"
                  value={form.driverCpp}
                  onChange={(e) => handleFieldChange('driverCpp', e.target.value)}
                />
              </div>
            </div>
          )}
        </section>

        <div className="create-form-actions">
          <button
            type="button"
            onClick={() => navigate('/problems')}
            className="btn btn-ghost"
            id="cancel-create-problem-btn"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="btn btn-submit"
            id="submit-new-problem-btn"
          >
            {submitting ? (
              <span className="btn-loading">
                <span className="spinner"></span>
                Submitting Question...
              </span>
            ) : (
              '🚀 Submit Question'
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
