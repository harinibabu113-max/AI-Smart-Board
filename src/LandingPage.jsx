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
              aria-label="Login / Sign Up for AI Smart Board"
            >
              <svg viewBox="0 0 20 20" fill="currentColor" width="18" height="18" aria-hidden="true">
                <path fillRule="evenodd" d="M3 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 00-1-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z" clipRule="evenodd" />
              </svg>
              Login / Sign Up
            </button>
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
