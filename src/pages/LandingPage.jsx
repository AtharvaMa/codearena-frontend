import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { problemService } from '../api/problemService';

const LANGUAGE_SNIPPETS = {
  java: {
    label: 'Java',
    ext: 'Main.java',
    runtime: '14 ms',
    memory: '39.4 MB',
    code: [
      'import java.util.*;',
      '',
      'public class Main {',
      '    public static int[] twoSum(int[] nums, int target) {',
      '        Map<Integer, Integer> seen = new HashMap<>();',
      '        for (int i = 0; i < nums.length; i++) {',
      '            int need = target - nums[i];',
      '            if (seen.containsKey(need)) {',
      '                return new int[]{seen.get(need), i};',
      '            }',
      '            seen.put(nums[i], i);',
      '        }',
      '        return new int[]{};',
      '    }',
      '}',
    ],
  },
  python: {
    label: 'Python',
    ext: 'solution.py',
    runtime: '11 ms',
    memory: '14.2 MB',
    code: [
      'def two_sum(nums: list[int], target: int) -> list[int]:',
      '    seen = {}',
      '    for idx, val in enumerate(nums):',
      '        need = target - val',
      '        if need in seen:',
      '            return [seen[need], idx]',
      '        seen[val] = idx',
      '    return []',
      '',
      'if __name__ == "__main__":',
      '    print(two_sum([2, 7, 11, 15], 9))',
    ],
  },
  cpp: {
    label: 'C++',
    ext: 'main.cpp',
    runtime: '3 ms',
    memory: '10.8 MB',
    code: [
      '#include <iostream>',
      '#include <unordered_map>',
      '#include <vector>',
      'using namespace std;',
      '',
      'vector<int> twoSum(vector<int>& nums, int target) {',
      '    unordered_map<int, int> seen;',
      '    for (int i = 0; i < (int)nums.size(); ++i) {',
      '        int need = target - nums[i];',
      '        if (seen.count(need)) return {seen[need], i};',
      '        seen[nums[i]] = i;',
      '    }',
      '    return {};',
      '}',
    ],
  },
};

const WORKFLOW_STEPS = [
  {
    id: 'pick',
    step: '01',
    title: 'Pick a Challenge',
    summary: 'Browse problems filtered by Easy, Medium, and Hard difficulty.',
    detailTitle: 'Structured Problem Discovery',
    detailText:
      'Filter the Problem Set by skill level, read clear constraints and sample I/O, and jump straight into the workspace without clutter.',
    highlights: ['Difficulty filters (Easy / Medium / Hard)', 'Sample & hidden test case separation', 'Clean problem statements'],
    ctaLabel: 'Browse Problem Set',
    ctaTo: '/problems',
  },
  {
    id: 'code',
    step: '02',
    title: 'Write in Monaco IDE',
    summary: 'Code in Java, Python, or C++ with preloaded starter templates.',
    detailTitle: 'Zero-Setup Coding Workspace',
    detailText:
      'Write solutions inside an integrated Monaco Editor with syntax highlighting, keyboard shortcuts, and language-specific boilerplate ready out of the box.',
    highlights: ['Java, Python, and C++ templates', 'Split-pane problem & editor layout', 'Dark-mode focus environment'],
    ctaLabel: 'Try a Problem',
    ctaTo: '/problems',
  },
  {
    id: 'judge',
    step: '03',
    title: 'Run & Get Instant Verdict',
    summary: 'Execute against automated test cases and verify correctness fast.',
    detailTitle: 'Automated Online Judge',
    detailText:
      'Submit your solution to run against both visible sample cases and hidden evaluation tests with clear pass/fail verdicts and runtime feedback.',
    highlights: ['Automated test case evaluation', 'Detailed error & output diagnostics', 'Author your own challenges too'],
    ctaLabel: 'Submit a Question',
    ctaTo: '/problems/new',
  },
];

