import { useState, useCallback } from 'react';
import Blackboard    from './Blackboard';
import SavedNotes    from './SavedNotes';
import QuizGenerator from './QuizGenerator';
import { exportBoardDocumentToPdf } from './exportPdf';
import './AppShell.css';

/* ---- SVG icon helpers ---- */
const Icon = ({ d, stroke = false, children }) => (
  <svg
    viewBox="0 0 20 20"
    fill={stroke ? 'none' : 'currentColor'}
    stroke={stroke ? 'currentColor' : undefined}
    strokeWidth={stroke ? '1.6' : undefined}
    width="17" height="17"
    aria-hidden="true"
  >
    {children || <path d={d} fillRule="evenodd" clipRule="evenodd" />}
  </svg>
);

/* Sample recorded past sessions for review testing */
const INITIAL_SESSIONS = [
  {
    id: 'sess-1',
    title: 'Biology Period 2: Cellular Respiration & ATP',
    createdAt: Date.now() - 1000 * 60 * 60 * 2,
    text: 'Cellular respiration converts glucose into ATP energy in the mitochondria. Glycolysis produces pyruvate in the cytoplasm. The Krebs cycle extracts electrons, and the electron transport chain produces thirty-two ATP molecules through oxidative phosphorylation.',
    notesCount: 2,
  },
  {
    id: 'sess-2',
    title: 'Physics Period 4: Newton’s Laws of Motion',
    createdAt: Date.now() - 1000 * 60 * 60 * 26,
    text: 'Newton’s first law defines inertia and reference frames. The second law formalizes force as mass times acceleration: F = ma. The third law states every action has an equal and opposite reaction. Friction opposes relative motion between surfaces in contact.',
    notesCount: 1,
  }
];

/**
 * AppShell — persistent layout across the whole app.
 * Left: persistent global sidebar nav.
 * Right: section-switched main content.
 *
 * Sections: 'board' | 'overview' | 'notes' | 'quiz' | 'sessions'
 */
