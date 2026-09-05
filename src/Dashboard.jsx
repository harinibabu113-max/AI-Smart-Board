import SavedNotes from './SavedNotes';
import './Dashboard.css';

/**
 * Dashboard — main management area.
 *
 * Props:
 *  - savedNotes   : Array<{ id, text, savedAt }>
 *  - onNewBoard   : () => void
 *  - onDeleteNote : (id) => void
 *  - onClearNotes : () => void
 *  - onRequestAI  : () => void
 */
export default function Dashboard({
  savedNotes = [],
  onNewBoard,
  onDeleteNote,
  onClearNotes,
  onRequestAI,
}) {
  const hasNotes = savedNotes.length > 0;

  return (
    <div className="dashboard">
      {/* ── Sidebar ── */}
      <nav className="dash-sidebar" aria-label="Dashboard navigation">
        <div className="dash-sidebar__brand">
          <svg className="dash-sidebar__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
            <rect x="2" y="4" width="20" height="14" rx="1" />
            <path d="M8 18v2M16 18v2M6 20h12" />
            <path d="M6 8h12M6 12h8" strokeOpacity="0.5" />
          </svg>
          <span className="dash-sidebar__name">AI Smart Board</span>
        </div>

        <ul className="dash-nav" role="list">
          <li>
            <button
              className="dash-nav__item dash-nav__item--active"
              aria-current="page"
              id="nav-overview"
            >
              <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z" />
              </svg>
              Overview
            </button>
          </li>
          <li>
            <button
              className="dash-nav__item"
              id="nav-new-board"
              onClick={onNewBoard}
            >
              <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
              </svg>
              New Board
            </button>
          </li>
          <li>
            <button className="dash-nav__item" id="nav-saved-notes">
              <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 14c1.669 0 3.218.51 4.5 1.385A7.962 7.962 0 0114.5 14c1.255 0 2.443.29 3.5.804v-10A7.968 7.968 0 0014.5 4c-1.255 0-2.443.29-3.5.804V12a1 1 0 11-2 0V4.804z" />
              </svg>
              Saved Notes
              {hasNotes && (
                <span className="dash-nav__badge">{savedNotes.length}</span>
              )}
            </button>
          </li>
          <li>
            <button className="dash-nav__item" id="nav-files">
              <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M2 6a2 2 0 012-2h4l2 2h4a2 2 0 012 2v1H8a3 3 0 00-3 3v1.5a1.5 1.5 0 01-3 0V6z" clipRule="evenodd" />
                <path d="M6 12a2 2 0 012-2h8a2 2 0 012 2v2a2 2 0 01-2 2H2h2a2 2 0 01-2-2v-2z" />
              </svg>
              Sessions
            </button>
          </li>
          <li>
            <button
              className="dash-nav__item"
              id="nav-ai-tools"
              onClick={onRequestAI}
            >
              <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path d="M11 3a1 1 0 10-2 0v1a1 1 0 102 0V3zM15.657 5.757a1 1 0 00-1.414-1.414l-.707.707a1 1 0 001.414 1.414l.707-.707zM18 10a1 1 0 01-1 1h-1a1 1 0 110-2h1a1 1 0 011 1zM5.05 6.464A1 1 0 106.464 5.05l-.707-.707a1 1 0 00-1.414 1.414l.707.707zM5 10a1 1 0 01-1 1H3a1 1 0 110-2h1a1 1 0 011 1zM8 16v-1h4v1a2 2 0 11-4 0zM12 14c.015-.298.231-.487.434-.674C13.479 12.44 14 11.292 14 10a4 4 0 10-8 0c0 1.292.521 2.44 1.566 3.326.203.187.419.376.434.674h4z" />
              </svg>
              AI Tools
            </button>
          </li>
        </ul>

        <div className="dash-sidebar__bottom">
          <button className="dash-nav__item" id="nav-settings" disabled>
            <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path fillRule="evenodd" d="M11.49 3.17c-.38-1.56-2.6-1.56-2.98 0a1.532 1.532 0 01-2.286.948c-1.372-.836-2.942.734-2.106 2.106.54.886.061 2.042-.947 2.287-1.561.379-1.561 2.6 0 2.978a1.532 1.532 0 01.947 2.287c-.836 1.372.734 2.942 2.106 2.106a1.532 1.532 0 012.287.947c.379 1.561 2.6 1.561 2.978 0a1.533 1.533 0 012.287-.947c1.372.836 2.942-.734 2.106-2.106a1.533 1.533 0 01.947-2.287c1.561-.379 1.561-2.6 0-2.978a1.532 1.532 0 01-.947-2.287c.836-1.372-.734-2.942-2.106-2.106a1.532 1.532 0 01-2.287-.947zM10 13a3 3 0 100-6 3 3 0 000 6z" clipRule="evenodd" />
            </svg>
            Settings
          </button>
        </div>
      </nav>

      {/* ── Main Content ── */}
      <main className="dash-main" id="main-content">
        {/* Welcome */}
        <div className="dash-welcome">
          <h1 className="dash-welcome__heading">Dashboard</h1>
          <p className="dash-welcome__sub">Manage your boards, notes, and learning sessions.</p>
        </div>

        {/* Quick Actions */}
        <section className="dash-section" aria-labelledby="quick-actions-heading">
          <h2 className="dash-section__title" id="quick-actions-heading">Quick Actions</h2>
          <div className="dash-actions-grid">

            <button
              className="action-card action-card--primary"
              onClick={onNewBoard}
              id="dash-new-board-btn"
              aria-label="Start a new Smart Board session"
            >
              <div className="action-card__icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <rect x="2" y="4" width="20" height="14" rx="1" />
                  <path d="M12 8v8M8 12h8" />
                </svg>
              </div>
              <div className="action-card__body">
                <div className="action-card__label">New Smart Board</div>
                <div className="action-card__hint">Start a fresh session</div>
              </div>
              <svg className="action-card__arrow" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
              </svg>
            </button>

            <button
              className="action-card"
              id="dash-ai-summarise-btn"
              onClick={onRequestAI}
              aria-label="Open AI Quiz Generator"
            >
              <div className="action-card__icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2" />
                  <rect x="9" y="3" width="6" height="4" rx="1" />
                  <path d="M9 12h6M9 16h4" />
                </svg>
              </div>
              <div className="action-card__body">
                <div className="action-card__label">AI Quiz Generator</div>
                <div className="action-card__hint">Build student quizzes from notes</div>
              </div>
              <span className="action-card__tag action-card__tag--ready">Ready</span>
            </button>

            <button
              className="action-card"
              id="dash-sessions-btn"
              onClick={onNewBoard}
              aria-label="View board sessions"
            >
              <div className="action-card__icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3 3" />
                </svg>
              </div>
              <div className="action-card__body">
                <div className="action-card__label">Recent Sessions</div>
                <div className="action-card__hint">Browse active & past boards</div>
              </div>
              <span className="action-card__tag action-card__tag--ready">Active</span>
            </button>

          </div>
        </section>

        {/* Saved Notes */}
        <section className="dash-section" aria-labelledby="notes-section-heading">
          <h2 className="dash-section__title" id="notes-section-heading">
            Saved Notes
            {hasNotes && (
              <span className="dash-section__count">{savedNotes.length}</span>
            )}
          </h2>
          <SavedNotes
            notes={savedNotes}
            onDelete={onDeleteNote}
            onClearAll={onClearNotes}
          />
        </section>
      </main>
    </div>
  );
}