const FEATURES = [
  {
    icon: '⚡',
    title: 'Multi-Language Execution',
    description:
      'Switch seamlessly between Java, Python, and C++ with ready-to-run starter templates for every challenge.',
  },
  {
    icon: '🧠',
    title: 'Monaco Editor Workspace',
    description:
      'Solve problems in a VS Code-powered editor with syntax highlighting, smart indentation, and a split-view layout.',
  },
  {
    icon: '🛡️',
    title: 'Visible & Hidden Test Cases',
    description:
      'Validate edge cases with sample inputs first, then submit against hidden test suites for a complete verdict.',
  },
  {
    icon: '✍️',
    title: 'Create Community Problems',
    description:
      'Contribute your own algorithmic challenges with custom difficulty levels, constraints, and test cases.',
  },
];

const FAQS = [
  {
    q: 'Which programming languages does CodeArena support?',
    a: 'CodeArena supports Java, Python, and C++, complete with starter templates and automated judge execution.',
  },
  {
    q: 'Do I need an account to explore problems?',
    a: 'You can browse the problem catalog freely. Creating and verifying an account lets you submit solutions and contribute new problems.',
  },
  {
    q: 'Can I add my own coding challenges?',
    a: 'Yes! Signed-in users can head to Submit Question (/problems/new) to define a title, description, difficulty, and visible or hidden test cases.',
  },
  {
    q: 'How can I report a bug or reach out?',
    a: 'Use the contact form below or email atharvamaddalwar@gmail.com directly—feedback, problem ideas, and bug reports are always welcome.',
  },
];

const CONTACT_EMAIL = 'atharvamaddalwar@gmail.com';

