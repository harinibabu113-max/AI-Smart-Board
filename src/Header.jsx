import './Header.css';

/**
 * Header — sticky top bar with branding, board status, and theme toggle.
 *
 * Props:
 *  - theme        : 'dark' | 'light'
 *  - onToggleTheme: () => void
 *  - micStatus    : 'idle' | 'active' | 'recording'
 */
export default function Header({ theme, onToggleTheme, micStatus = 'idle' }) {
  const statusLabel =
    micStatus === 'recording' ? 'Recording…' :
    micStatus === 'active'    ? 'Listening' :
                                'Ready';

  return (
    <header className="header" role="banner">
      {/* Brand */}
      <a className="header__brand" href="#board" aria-label="AI Smart Board home">
        <div className="header__logo" aria-hidden="true">🧠</div>
        <div>
          <div className="header__title">AI Smart Board</div>
          <div className="header__subtitle">Digital Classroom</div>
        </div>
      </a>

      {/* Actions */}
      <div className="header__actions">
        {/* Mic Status Badge */}
        <div
          className="header__status-badge"
          role="status"
          aria-live="polite"
          aria-label={`Microphone status: ${statusLabel}`}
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
          {theme === 'dark' ? '☀️' : '🌙'}
        </button>

        {/* Settings placeholder (future) */}
        <button
          id="settings-btn"
          className="icon-btn"
          aria-label="Settings (coming soon)"
          title="Settings"
          disabled
          style={{ opacity: 0.4, cursor: 'not-allowed' }}
        >
          ⚙️
        </button>
      </div>
    </header>
  );
}
