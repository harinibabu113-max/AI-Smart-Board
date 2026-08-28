import './Header.css';

/**
 * Header — used only as a legacy component reference.
 * In the redesign, each page manages its own top bar.
 * This component is retained for compatibility but not used in the new routing.
 */
export default function Header({ theme, onToggleTheme, micStatus = 'idle' }) {
  const statusLabel =
    micStatus === 'recording' ? 'Recording' :
    micStatus === 'active'    ? 'Listening' :
                                'Ready';

  return (
    <header className="header" role="banner">
      {/* Brand */}
      <a className="header__brand" href="#board" aria-label="AI Smart Board home">
        <svg className="header__logo-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
          <rect x="2" y="4" width="20" height="14" rx="1" />
          <path d="M8 18v2M16 18v2M6 20h12" />
          <path d="M6 8h12M6 12h8" strokeOpacity="0.5" />
        </svg>
        <div>
          <div className="header__title">AI Smart Board</div>
          <div className="header__subtitle">Digital Classroom</div>
        </div>
      </a>

      {/* Actions */}
      <div className="header__actions">
        {/* Status */}
        <div
          className="header__status"
          role="status"
          aria-live="polite"
          aria-label={`Microphone: ${statusLabel}`}
        >
          <span className={`status-dot status-dot--${micStatus}`} aria-hidden="true" />
          {statusLabel}
        </div>

        {/* Theme Toggle */}
        <button
          id="theme-toggle-btn"
          className={`icon-btn ${theme === 'light' ? 'icon-btn--active' : ''}`}
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} board`}
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} board`}
        >
          {theme === 'dark' ? (
            <svg viewBox="0 0 20 20" fill="currentColor" width="15" height="15" aria-hidden="true">
              <path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clipRule="evenodd" />
            </svg>
          ) : (
            <svg viewBox="0 0 20 20" fill="currentColor" width="15" height="15" aria-hidden="true">
              <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
            </svg>
          )}
        </button>
      </div>
    </header>
  );
}