export default function AppShell({
  /* board & pages */
  pages = [],
  _currentPageIndex = 0,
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
  onLoadBoardDocument,
  /* mic */
  micStatus = 'idle',
  _isRecording = false,
  onStartMic,
  onStopMic,
  onToggleMic,
  theme,
  onToggleTheme,
  onClear,
  onSaveNote,
  /* notes */
  savedNotes = [],
  onDeleteNote,
  onClearNotes,
  /* auth */
  teacherEmail,
  currentUser,
  onLogout,
  initialSection = 'board',
}) {
  const [section,  setSection]  = useState(initialSection);
  const [editMode, setEditMode] = useState(false);
  const [sessions, setSessions] = useState(INITIAL_SESSIONS);

  const role = currentUser?.role || (teacherEmail ? 'teacher' : 'teacher');
  const isStudent = role === 'student';
  const displayUser = currentUser?.name || currentUser?.email || teacherEmail || 'User';

  const handleInput      = useCallback((e) => {
    if (isStudent) return;
    setBoardText(e.target.value);
  }, [setBoardText, isStudent]);

  const handleToggleEdit = useCallback(() => {
    if (isStudent) return;
    setEditMode(m => !m);
  }, [isStudent]);

  const hasText  = boardText.trim().length > 0;
  const hasNotes = savedNotes.length > 0;

  /* Start a fresh session (Teacher only) */
  const handleStartNewSession = () => {
    if (isStudent) return;
    if (boardText.trim() || (pages && pages.some(p => p.text.trim()))) {
      const combinedText = pages && pages.length > 1
        ? pages.map((p, i) => `[Page ${i + 1}]\n${p.text}`).filter(Boolean).join('\n\n')
        : boardText;
      const newSession = {
        id: `sess-${Date.now()}`,
        title: `Session: ${(boardText || 'Board Session').slice(0, 32)}…`,
        createdAt: Date.now(),
        text: combinedText,
        pages: pages ? JSON.parse(JSON.stringify(pages)) : [{ text: boardText }],
        notesCount: savedNotes.length,
      };
      setSessions(prev => [newSession, ...prev]);
    }
    if (onLoadBoardDocument) {
      onLoadBoardDocument({ pages: [{ id: 'page-1', text: '', canvasData: '' }] });
    } else {
      setBoardText('');
    }
    setEditMode(false);
    setSection('board');
  };

  /* Load a past session onto the board */
  const handleLoadSession = (sess) => {
    if (onLoadBoardDocument) {
      onLoadBoardDocument(sess);
    } else {
      setBoardText(sess.text);
    }
    setSection('board');
  };

  /* ---- Nav items ---- */
  const navItems = [
    {
      id: 'overview',
      aliasId: 'nav-overview',
      label: 'Overview',
      icon: <Icon><path fillRule="evenodd" clipRule="evenodd" d="M3 4a1 1 0 011-1h12a1 1 0 011 1v2a1 1 0 01-1 1H4a1 1 0 01-1-1V4zM3 10a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H4a1 1 0 01-1-1v-6zM14 9a1 1 0 00-1 1v6a1 1 0 001 1h2a1 1 0 001-1v-6a1 1 0 00-1-1h-2z" /></Icon>,
    },
    {
      id: 'board',
      aliasId: 'nav-new-board',
      label: isStudent ? 'Session Board' : 'New Board',
      icon: <Icon stroke><rect x="2" y="4" width="16" height="11" rx="1" /><path d="M5 15v2M10 15v2M7 17h6" strokeOpacity="0.6" /></Icon>,
    },
    {
      id: 'notes',
      aliasId: 'nav-saved-notes',
      label: 'Saved Notes',
      icon: <Icon><path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 14c1.669 0 3.218.51 4.5 1.385A7.962 7.962 0 0114.5 14c1.255 0 2.443.29 3.5.804v-10A7.968 7.968 0 0014.5 4c-1.255 0-2.443.29-3.5.804V12a1 1 0 11-2 0V4.804z" /></Icon>,
      badge: hasNotes ? savedNotes.length : null,
    },
    {
      id: 'sessions',
      aliasId: 'nav-sessions',
      label: 'Sessions',
      icon: <Icon><path fillRule="evenodd" clipRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" /></Icon>,
    },
    {
      id: 'quiz',
      aliasId: 'nav-ai-tools',
      label: 'AI Tools',
      icon: <Icon><path fillRule="evenodd" clipRule="evenodd" d="M11 3a1 1 0 10-2 0v1a1 1 0 102 0V3zM15.657 5.757a1 1 0 00-1.414-1.414l-.707.707a1 1 0 001.414 1.414l.707-.707zM18 10a1 1 0 01-1 1h-1a1 1 0 110-2h1a1 1 0 011 1zM5.05 6.464A1 1 0 106.464 5.05l-.707-.707a1 1 0 00-1.414 1.414l.707.707zM5 10a1 1 0 01-1 1H3a1 1 0 110-2h1a1 1 0 011 1zM8 16v-1h4v1a2 2 0 11-4 0zM12 14c.015-.298.231-.487.434-.674C13.479 12.44 14 11.292 14 10a4 4 0 10-8 0c0 1.292.521 2.44 1.566 3.326.203.187.419.376.434.674h4z" /></Icon>,
    },
  ];

  return (
    <div className="app-shell" data-theme={theme}>

      {/* ════════════════════════════════════════════════════════
          TOP BAR — account info + role badge + theme toggle
      ════════════════════════════════════════════════════════ */}
      <header className="app-topbar">
        <div className="app-topbar__teacher" title={displayUser}>
          {isStudent ? (
            <svg viewBox="0 0 20 20" fill="currentColor" width="13" height="13" aria-hidden="true">
              <path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 14c1.669 0 3.218.51 4.5 1.385A7.962 7.962 0 0114.5 14c1.255 0 2.443.29 3.5.804v-10A7.968 7.968 0 0014.5 4c-1.255 0-2.443.29-3.5.804V12a1 1 0 11-2 0V4.804z" />
            </svg>
          ) : (
            <svg viewBox="0 0 20 20" fill="currentColor" width="13" height="13" aria-hidden="true">
              <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
            </svg>
          )}
          <span className="app-topbar__teacher-email">{displayUser}</span>
          <span
            style={{
              fontSize: '0.68rem',
              fontWeight: '700',
              padding: '0.1rem 0.45rem',
              borderRadius: '9999px',
              background: isStudent ? 'rgba(56, 189, 248, 0.2)' : 'rgba(90, 158, 111, 0.2)',
              color: isStudent ? '#38bdf8' : '#6dbf85',
              border: `1px solid ${isStudent ? 'rgba(56, 189, 248, 0.4)' : 'rgba(90, 158, 111, 0.4)'}`,
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
              marginLeft: '0.4rem',
            }}
          >
            {isStudent ? 'Student' : 'Teacher'}
          </span>
        </div>

        <button
          id="app-theme-btn"
          className={`app-topbar__theme${theme === 'light' ? ' app-topbar__theme--active' : ''}`}
          onClick={onToggleTheme}
          aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          title="Toggle theme"
        >
          {theme === 'dark' ? (
            <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16" aria-hidden="true">
              <path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clipRule="evenodd" />
            </svg>
          ) : (
            <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16" aria-hidden="true">
              <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
            </svg>
          )}
          <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
        </button>
      </header>

      {/* ════════════════════════════════════════════════════════
          PERSISTENT SIDEBAR NAVIGATION
      ════════════════════════════════════════════════════════ */}
      <nav className="app-sidebar" aria-label="Main navigation">
        {/* Brand */}
        <div className="app-sidebar__brand">
          <div className="app-sidebar__brand-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
              <rect x="2" y="4" width="20" height="14" rx="1" />
              <path d="M8 18v2M16 18v2M6 20h12" />
              <path d="M6 8h12M6 12h8" strokeOpacity="0.55" />
            </svg>
          </div>
          <span className="app-sidebar__brand-name">AI Smart Board</span>
        </div>

        {/* Persistent Nav links */}
        <ul className="app-nav" role="list">
          {navItems.map(item => (
            <li key={item.id}>
              <button
                id={item.aliasId}
                className={`app-nav__item${section === item.id ? ' app-nav__item--active' : ''}`}
                onClick={() => setSection(item.id)}
                aria-current={section === item.id ? 'page' : undefined}
              >
                {item.icon}
                <span>{item.label}</span>
                {item.badge != null && (
                  <span className="app-nav__badge" aria-label={`${item.badge} items`}>{item.badge}</span>
                )}
              </button>
            </li>
          ))}
        </ul>

        {/* Bottom: logout */}
        <div className="app-sidebar__bottom">
          <button
            id="app-logout-btn"
            className="app-nav__item app-nav__item--danger"
            onClick={onLogout}
            aria-label="Sign out"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" width="16" height="16" aria-hidden="true">
              <path fillRule="evenodd" d="M3 3a1 1 0 00-1 1v12a1 1 0 102 0V4a1 1 0 00-1-1zm10.293 9.293a1 1 0 001.414 1.414l3-3a1 1 0 000-1.414l-3-3a1 1 0 10-1.414 1.414L14.586 9H7a1 1 0 100 2h7.586l-1.293 1.293z" clipRule="evenodd" />
            </svg>
            <span>Sign Out</span>
          </button>
        </div>
      </nav>

      {/* ════════════════════════════════════════════════════════
          MAIN CONTENT AREA
      ════════════════════════════════════════════════════════ */}
      <main className="app-main" id="main-content">

        {/* ── SECTION: SMART BOARD ── */}
        {section === 'board' && (
          <div className="app-board-section">
            <div className="app-board-workspace">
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
                onBack={() => setSection('overview')}
                isReadOnly={isStudent}
              />

              {/* Text input below board (Teacher only) */}
              {!isStudent ? (
                <div className="board-input-zone">
                  <label htmlFor="board-text-input" className="sr-only">
                    Type text to appear on the board
                  </label>
                  <svg className="board-input-zone__icon" viewBox="0 0 20 20" fill="currentColor"
                    aria-hidden="true" width="15" height="15">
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
                  {hasText && (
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
              ) : (
                <div style={{
                  padding: '0.65rem 1rem',
                  borderRadius: '8px',
                  background: 'rgba(22, 35, 22, 0.5)',
                  border: '1px solid rgba(255, 255, 255, 0.05)',
                  color: 'var(--shell-text-muted, #8a8478)',
                  fontSize: '0.825rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                  justifyContent: 'center',
                  marginTop: '0.75rem',
                }}>
                  <svg viewBox="0 0 20 20" fill="currentColor" width="14" height="14" aria-hidden="true">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                  <span>Student View Mode: Live board synchronization is read-only.</span>
                </div>
              )}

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
                  {!isStudent && (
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

            <footer className="board-footer" role="contentinfo">AI Smart Board</footer>
          </div>
        )}

        {/* ── SECTION: OVERVIEW (DASHBOARD) ── */}
        {section === 'overview' && (
          <OverviewPanel
            savedNotes={savedNotes}
            boardText={boardText}
            onGoToBoard={() => setSection('board')}
            onGoToQuiz={() => setSection('quiz')}
            onGoToNotes={() => setSection('notes')}
            onGoToSessions={() => setSection('sessions')}
            onOpenNote={(note) => {
              onLoadBoardDocument?.(note);
              setSection('board');
            }}
            onExportPdfNote={(note) => {
              const notePages = note.pages && note.pages.length > 0 ? note.pages : [{ text: note.text }];
              exportBoardDocumentToPdf(notePages, note.title || 'Saved Board Document');
            }}
            isStudent={isStudent}
          />
        )}

        {/* ── SECTION: SAVED NOTES ── */}
        {section === 'notes' && (
          <div className="app-section-panel">
            <div className="app-section-header">
              <div>
                <h1 className="app-section-title">Saved Notes</h1>
                <p className="app-section-sub">
                  {isStudent
                    ? 'View and study notes recorded during classroom sessions.'
                    : 'All notes recorded from your Smart Board sessions.'}
                </p>
              </div>
              {hasNotes && (
                <button
                  className="btn btn--primary btn--sm"
                  onClick={() => setSection('quiz')}
                  id="notes-to-quiz-btn"
                >
                  Create Quiz from Notes
                </button>
              )}
            </div>

            <SavedNotes
              notes={savedNotes}
              onDelete={isStudent ? undefined : onDeleteNote}
              onClearAll={isStudent ? undefined : onClearNotes}
              onOpenNote={(note) => {
                onLoadBoardDocument?.(note);
                setSection('board');
              }}
              onExportPdfNote={(note) => {
                const notePages = note.pages && note.pages.length > 0 ? note.pages : [{ text: note.text }];
                exportBoardDocumentToPdf(notePages, note.title || 'Saved Board Document');
              }}
              isReadOnly={isStudent}
            />
          </div>
        )}

        {/* ── SECTION: AI QUIZ GENERATOR ── */}
        {section === 'quiz' && (
          <div className="app-section-panel">
            <QuizGenerator savedNotes={savedNotes} />
          </div>
        )}

        {/* ── SECTION: SESSIONS ── */}
        {section === 'sessions' && (
          <SessionsPanel
            sessions={sessions}
            currentText={boardText}
            savedNotesCount={savedNotes.length}
            onStartNew={handleStartNewSession}
            onLoadSession={handleLoadSession}
            onGoToBoard={() => setSection('board')}
            isStudent={isStudent}
          />
        )}

      </main>
    </div>
  );
}

/* ══════════════════════════════════════════════════════
   Overview Panel (Main Dashboard with Quick Actions)
   ══════════════════════════════════════════════════════ */
function OverviewPanel({ savedNotes, boardText, onGoToBoard, onGoToQuiz, onGoToNotes, onGoToSessions, onOpenNote, onExportPdfNote, isStudent }) {
  const hasNotes = savedNotes.length > 0;
  const currentWordCount = boardText.trim() ? boardText.trim().split(/\s+/).filter(Boolean).length : 0;

  return (
    <div className="app-section-panel">
      <div className="app-section-header">
        <div>
          <h1 className="app-section-title">{isStudent ? 'Student Overview' : 'Overview'}</h1>
          <p className="app-section-sub">
            {isStudent
              ? 'Access session notes, practice quizzes, and interactive board review.'
              : 'Manage your boards, notes, and learning sessions.'}
          </p>
        </div>
      </div>

      {/* Live Stats */}
      <div className="dash-stats-row">
        <div className="dash-stat-card">
          <div className="dash-stat-card__val">{savedNotes.length}</div>
          <div className="dash-stat-card__lbl">Saved Notes</div>
        </div>
        <div className="dash-stat-card">
          <div className="dash-stat-card__val">{currentWordCount}</div>
          <div className="dash-stat-card__lbl">Active Board Words</div>
        </div>
        <div className="dash-stat-card">
          <div className="dash-stat-card__val">Ready</div>
          <div className="dash-stat-card__lbl">AI Quiz Engine</div>
        </div>
      </div>

      {/* Quick Actions Grid */}
      <section className="overview-section" aria-labelledby="quick-actions-heading">
        <h2 className="overview-section__title" id="quick-actions-heading">Quick Actions</h2>

        <div className="overview-actions">
          {/* Action 1: Smart Board */}
          <button
            className="ov-card ov-card--primary"
            onClick={onGoToBoard}
            id="dash-new-board-btn"
            aria-label={isStudent ? 'Open Session Board' : 'Start a new Smart Board session'}
          >
            <div className="ov-card__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <rect x="2" y="4" width="20" height="14" rx="1" />
                <path d="M12 8v8M8 12h8" />
              </svg>
            </div>
            <div className="ov-card__body">
              <div className="ov-card__label">{isStudent ? 'Live Session Board' : 'New Smart Board'}</div>
              <div className="ov-card__hint">{isStudent ? 'View live blackboard stream' : 'Start or continue interactive session'}</div>
            </div>
            <svg className="ov-card__arrow" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414 1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </button>

          {/* Action 2: AI Quiz Generator */}
          <button
            className="ov-card"
            onClick={onGoToQuiz}
            id="dash-ai-summarise-btn"
            aria-label="Open AI Quiz Generator"
          >
            <div className="ov-card__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2" />
                <rect x="9" y="3" width="6" height="4" rx="1" />
                <path d="M9 12h6M9 16h4" />
              </svg>
            </div>
            <div className="ov-card__body">
              <div className="ov-card__label">AI Quiz Generator</div>
              <div className="ov-card__hint">Practice with auto-generated assessments</div>
            </div>
            <span className="ov-card__badge ov-card__badge--ready">Ready</span>
          </button>

          {/* Action 3: Saved Notes */}
          <button
            className="ov-card"
            onClick={onGoToNotes}
            id="dash-saved-notes-btn"
            aria-label="View Saved Notes"
          >
            <div className="ov-card__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
              </svg>
            </div>
            <div className="ov-card__body">
              <div className="ov-card__label">Saved Notes</div>
              <div className="ov-card__hint">{hasNotes ? `${savedNotes.length} saved note${savedNotes.length > 1 ? 's' : ''}` : 'No notes yet'}</div>
            </div>
            {hasNotes && <span className="ov-card__badge">{savedNotes.length}</span>}
          </button>

          {/* Action 4: Recent Sessions */}
          <button
            className="ov-card"
            onClick={onGoToSessions}
            id="dash-sessions-btn"
            aria-label="View recent sessions"
          >
            <div className="ov-card__icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <circle cx="12" cy="12" r="9" />
                <path d="M12 7v5l3 3" />
              </svg>
            </div>
            <div className="ov-card__body">
              <div className="ov-card__label">Recent Sessions</div>
              <div className="ov-card__hint">Browse board history & lectures</div>
            </div>
            <span className="ov-card__badge ov-card__badge--ready">Active</span>
          </button>
        </div>
      </section>

      {/* Saved Notes Section inside Overview */}
      <section className="overview-section" style={{ marginTop: '1.5rem' }}>
        <h2 className="overview-section__title">Saved Notes Quick View</h2>
        <SavedNotes
          notes={savedNotes}
          onDelete={() => {}}
          onClearAll={() => {}}
          onOpenNote={onOpenNote}
          onExportPdfNote={onExportPdfNote}
          isReadOnly={isStudent}
        />
      </section>
    </div>
  );
}

/* ══════════════════════════════════════════════════════
   Sessions Panel (Fully Functional Session Manager)
   ══════════════════════════════════════════════════════ */
function SessionsPanel({ sessions, currentText, savedNotesCount, onStartNew, onLoadSession, onGoToBoard, isStudent }) {
  const currentWordCount = currentText.trim() ? currentText.trim().split(/\s+/).filter(Boolean).length : 0;

  return (
    <div className="app-section-panel">
      <div className="app-section-header">
        <div>
          <h1 className="app-section-title">Board Sessions</h1>
          <p className="app-section-sub">Manage active and past interactive blackboard sessions.</p>
        </div>
        {!isStudent && (
          <button
            className="btn btn--primary btn--sm"
            onClick={onStartNew}
            id="sessions-start-new-btn"
          >
            + Start Fresh Session
          </button>
        )}
      </div>

      {/* Active Session Card */}
      <div className="session-active-card">
        <div className="session-active-card__badge">
          <span className="session-active-card__dot" />
          Active Live Session
        </div>
        <h2 className="session-active-card__title">Interactive Classroom Board</h2>
        <p className="session-active-card__meta">
          Words on Board: <strong>{currentWordCount}</strong> · Notes Saved: <strong>{savedNotesCount}</strong>
        </p>
        <p className="session-active-card__snippet">
          {currentText.trim() ? currentText.slice(0, 120) + '…' : 'Board is currently clean.'}
        </p>
        <div className="session-active-card__actions">
          <button
            className="btn btn--primary btn--sm"
            onClick={onGoToBoard}
            id="sessions-open-board-btn"
          >
            Open Live Board
          </button>
        </div>
      </div>

      {/* Recent Sessions List */}
      <section className="overview-section" style={{ marginTop: '1.5rem' }}>
        <h2 className="overview-section__title">Past Session History</h2>
        <div className="sessions-list">
          {sessions.map(s => {
            const dateStr = new Date(s.createdAt).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
            return (
              <div key={s.id} className="session-item-card">
                <div className="session-item-card__header">
                  <h3 className="session-item-card__title">{s.title}</h3>
                  <span className="session-item-card__date">{dateStr}</span>
                </div>
                <p className="session-item-card__text">{s.text}</p>
                <div className="session-item-card__footer">
                  <span className="session-item-card__stats">
                    {s.text.split(/\s+/).filter(Boolean).length} words
                  </span>
                  <button
                    className="btn btn--ghost btn--sm"
                    onClick={() => onLoadSession(s)}
                    aria-label={`Load session ${s.title}`}
                  >
                    Load onto Board
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