export default function LandingPage() {
  const { isAuthenticated, user } = useAuth();

  // Interactive code preview state
  const [activeLang, setActiveLang] = useState('java');
  const [simStatus, setSimStatus] = useState('idle'); // 'idle' | 'running' | 'passed'

  // Interactive workflow stepper
  const [activeWorkflow, setActiveWorkflow] = useState(0);

  // Interactive FAQ accordion
  const [openFaq, setOpenFaq] = useState(0);

  // Optional live problem summary (gracefully degrades if backend isn't running)
  const [problemStats, setProblemStats] = useState(null);

  // Contact interactions
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [contactForm, setContactForm] = useState({
    name: '',
    subject: 'Feedback on CodeArena',
    message: '',
  });
  const [contactNotice, setContactNotice] = useState('');

  useEffect(() => {
    let isMounted = true;
    problemService
      .getProblems()
      .then((list) => {
        if (!isMounted || !Array.isArray(list)) return;
        const easy = list.filter((p) => p.difficulty === 'EASY').length;
        const medium = list.filter((p) => p.difficulty === 'MEDIUM').length;
        const hard = list.filter((p) => p.difficulty === 'HARD').length;
        setProblemStats({
          total: list.length,
          easy,
          medium,
          hard,
          preview: list.slice(0, 3),
        });
      })
      .catch(() => {
        // Silently ignore when backend is offline on static preview
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleLanguageChange = (lang) => {
    setActiveLang(lang);
    setSimStatus('idle');
  };

  const handleRunSample = () => {
    if (simStatus === 'running') return;
    setSimStatus('running');
    setTimeout(() => {
      setSimStatus('passed');
    }, 550);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopiedEmail(true);
      setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      setContactNotice(`Email: ${CONTACT_EMAIL}`);
    }
  };

  const handleContactSubmit = (e) => {
    e.preventDefault();
    const sender = contactForm.name.trim() || 'CodeArena Visitor';
    const subject = encodeURIComponent(`[CodeArena] ${contactForm.subject.trim() || 'Inquiry'}`);
    const body = encodeURIComponent(
      `Hi Atharva,\n\n${contactForm.message.trim()}\n\n— ${sender}`
    );
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
    setContactNotice('Opening your email client to send the message...');
  };

  const snippet = LANGUAGE_SNIPPETS[activeLang];
  const currentStep = WORKFLOW_STEPS[activeWorkflow];

  return (
    <div className="landing-page">
      {/* Subtle ambient background */}
      <div className="landing-bg-grid" aria-hidden="true" />
      <div className="auth-decoration" aria-hidden="true">
        <div className="decoration-orb orb-1" />
        <div className="decoration-orb orb-2" />
      </div>

      {/* ================= HERO SECTION ================= */}
      <section className="landing-hero">
        <div className="landing-container landing-hero-grid">
          <div className="hero-content">
            <div className="hero-pill">
              <span className="hero-pill-dot" />
              <span>Online Judge • Java, Python &amp; C++</span>
            </div>

            <h1 className="hero-title">
              Sharpen Your Code.{' '}
              <span className="brand-accent">Conquer the Arena.</span>
            </h1>

            <p className="hero-subtitle">
              Practice algorithmic challenges in a sleek Monaco IDE, run against
              real test suites in seconds, and contribute your own problems to
              the CodeArena community.
            </p>

            <div className="hero-actions">
              {isAuthenticated ? (
                <>
                  <Link to="/problems" className="btn btn-primary hero-btn-lg" id="hero-problems-btn">
                    Enter Problem Set →
                  </Link>
                  <Link to="/problems/new" className="btn btn-ghost hero-btn-lg" id="hero-create-btn">
                    + Submit a Question
                  </Link>
                </>
              ) : (
                <>
                  <Link to="/register" className="btn btn-primary hero-btn-lg" id="hero-register-btn">
                    Start Coding Free →
                  </Link>
                  <Link to="/problems" className="btn btn-ghost hero-btn-lg" id="hero-explore-btn">
                    Explore Problems
                  </Link>
                </>
              )}
            </div>

            <div className="hero-trust-row">
              <div className="trust-item">
                <span className="trust-value">3</span>
                <span className="trust-label">Languages</span>
              </div>
              <div className="trust-divider" />
              <div className="trust-item">
                <span className="trust-value">
                  {problemStats ? problemStats.total : 'Curated'}
                </span>
                <span className="trust-label">
                  {problemStats ? 'Live Problems' : 'DSA Challenges'}
                </span>
              </div>
              <div className="trust-divider" />
              <div className="trust-item">
                <span className="trust-value">Instant</span>
                <span className="trust-label">Judge Verdicts</span>
              </div>
            </div>
          </div>

          {/* Interactive Code Playground Preview */}
          <div className="hero-preview-card" aria-label="Interactive code preview">
            <div className="preview-topbar">
              <div className="preview-dots">
                <span className="dot dot-red" />
                <span className="dot dot-yellow" />
                <span className="dot dot-green" />
              </div>
              <div className="preview-lang-tabs" role="tablist" aria-label="Choose language">
                {Object.entries(LANGUAGE_SNIPPETS).map(([key, item]) => (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={activeLang === key}
                    className={`preview-lang-tab ${activeLang === key ? 'is-active' : ''}`}
                    onClick={() => handleLanguageChange(key)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <span className="preview-filename">{snippet.ext}</span>
            </div>

            <div className="preview-code-body">
              <pre className="preview-pre">
                {snippet.code.map((line, index) => (
                  <div key={index} className="preview-code-line">
                    <span className="preview-line-no">{index + 1}</span>
                    <span className="preview-line-text">{line || ' '}</span>
                  </div>
                ))}
              </pre>
            </div>

            <div className="preview-footer">
              <div className="preview-status">
                {simStatus === 'idle' && (
                  <span className="status-muted">Ready to test • Two Sum</span>
                )}
                {simStatus === 'running' && (
                  <span className="status-running">
                    <span className="spinner preview-spinner" />
                    Executing sample cases...
                  </span>
                )}
                {simStatus === 'passed' && (
                  <span className="status-accepted">
                    ✓ Accepted • {snippet.runtime} • {snippet.memory}
                  </span>
                )}
              </div>

              <button
                type="button"
                className="btn btn-submit preview-run-btn"
                onClick={handleRunSample}
                disabled={simStatus === 'running'}
              >
                {simStatus === 'running' ? 'Running...' : simStatus === 'passed' ? 'Run Again' : '▶ Run Sample'}
              </button>
            </div>

            {simStatus === 'passed' && (
              <div className="preview-cases-drawer">
                <div className="preview-case-chip">
                  <span className="case-pass-dot" />
                  <span>Case 1: nums=[2,7,11,15], target=9 → [0,1]</span>
                </div>
                <div className="preview-case-chip">
                  <span className="case-pass-dot" />
                  <span>Case 2: nums=[3,2,4], target=6 → [1,2]</span>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ================= LIVE DIFFICULTY TRACKS ================= */}
      <section className="landing-section">
        <div className="landing-container">
          <div className="tracks-banner">
            <div className="track-card">
              <span className="badge badge-easy">Easy</span>
              <h3 className="track-title">Foundations</h3>
              <p className="track-desc">
                Arrays, hash maps, strings, and warm-up logic to build speed.
              </p>
              <span className="track-meta">
                {problemStats ? `${problemStats.easy} problems available` : 'Great for daily warm-ups'}
              </span>
            </div>

            <div className="track-card">
              <span className="badge badge-medium">Medium</span>
              <h3 className="track-title">Interview Core</h3>
              <p className="track-desc">
                Trees, sliding windows, binary search, and dynamic programming.
              </p>
              <span className="track-meta">
                {problemStats ? `${problemStats.medium} problems available` : 'Core DSA patterns'}
              </span>
            </div>

            <div className="track-card">
              <span className="badge badge-hard">Hard</span>
              <h3 className="track-title">Arena Mastery</h3>
              <p className="track-desc">
                Advanced graphs, state-space search, and tight time limits.
              </p>
              <span className="track-meta">
                {problemStats ? `${problemStats.hard} problems available` : 'Push your limits'}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ================= FEATURES GRID ================= */}
      <section className="landing-section" id="features">
        <div className="landing-container">
          <div className="section-heading">
            <span className="section-eyebrow">Built for Problem Solvers</span>
            <h2 className="section-title">Everything you need in one arena</h2>
            <p className="section-subtitle">
              Designed for distraction-free coding, fast iteration, and community-driven challenges.
            </p>
          </div>

          <div className="features-grid">
            {FEATURES.map((feature) => (
              <div key={feature.title} className="feature-card">
                <div className="feature-icon">{feature.icon}</div>
                <h3 className="feature-title">{feature.title}</h3>
                <p className="feature-desc">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ================= INTERACTIVE WORKFLOW ================= */}
      <section className="landing-section" id="how-it-works">
        <div className="landing-container">
          <div className="section-heading">
            <span className="section-eyebrow">How CodeArena Works</span>
            <h2 className="section-title">From problem to Accepted in three steps</h2>
          </div>

          <div className="workflow-shell">
            <div className="workflow-tabs" role="tablist" aria-label="CodeArena workflow steps">
              {WORKFLOW_STEPS.map((item, idx) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={activeWorkflow === idx}
                  className={`workflow-tab ${activeWorkflow === idx ? 'is-active' : ''}`}
                  onClick={() => setActiveWorkflow(idx)}
                >
                  <span className="workflow-step-num">{item.step}</span>
                  <div className="workflow-tab-text">
                    <span className="workflow-tab-title">{item.title}</span>
                    <span className="workflow-tab-summary">{item.summary}</span>
                  </div>
                </button>
              ))}
            </div>

            <div className="workflow-detail-panel" role="tabpanel">
              <span className="workflow-badge">Step {currentStep.step}</span>
              <h3 className="workflow-detail-title">{currentStep.detailTitle}</h3>
              <p className="workflow-detail-text">{currentStep.detailText}</p>
              <ul className="workflow-checklist">
                {currentStep.highlights.map((point) => (
                  <li key={point}>
                    <span className="check-icon">✓</span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
              <Link to={currentStep.ctaTo} className="btn btn-primary">
                {currentStep.ctaLabel} →
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ================= FAQ ACCORDION ================= */}
      <section className="landing-section" id="faq">
        <div className="landing-container landing-narrow">
          <div className="section-heading">
            <span className="section-eyebrow">Questions</span>
            <h2 className="section-title">Frequently Asked Questions</h2>
          </div>

          <div className="faq-list">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className={`faq-item ${isOpen ? 'is-open' : ''}`}>
                  <button
                    type="button"
                    className="faq-trigger"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                  >
                    <span>{item.q}</span>
                    <span className="faq-chevron">{isOpen ? '−' : '+'}</span>
                  </button>
                  {isOpen && <p className="faq-answer">{item.a}</p>}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ================= CONTACT SECTION ================= */}
      <section className="landing-section" id="contact">
        <div className="landing-container">
          <div className="contact-shell">
            <div className="contact-info">
              <span className="section-eyebrow">Get in Touch</span>
              <h2 className="contact-title">Have a question, idea, or feedback?</h2>
              <p className="contact-subtitle">
                Whether you want to suggest a new algorithmic problem, report an
                edge-case bug, or collaborate on CodeArena, reach out anytime.
              </p>

              <div className="contact-email-card">
                <div className="contact-email-meta">
                  <span className="contact-email-label">Direct Email</span>
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="contact-email-link"
                  >
                    {CONTACT_EMAIL}
                  </a>
                </div>
                <button
                  type="button"
                  className="btn btn-ghost contact-copy-btn"
                  onClick={handleCopyEmail}
                >
                  {copiedEmail ? '✓ Copied' : 'Copy'}
                </button>
              </div>

              <div className="contact-quick-links">
                <Link to="/problems" className="contact-quick-link">
                  Browse Problems →
                </Link>
                <Link to="/problems/new" className="contact-quick-link">
                  Contribute a Question →
                </Link>
              </div>
            </div>

            <form className="contact-form" onSubmit={handleContactSubmit}>
              <h3 className="contact-form-title">Send a Message</h3>
              <div className="form-group">
                <label className="form-label" htmlFor="contact-name">
                  Your Name
                </label>
                <input
                  id="contact-name"
                  type="text"
                  className="form-input"
                  placeholder="Enter your name"
                  value={contactForm.name}
                  onChange={(e) =>
                    setContactForm((prev) => ({ ...prev, name: e.target.value }))
                  }
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="contact-subject">
                  Topic
                </label>
                <input
                  id="contact-subject"
                  type="text"
                  className="form-input"
                  placeholder="Feedback, problem idea, or bug report"
                  value={contactForm.subject}
                  onChange={(e) =>
                    setContactForm((prev) => ({ ...prev, subject: e.target.value }))
                  }
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="contact-message">
                  Message
                </label>
                <textarea
                  id="contact-message"
                  className="form-input form-textarea"
                  rows={4}
                  required
                  placeholder="Write your message..."
                  value={contactForm.message}
                  onChange={(e) =>
                    setContactForm((prev) => ({ ...prev, message: e.target.value }))
                  }
                />
              </div>

              {contactNotice && (
                <div className="alert alert-info contact-alert">{contactNotice}</div>
              )}

              <button type="submit" className="btn btn-primary btn-full">
                Email {CONTACT_EMAIL}
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* ================= FOOTER ================= */}
      <footer className="landing-footer">
        <div className="landing-container landing-footer-inner">
          <div className="footer-brand">
            <span className="brand-icon">⚔️</span>
            <span className="brand-text">
              Code<span className="brand-accent">Arena</span>
            </span>
            {isAuthenticated && user?.username && (
              <span className="footer-signed-in">• Signed in as {user.username}</span>
            )}
          </div>

          <div className="footer-links">
            <Link to="/problems" className="footer-link">Problems</Link>
            <Link to="/problems/new" className="footer-link">Submit Question</Link>
            <a href="#contact" className="footer-link">Contact</a>
            <a href={`mailto:${CONTACT_EMAIL}`} className="footer-link footer-email">
              {CONTACT_EMAIL}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
