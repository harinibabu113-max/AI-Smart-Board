import { useState, useCallback } from 'react';
import Blackboard from './Blackboard';
import './BoardPage.css';

/**
 * BoardPage — full-screen Smart Board experience.
 *
 * Props:
 *  - boardText      : string
 *  - setBoardText   : (text: string) => void
 *  - micStatus      : 'idle' | 'recording'
 *  - theme          : 'dark' | 'light'
 *  - onToggleMic    : () => void
 *  - onToggleTheme  : () => void
 *  - onClear        : () => void
 *  - onSaveNote     : () => void
 *  - onGoBack       : () => void  — returns to dashboard
 */
export default function BoardPage({
  _pages = [],
  currentPage = 1,
  totalPages = 1,
  boardText = '',
  setBoardText,
  canvasData = '',
  onUpdateCanvas,
  onAddPage,
  onPrevPage,
  onNextPage,
  onExportPdf,
  micStatus = 'idle',
  theme,
  onToggleMic,
  onStartMic,
  onStopMic,
  onToggleTheme,
  onClear,
  onSaveNote,
  onGoBack,
  teacherEmail,
  onLogout,
}) {
  const [editMode, setEditMode] = useState(false);
  const handleToggleEdit = useCallback(() => setEditMode(m => !m), []);

  const handleInput = useCallback((e) => {
    setBoardText(e.target.value);
  }, [setBoardText]);

  return (
    <div className="board-page" data-theme={theme}>
      {/* ── Top Bar ── */}
      <header className="board-topbar" role="banner">
        <div className="board-topbar__left">
          <button
            className="icon-btn"
            id="board-back-btn"
            onClick={onGoBack}
            aria-label="Return to dashboard"
            title="Back to Dashboard"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" width="16" height="16">
              <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
            </svg>
          </button>

          <div className="board-topbar__brand">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" width="18" height="18" aria-hidden="true" style={{ color: 'var(--accent)' }}>
              <rect x="2" y="4" width="20" height="14" rx="1" />
              <path d="M6 8h12M6 12h8" strokeOpacity="0.6" />
            </svg>
            <span className="board-topbar__session">Session Board</span>
          </div>
        </div>

        <div className="board-topbar__right">
          {/* Teacher info + Logout */}
          {teacherEmail && (
            <div className="board-topbar__teacher">
              <span className="board-topbar__teacher-email" title={teacherEmail}>
                <svg viewBox="0 0 20 20" fill="currentColor" width="12" height="12" aria-hidden="true">
                  <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
                </svg>
                {teacherEmail}
              </span>
              <button
                className="icon-btn"
                id="board-logout-btn"
                onClick={onLogout}
                aria-label="Sign out"
                title="Sign out"
              >
                <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14" aria-hidden="true">
                  <path fillRule="evenodd" d="M3 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 00-1-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
          )}

          {/* Theme toggle */}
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

      {/* ── Board + Input + Page Controls ── */}
      <div className="board-page__workspace">
        <Blackboard
          transcribedText={boardText}
          micStatus={micStatus}
          onClear={onClear}
          onSaveNote={onSaveNote}
          onToggleMic={onToggleMic}
          onStartMic={onStartMic}
          onStopMic={onStopMic}
          onExportPdf={onExportPdf}
          canvasData={canvasData}
          onCanvasChange={onUpdateCanvas}
          currentPage={currentPage}
          totalPages={totalPages}
          editMode={editMode}
          onToggleEdit={handleToggleEdit}
        />

        {/* Text input below the board */}
        <div className="board-input-zone">
          <label htmlFor="board-text-input" className="sr-only">Type text to appear on the board</label>
          <svg className="board-input-zone__icon" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" width="15" height="15">
            <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
          </svg>
          <input
            id="board-text-input"
            className="board-input-zone__input"
            type="text"
            value={boardText}
            onChange={handleInput}
            placeholder="Type here to write on the board…"
            aria-label="Type text to write on the board"
            autoComplete="off"
            spellCheck="false"
          />
          {boardText.trim() && (
            <button
              className="btn btn--ghost btn--sm"
              onClick={onSaveNote}
              id="board-input-save-btn"
              aria-label="Save current board content as a note"
            >
              Save Note
            </button>
          )}
        </div>

        {/* ── Page Navigation & Document Controls Bar (Bottom of New Board) ── */}
        <div className="board-page-controls" role="toolbar" aria-label="Page navigation and document actions">
          <div className="board-page-controls__nav">
            <button
              id="board-prev-page-btn"
              className="btn btn--secondary btn--sm board-nav-btn"
              onClick={onPrevPage}
              disabled={currentPage <= 1}
              aria-label="Previous page"
              title="Previous page"
            >
              <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14" aria-hidden="true">
                <path fillRule="evenodd" d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
              <span>Previous</span>
            </button>

            <span
              id="board-page-indicator"
              className="board-page-indicator"
              aria-live="polite"
              aria-label={`Page ${currentPage} of ${totalPages}`}
            >
              Page {currentPage} of {totalPages}
            </span>

            <button
              id="board-next-page-btn"
              className="btn btn--secondary btn--sm board-nav-btn"
              onClick={onNextPage}
              disabled={currentPage >= totalPages}
              aria-label="Next page"
              title="Next page"
            >
              <span>Next</span>
              <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14" aria-hidden="true">
                <path fillRule="evenodd" d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z" clipRule="evenodd" />
              </svg>
            </button>
          </div>

          <div className="board-page-controls__actions">
            {onAddPage && (
              <button
                id="board-add-page-btn"
                className="board-add-page-btn"
                onClick={onAddPage}
                aria-label="Add blank page to board document"
                title="Add blank page to document (+)"
              >
                <span className="board-add-page-btn__plus" aria-hidden="true">+</span>
                <span>New Page</span>
              </button>
            )}

            {onExportPdf && (
              <button
                id="board-export-pdf-btn"
                className="btn btn--ghost btn--sm board-export-pdf-btn"
                onClick={onExportPdf}
                aria-label="Export all board pages to PDF"
                title="Export all pages to PDF"
              >
                <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14" aria-hidden="true">
                  <path fillRule="evenodd" d="M6 2a2 2 0 00-2 2v12a2 2 0 002 2h8a2 2 0 002-2V7.414A2 2 0 0015.414 6L12 2.586A2 2 0 0010.586 2H6zm5 6a1 1 0 10-2 0v3.586l-1.293-1.293a1 1 0 10-1.414 1.414l3 3a1 1 0 001.414 0l3-3a1 1 0 00-1.414-1.414L11 11.586V8z" clipRule="evenodd" />
                </svg>
                <span>Export to PDF</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* ── Footer ── */}
      <footer className="board-footer" role="contentinfo">
        AI Smart Board
      </footer>
    </div>
  );
}
