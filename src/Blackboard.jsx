import './Blackboard.css';

/**
 * Blackboard — the main writing surface of AI Smart Board.
 *
 * Props:
 *  - transcribedText : string  – current chalk text on the board
 *  - onClear         : () => void
 */
export default function Blackboard({ transcribedText = '', onClear }) {
  const hasText = transcribedText.trim().length > 0;

  return (
    <div className="blackboard-wrapper">
      <div className="blackboard" id="board" role="main" aria-label="Digital blackboard surface">
        {/* Subtle ruled lines */}
        <div className="blackboard__lines" aria-hidden="true" />

        {/* Board Toolbar */}
        <div className="board-toolbar" role="toolbar" aria-label="Board tools">
          <div className="board-toolbar__left">
            <span className="board-toolbar__title">📋 Session Board</span>
          </div>
          <div className="board-toolbar__right">
            <button
              id="board-erase-btn"
              className="btn btn--ghost btn--sm"
              onClick={onClear}
              disabled={!hasText}
              aria-label="Erase all text from board"
              title="Erase board"
            >
              🧹 Erase
            </button>
            <button
              id="board-copy-btn"
              className="btn btn--ghost btn--sm"
              disabled={!hasText}
              aria-label="Copy board text to clipboard"
              title="Copy text"
            >
              📋 Copy
            </button>
            <button
              id="board-save-btn"
              className="btn btn--ghost btn--sm"
              disabled={!hasText}
              aria-label="Save note (coming soon)"
              title="Save note"
            >
              💾 Save
            </button>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="board-content">
          {hasText ? (
            /* Transcribed / typed text with chalk style */
            <p className="board-text-area" aria-live="polite" aria-label="Board content">
              {transcribedText}
            </p>
          ) : (
            /* Empty state placeholder */
            <div className="board-placeholder" aria-label="Board is empty">
              <div className="board-placeholder__icon" aria-hidden="true">🎙️</div>
              <h1 className="board-placeholder__title">
                Your AI Smart Board
              </h1>
              <p className="board-placeholder__subtitle">
                Press the microphone to start speaking.<br />
                Your words will appear here in chalk.
              </p>
              <div className="board-placeholder__hint" aria-hidden="true">
                <span>✨</span>
                <span>Voice transcription · AI summaries · Smart notes</span>
              </div>
            </div>
          )}
        </div>

        {/* Chalk Tray */}
        <div className="chalk-tray" aria-hidden="true">
          <span className="chalk-tray__label">chalk tray</span>
          {['🟩','⬜','🟦','🟨','🟥'].map((c, i) => (
            <span key={i} style={{ fontSize: '0.55rem', opacity: 0.5 }}>{c}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
