import { useState } from 'react';
import './LandingPage.css';

/**
 * LandingPage — Full redesign with a clean, high-tech digital chalkboard aesthetic.
 * Strictly free of explanatory/marketing paragraphs and prototype correction texts.
 *
 * Props:
 *  - onEnterLogin   : () => void  — opens Login view
 *  - onEnterSignUp  : () => void  — opens Sign Up view
 *  - onSelectRole   : (mode: 'login'|'signup', role: 'teacher'|'student') => void
 */
export default function LandingPage({
  onEnterLogin,
  onEnterSignUp,
  onSelectRole,
}) {
  const [interactiveChalk, setInteractiveChalk] = useState('');

  const sampleChalkNotes = [
    'F = m · a',
    'E = mc²',
    'H₂O + CO₂ ⇄ H₂CO₃',
    '∫ (3x² + 2x) dx = x³ + x² + C',
  ];

  return (
    <div className="landing-view">
      {/* ── Background Elements ── */}
      <div className="landing-bg-glow" aria-hidden="true" />
      <div className="landing-chalk-grid" aria-hidden="true" />

      {/* ── Top Header Navigation ── */}
      <header className="landing-nav">
        <div className="landing-nav__brand">
          <div className="landing-nav__logo" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <rect x="2" y="4" width="20" height="14" rx="2" />
              <path d="M8 18v2M16 18v2M6 20h12" />
              <path d="M6 8h12M6 12h8" strokeOpacity="0.6" />
            </svg>
          </div>
          <span className="landing-nav__title">AI Smart Board</span>
        </div>

        <div className="landing-nav__actions">
          <button
            className="landing-btn landing-btn--ghost"
            onClick={onEnterLogin}
            id="landing-login-btn"
            aria-label="Login to AI Smart Board"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" width="15" height="15" aria-hidden="true">
              <path fillRule="evenodd" d="M3 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 00-1-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z" clipRule="evenodd" />
            </svg>
            Login
          </button>

          <button
            className="landing-btn landing-btn--primary"
            onClick={onEnterSignUp}
            id="landing-signup-btn"
            aria-label="Sign Up for AI Smart Board"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" width="15" height="15" aria-hidden="true">
              <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
            </svg>
            Sign Up
          </button>
        </div>
      </header>

      {/* ── Main Hero Section ── */}
      <main className="landing-content">
        <section className="landing-hero" aria-labelledby="hero-title">
          <div className="landing-badge">
            <span className="landing-badge__dot" aria-hidden="true" />
            <span>Interactive Blackboard</span>
          </div>

          <h1 className="landing-title" id="hero-title">
            AI Smart Board
          </h1>

          <div className="landing-actions">
            <button
              className="landing-btn landing-btn--primary landing-btn--lg"
              onClick={onEnterLogin}
              id="landing-cta-login"
            >
              <svg viewBox="0 0 20 20" fill="currentColor" width="18" height="18" aria-hidden="true">
                <path fillRule="evenodd" d="M3 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 00-1-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z" clipRule="evenodd" />
              </svg>
              Login
            </button>

            <button
              className="landing-btn landing-btn--secondary landing-btn--lg"
              onClick={onEnterSignUp}
              id="landing-cta-signup"
            >
              <svg viewBox="0 0 20 20" fill="currentColor" width="18" height="18" aria-hidden="true">
                <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
              </svg>
              Sign Up
            </button>
          </div>
        </section>

        {/* ── Dedicated Role Portals ── */}
        <section className="landing-portals" aria-label="Role Access Portals">
          {/* Teacher Portal Card */}
          <div className="portal-card portal-card--teacher">
            <div className="portal-card__header">
              <div className="portal-card__icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
                </svg>
              </div>
              <div>
                <span className="portal-card__badge">Educator Portal</span>
                <h2 className="portal-card__title">Teacher Workspace</h2>
              </div>
            </div>

            <div className="portal-card__tags">
              <span className="portal-tag">Interactive Chalkboard</span>
              <span className="portal-tag">Stylus & Drawing</span>
              <span className="portal-tag">Speech Input</span>
              <span className="portal-tag">AI Quiz Generator</span>
            </div>

            <div className="portal-card__footer">
              <button
                className="portal-card__btn"
                onClick={() => onSelectRole('login', 'teacher')}
                id="portal-teacher-login-btn"
              >
                Teacher Login
                <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14" aria-hidden="true">
                  <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </button>
              <button
                className="portal-card__link"
                onClick={() => onSelectRole('signup', 'teacher')}
                id="portal-teacher-signup-btn"
              >
                Sign Up
              </button>
            </div>
          </div>

          {/* Student Portal Card */}
          <div className="portal-card portal-card--student">
            <div className="portal-card__header">
              <div className="portal-card__icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <div>
                <span className="portal-card__badge portal-card__badge--blue">Student Portal</span>
                <h2 className="portal-card__title">Student Hub</h2>
              </div>
            </div>

            <div className="portal-card__tags">
              <span className="portal-tag">Saved Notes</span>
              <span className="portal-tag">Session Archives</span>
              <span className="portal-tag">Interactive Quizzes</span>
              <span className="portal-tag">View-Only Board</span>
            </div>

            <div className="portal-card__footer">
              <button
                className="portal-card__btn portal-card__btn--blue"
                onClick={() => onSelectRole('login', 'student')}
                id="portal-student-login-btn"
              >
                Student Login
                <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14" aria-hidden="true">
                  <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </button>
              <button
                className="portal-card__link"
                onClick={() => onSelectRole('signup', 'student')}
                id="portal-student-signup-btn"
              >
                Sign Up
              </button>
            </div>
          </div>
        </section>

        {/* ── Interactive Blackboard Stage ── */}
        <section className="landing-stage" aria-label="Digital Blackboard Console">
          <div className="stage-board">
            <div className="stage-board__topbar">
              <div className="stage-board__dots" aria-hidden="true">
                <span />
                <span />
                <span />
              </div>
              <span className="stage-board__title">Session Board</span>
              <div className="stage-board__status">
                <span className="stage-board__status-dot" />
                Live
              </div>
            </div>

            <div className="stage-board__canvas">
              <div className="stage-board__chalk-text">
                {interactiveChalk || 'Interactive Digital Chalkboard'}
              </div>

              {/* Quick sample chips */}
              <div className="stage-board__chips">
                {sampleChalkNotes.map((note, idx) => (
                  <button
                    key={idx}
                    className="stage-chip"
                    onClick={() => setInteractiveChalk(note)}
                    aria-label={`Sample equation ${note}`}
                  >
                    {note}
                  </button>
                ))}
              </div>
            </div>

            <div className="stage-board__dock" role="toolbar" aria-label="Board capabilities">
              <div className="stage-tool">
                <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14" aria-hidden="true">
                  <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
                </svg>
                <span>Stylus</span>
              </div>
              <div className="stage-tool">
                <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14" aria-hidden="true">
                  <path fillRule="evenodd" d="M7 4a3 3 0 016 0v4a3 3 0 11-6 0V4zm4 10.93A7.001 7.001 0 0017 8a1 1 0 10-2 0A5 5 0 015 8a1 1 0 00-2 0 7.001 7.001 0 006 6.93V17H6a1 1 0 100 2h8a1 1 0 100-2h-3v-2.07z" clipRule="evenodd" />
                </svg>
                <span>Speech</span>
              </div>
              <div className="stage-tool">
                <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14" aria-hidden="true">
                  <path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 14c1.669 0 3.218.51 4.5 1.385A7.962 7.962 0 0114.5 14c1.255 0 2.443.29 3.5.804v-10A7.968 7.968 0 0014.5 4c-1.255 0-2.443.29-3.5.804V12a1 1 0 11-2 0V4.804z" />
                </svg>
                <span>Notes</span>
              </div>
              <div className="stage-tool">
                <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14" aria-hidden="true">
                  <path fillRule="evenodd" d="M11 3a1 1 0 10-2 0v1a1 1 0 102 0V3zM15.657 5.757a1 1 0 00-1.414-1.414l-.707.707a1 1 0 001.414 1.414l.707-.707zM18 10a1 1 0 01-1 1h-1a1 1 0 110-2h1a1 1 0 011 1zM5.05 6.464A1 1 0 106.464 5.05l-.707-.707a1 1 0 00-1.414 1.414l.707.707zM5 10a1 1 0 01-1 1H3a1 1 0 110-2h1a1 1 0 011 1zM8 16v-1h4v1a2 2 0 11-4 0zM12 14c.015-.298.231-.487.434-.674C13.479 12.44 14 11.292 14 10a4 4 0 10-8 0c0 1.292.521 2.44 1.566 3.326.203.187.419.376.434.674h4z" clipRule="evenodd" />
                </svg>
                <span>AI Tools</span>
              </div>
            </div>
          </div>
        </section>

        {/* ── Feature Capabilities Grid ── */}
        <section className="landing-features" aria-label="Key Capabilities">
          <div className="features-grid">
            <div className="feature-item">
              <div className="feature-item__icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <rect x="2" y="4" width="20" height="14" rx="2" />
                  <path d="M6 8h12M6 12h8" />
                </svg>
              </div>
              <h3 className="feature-item__title">Digital Blackboard</h3>
              <p className="feature-item__meta">Precision chalkboard canvas</p>
            </div>

            <div className="feature-item">
              <div className="feature-item__icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M12 2a3 3 0 013 3v6a3 3 0 01-6 0V5a3 3 0 013-3z" />
                  <path d="M19 10a7 7 0 01-14 0M12 19v3M9 22h6" />
                </svg>
              </div>
              <h3 className="feature-item__title">Voice Capture</h3>
              <p className="feature-item__meta">Spoken lecture transcription</p>
            </div>

            <div className="feature-item">
              <div className="feature-item__icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M9.663 17h4.673M12 3v1m0 16v1m-9-9H2m20 0h-1M4.22 4.22l.707.707m13.656 13.656.707.707M4.22 19.778l.707-.707M18.583 5.634l-.707.707" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              </div>
              <h3 className="feature-item__title">AI Quiz Studio</h3>
              <p className="feature-item__meta">Automated review generation</p>
            </div>

            <div className="feature-item">
              <div className="feature-item__icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                </svg>
              </div>
              <h3 className="feature-item__title">Notes Archive</h3>
              <p className="feature-item__meta">Structured classroom notes</p>
            </div>
          </div>
        </section>
      </main>

      {/* ── Footer ── */}
      <footer className="landing-footer">
        <div className="landing-footer__inner">
          <span>AI Smart Board</span>
        </div>
      </footer>
    </div>
  );
}
