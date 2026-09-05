import './LandingPage.css';

/**
 * LandingPage — entry point of the application.
 * Introduces AI Smart Board and provides role-based login routing.
 *
 * Props:
 *  - onEnterTeacherLogin : () => void  — navigates to the teacher login page
 */
export default function LandingPage({ onEnterTeacherLogin }) {
  return (
    <div className="landing">
      {/* ── Header ── */}
      <header className="landing-header">
        <div className="landing-header__brand">
          <svg className="landing-header__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <rect x="2" y="4" width="20" height="14" rx="1" />
            <path d="M8 18v2M16 18v2M6 20h12" />
            <path d="M6 8h12M6 12h8" strokeOpacity="0.55" />
          </svg>
          <span className="landing-header__name">AI Smart Board</span>
        </div>
        <button className="btn btn--ghost btn--sm" onClick={onEnterTeacherLogin} id="landing-teacher-login-btn">
          Teacher Login
        </button>
      </header>

      {/* ── Hero ── */}
      <main className="landing-main">
        <section className="landing-hero" aria-labelledby="hero-heading">
          <div className="landing-hero__badge">Educational Technology</div>
          <h1 className="landing-hero__heading" id="hero-heading">
            The classroom<br />
            <em>reimagined.</em>
          </h1>
          <p className="landing-hero__sub">
            AI Smart Board brings the blackboard into the digital age — with voice transcription,
            intelligent note-taking, and AI-powered learning tools designed for educators and students.
          </p>
          <div className="landing-hero__actions">
            <button
              className="btn btn--primary btn--lg"
              onClick={onEnterTeacherLogin}
              id="landing-cta-btn"
              aria-label="Go to Teacher Login"
            >
              <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="btn-arrow">
                <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
              </svg>
              Teacher Login
            </button>
          </div>
          <p className="landing-hero__role-note">
            Students access the board via a separate student link.
          </p>
        </section>

        {/* ── Board Preview ── */}
        <section className="landing-board-preview" aria-label="Board preview">
          <div className="board-preview">
            <div className="board-preview__toolbar">
              <span className="board-preview__dot" />
              <span className="board-preview__dot" />
              <span className="board-preview__dot" />
              <span className="board-preview__label">Session Board</span>
            </div>
            <div className="board-preview__surface">
              <p className="board-preview__line board-preview__line--1">Photosynthesis: 6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂</p>
              <p className="board-preview__line board-preview__line--2">Light-dependent reactions occur in the thylakoid...</p>
              <p className="board-preview__line board-preview__line--3">ATP synthase drives phosphorylation</p>
              <span className="board-preview__cursor" aria-hidden="true" />
            </div>
          </div>
        </section>

        {/* ── Features ── */}
        <section className="landing-features" aria-labelledby="features-heading">
          <h2 className="landing-features__heading" id="features-heading">Built for the modern classroom</h2>
          <div className="landing-features__grid">

            <article className="feature-card">
              <div className="feature-card__icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                  <rect x="2" y="4" width="20" height="14" rx="1" />
                  <path d="M6 8h12M6 12h8" />
                </svg>
              </div>
              <h3 className="feature-card__title">Smart Board</h3>
              <p className="feature-card__desc">
                A full-screen digital chalkboard that mirrors the feel of a real classroom board, built for focused teaching.
              </p>
            </article>

            <article className="feature-card">
              <div className="feature-card__icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                  <path d="M12 2a3 3 0 013 3v6a3 3 0 01-6 0V5a3 3 0 013-3z" />
                  <path d="M19 10a7 7 0 01-14 0M12 19v3M9 22h6" />
                </svg>
              </div>
              <h3 className="feature-card__title">Voice Transcription</h3>
              <p className="feature-card__desc">
                Speak naturally and watch your words appear on the board in real time. Coming soon.
              </p>
            </article>

            <article className="feature-card">
              <div className="feature-card__icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7">
                  <path d="M9.663 17h4.673M12 3v1m0 16v1m-9-9H2m20 0h-1M4.22 4.22l.707.707m13.656 13.656.707.707M4.22 19.778l.707-.707M18.583 5.634l-.707.707" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
              </div>
              <h3 className="feature-card__title">AI Summarisation</h3>
              <p className="feature-card__desc">
                Automatically generate concise summaries, key points, and study notes from board sessions. Coming soon.
              </p>
            </article>

          </div>
        </section>
      </main>

      {/* ── Footer ── */}
      <footer className="landing-footer" role="contentinfo">
        <span>AI Smart Board</span>
      </footer>
    </div>
  );
}
