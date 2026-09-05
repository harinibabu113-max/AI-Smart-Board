import { useState, useCallback } from 'react';
import './TeacherLogin.css';

/**
 * TeacherLogin — dedicated login page for teachers (admin role).
 *
 * Props:
 *  - onLoginSuccess : (email: string) => void  — called after successful login
 *  - onBack         : () => void               — return to landing page
 */
export default function TeacherLogin({ onLoginSuccess, onBack }) {
  const [step,     setStep]     = useState('form');   // 'form' | 'success'
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [errors,   setErrors]   = useState({});
  const [showPass, setShowPass] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  /* ---- Validation ---- */
  const validate = useCallback(() => {
    const errs = {};
    if (!email.trim()) {
      errs.email = 'Email address is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email = 'Please enter a valid email address.';
    }
    if (!password) {
      errs.password = 'Password is required.';
    } else if (password.length < 6) {
      errs.password = 'Password must be at least 6 characters.';
    }
    return errs;
  }, [email, password]);

  /* ---- Submit ---- */
  const handleSubmit = useCallback((e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setErrors({});
    setSubmitting(true);

    /* Simulate a brief auth check (frontend only) */
    setTimeout(() => {
      setSubmitting(false);
      setStep('success');
    }, 900);
  }, [validate]);

  /* ---- Field change helpers ---- */
  const handleEmailChange = (e) => {
    setEmail(e.target.value);
    if (errors.email) setErrors(prev => ({ ...prev, email: '' }));
  };
  const handlePasswordChange = (e) => {
    setPassword(e.target.value);
    if (errors.password) setErrors(prev => ({ ...prev, password: '' }));
  };

  /* ---- Enter Smart Board ---- */
  const handleEnterBoard = () => onLoginSuccess(email.trim());

  /* ============================================================
     STEP: Login Form
  ============================================================ */
  if (step === 'form') {
    return (
      <div className="tl-page">
        {/* Chalk-dust particles (decorative) */}
        <div className="tl-particles" aria-hidden="true">
          {[...Array(12)].map((_, i) => (
            <span key={i} className={`tl-particle tl-particle--${i + 1}`} />
          ))}
        </div>

        {/* Back button */}
        <button
          className="tl-back-btn"
          onClick={onBack}
          aria-label="Return to landing page"
          id="teacher-login-back-btn"
        >
          <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16" aria-hidden="true">
            <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
          </svg>
          Back
        </button>

        {/* Card */}
        <div className="tl-card" role="main">
          {/* Brand */}
          <div className="tl-brand" aria-label="AI Smart Board">
            <div className="tl-brand__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <rect x="2" y="4" width="20" height="14" rx="1" />
                <path d="M8 18v2M16 18v2M6 20h12" />
                <path d="M6 8h12M6 12h8" strokeOpacity="0.55" />
              </svg>
            </div>
            <span className="tl-brand__name">AI Smart Board</span>
          </div>

          {/* Role badge */}
          <div className="tl-role-badge" aria-label="Teacher login portal">
            <svg viewBox="0 0 20 20" fill="currentColor" width="13" height="13" aria-hidden="true">
              <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
            </svg>
            Teacher Portal
          </div>

          <h1 className="tl-heading">Welcome back,<br /><em>Educator.</em></h1>
          <p className="tl-sub">Sign in with your teacher account to access the smart board and class tools.</p>

          {/* Form */}
          <form className="tl-form" onSubmit={handleSubmit} noValidate aria-label="Teacher login form">
            {/* Email */}
            <div className={`tl-field ${errors.email ? 'tl-field--error' : ''}`}>
              <label htmlFor="teacher-email" className="tl-label">
                <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14" aria-hidden="true">
                  <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                  <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                </svg>
                Email address
              </label>
              <input
                id="teacher-email"
                type="email"
                className="tl-input"
                value={email}
                onChange={handleEmailChange}
                placeholder="you@school.edu"
                autoComplete="email"
                aria-describedby={errors.email ? 'email-error' : undefined}
                aria-invalid={!!errors.email}
              />
              {errors.email && (
                <span id="email-error" className="tl-error" role="alert">{errors.email}</span>
              )}
            </div>

            {/* Password */}
            <div className={`tl-field ${errors.password ? 'tl-field--error' : ''}`}>
              <label htmlFor="teacher-password" className="tl-label">
                <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14" aria-hidden="true">
                  <path fillRule="evenodd" d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z" clipRule="evenodd" />
                </svg>
                Password
              </label>
              <div className="tl-input-wrap">
                <input
                  id="teacher-password"
                  type={showPass ? 'text' : 'password'}
                  className="tl-input tl-input--with-toggle"
                  value={password}
                  onChange={handlePasswordChange}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  aria-describedby={errors.password ? 'password-error' : undefined}
                  aria-invalid={!!errors.password}
                />
                <button
                  type="button"
                  className="tl-toggle-pass"
                  onClick={() => setShowPass(s => !s)}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                  id="teacher-toggle-pass-btn"
                >
                  {showPass ? (
                    <svg viewBox="0 0 20 20" fill="currentColor" width="15" height="15" aria-hidden="true">
                      <path fillRule="evenodd" d="M3.707 2.293a1 1 0 00-1.414 1.414l14 14a1 1 0 001.414-1.414l-1.473-1.473A10.014 10.014 0 0019.542 10C18.268 5.943 14.478 3 10 3a9.958 9.958 0 00-4.512 1.074l-1.78-1.781zm4.261 4.26l1.514 1.515a2.003 2.003 0 012.45 2.45l1.514 1.514a4 4 0 00-5.478-5.478z" clipRule="evenodd" />
                      <path d="M12.454 16.697L9.75 13.992a4 4 0 01-3.742-3.741L2.335 6.578A9.98 9.98 0 00.458 10c1.274 4.057 5.065 7 9.542 7 .847 0 1.669-.105 2.454-.303z" />
                    </svg>
                  ) : (
                    <svg viewBox="0 0 20 20" fill="currentColor" width="15" height="15" aria-hidden="true">
                      <path d="M10 12a2 2 0 100-4 2 2 0 000 4z" />
                      <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd" />
                    </svg>
                  )}
                </button>
              </div>
              {errors.password && (
                <span id="password-error" className="tl-error" role="alert">{errors.password}</span>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="tl-submit-btn"
              disabled={submitting}
              id="teacher-login-submit-btn"
              aria-label="Sign in to teacher account"
            >
              {submitting ? (
                <>
                  <span className="tl-spinner" aria-hidden="true" />
                  Signing in…
                </>
              ) : (
                <>
                  Sign In
                  <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16" aria-hidden="true">
                    <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </>
              )}
            </button>
          </form>

          {/* Divider note */}
          <p className="tl-note">
            This portal is for <strong>teachers only</strong>. Students access the board via a separate link.
          </p>
        </div>

        {/* Decorative board lines */}
        <div className="tl-board-lines" aria-hidden="true">
          {[...Array(6)].map((_, i) => <span key={i} className="tl-board-line" />)}
        </div>
      </div>
    );
  }

  /* ============================================================
     STEP: Post-Login Success Screen
  ============================================================ */
  return (
    <div className="tl-page">
      <div className="tl-particles" aria-hidden="true">
        {[...Array(12)].map((_, i) => (
          <span key={i} className={`tl-particle tl-particle--${i + 1}`} />
        ))}
      </div>

      <div className="tl-card tl-card--success" role="main">
        {/* Success checkmark */}
        <div className="tl-success-icon" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>

        {/* Brand */}
        <div className="tl-brand tl-brand--centered">
          <div className="tl-brand__icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <rect x="2" y="4" width="20" height="14" rx="1" />
              <path d="M8 18v2M16 18v2M6 20h12" />
              <path d="M6 8h12M6 12h8" strokeOpacity="0.55" />
            </svg>
          </div>
          <span className="tl-brand__name">AI Smart Board</span>
        </div>

        <h1 className="tl-heading tl-heading--success">You're in,<br /><em>Educator.</em></h1>
        <p className="tl-sub">
          Logged in as <strong className="tl-email-display">{email.trim()}</strong>.<br />
          Your smart board session is ready.
        </p>

        {/* Board stats preview */}
        <div className="tl-stats-row" aria-label="Session overview">
          <div className="tl-stat">
            <span className="tl-stat__value">0</span>
            <span className="tl-stat__label">Notes saved</span>
          </div>
          <div className="tl-stat-divider" />
          <div className="tl-stat">
            <span className="tl-stat__value">Ready</span>
            <span className="tl-stat__label">Board status</span>
          </div>
          <div className="tl-stat-divider" />
          <div className="tl-stat">
            <span className="tl-stat__value">—</span>
            <span className="tl-stat__label">Students online</span>
          </div>
        </div>

        {/* CTA */}
        <button
          className="tl-enter-btn"
          onClick={handleEnterBoard}
          id="teacher-enter-board-btn"
          aria-label="Enter the AI Smart Board"
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" width="20" height="20" aria-hidden="true">
            <rect x="2" y="4" width="20" height="14" rx="1" />
            <path d="M8 18v2M16 18v2M6 20h12" />
            <path d="M7 9h10M7 12h6" strokeOpacity="0.7" />
          </svg>
          Enter Smart Board
          <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16" aria-hidden="true">
            <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
        </button>

        <p className="tl-note">
          You can log out at any time from within the board or dashboard.
        </p>
      </div>

      <div className="tl-board-lines" aria-hidden="true">
        {[...Array(6)].map((_, i) => <span key={i} className="tl-board-line" />)}
      </div>
    </div>
  );
}
