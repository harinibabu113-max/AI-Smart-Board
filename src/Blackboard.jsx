import './Blackboard.css';

/**
 * Blackboard — the main writing surface.
 * Fills the available workspace height.
 *
 * Props:
 *  - transcribedText : string
 *  - micStatus       : 'idle' | 'recording'
 *  - onClear         : () => void
 *  - onSaveNote      : () => void
 *  - onToggleMic     : () => void
 */
export default function Blackboard({
  transcribedText = '',
  micStatus = 'idle',
  onClear,
  onSaveNote,
  onToggleMic,
}) {
  const hasText = transcribedText.trim().length > 0;
  const isRecording = micStatus === 'recording';

  const handleCopy = () => {
    if (hasText) navigator.clipboard?.writeText(transcribedText);
  };

  return (
    <div className="blackboard-wrapper">
      <div
        className="blackboard"
        id="board"
        role="region"
        aria-label="Digital blackboard surface"
      >
        {/* Chalk texture overlay */}
        <div className="blackboard__texture" aria-hidden="true" />
        {/* Ruled lines */}
        <div className="blackboard__lines" aria-hidden="true" />

        {/* ── Board Toolbar ── */}
        <div className="board-toolbar" role="toolbar" aria-label="Board tools">
          <div className="board-toolbar__left">
            <span className="board-toolbar__label" aria-hidden="true">
              <svg viewBox="0 0 16 16" fill="currentColor" width="13" height="13" aria-hidden="true">
                <rect x="1" y="2" width="14" height="10" rx="1" />
                <path d="M5 12v2M11 12v2M4 14h8" />
              </svg>
              Session
            </span>
          </div>

          <div className="board-toolbar__actions" role="group" aria-label="Board actions">
            {/* Start Speaking */}
            <button
              id="board-mic-btn"
              className={`board-tool-btn ${isRecording ? 'board-tool-btn--recording' : ''}`}
              onClick={onToggleMic}
              aria-label={isRecording ? 'Stop speaking' : 'Start speaking'}
              aria-pressed={isRecording}
              title={isRecording ? 'Stop' : 'Start Speaking'}
            >
              {isRecording ? (
                <>
                  <svg viewBox="0 0 16 16" fill="currentColor" width="13" height="13" aria-hidden="true">
                    <rect x="3" y="3" width="10" height="10" rx="1" />
                  </svg>
                  <span>Stop</span>
                  {/* Waveform indicator */}
                  <span className="toolbar-wave" aria-hidden="true">
                    {[1,2,3,4,5].map(i => (
                      <span key={i} className="toolbar-wave__bar" style={{ animationDelay: `${i * 0.1}s` }} />
                    ))}
                  </span>
                </>
              ) : (
                <>
                  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" width="13" height="13" aria-hidden="true">
                    <path d="M8 2a2 2 0 012 2v4a2 2 0 01-4 0V4a2 2 0 012-2z" />
                    <path d="M12 7a4 4 0 01-8 0M8 11v3M6 14h4" />
                  </svg>
                  <span>Start Speaking</span>
                </>
              )}
            </button>

            <div className="board-toolbar__divider" aria-hidden="true" />

            {/* Erase */}
            <button
              id="board-erase-btn"
              className="board-tool-btn"
              onClick={onClear}
              disabled={!hasText}
              aria-label="Erase all content from board"
              title="Erase"
            >
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" width="13" height="13" aria-hidden="true">
                <path d="M2 13.5h12M9.5 2.5l-7 7 2 2 7-7-2-2zM11.5 4.5l-7 7" />
              </svg>
              <span>Erase</span>
            </button>

            {/* Copy */}
            <button
              id="board-copy-btn"
              className="board-tool-btn"
              onClick={handleCopy}
              disabled={!hasText}
              aria-label="Copy board text to clipboard"
              title="Copy"
            >
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" width="13" height="13" aria-hidden="true">
                <rect x="5" y="5" width="9" height="9" rx="1" />
                <path d="M5 5V3a1 1 0 00-1-1H3a1 1 0 00-1 1v9a1 1 0 001 1h2" />
              </svg>
              <span>Copy</span>
            </button>

            {/* Save */}
            <button
              id="board-save-btn"
              className="board-tool-btn"
              onClick={onSaveNote}
              disabled={!hasText}
              aria-label="Save board content as a note"
              title="Save Note"
            >
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" width="13" height="13" aria-hidden="true">
                <path d="M13 13H3a1 1 0 01-1-1V4l3-2h7a1 1 0 011 1v10a1 1 0 01-1 1z" />
                <path d="M5 13V9h6v4M10 2v4H6V2" />
              </svg>
              <span>Save</span>
            </button>
          </div>
        </div>

        {/* ── Board Content ── */}
        <div className="board-content">
          {hasText ? (
            <p
              className="board-text-area"
              aria-live="polite"
              aria-label="Board content"
            >
              {transcribedText}
            </p>
          ) : (
            <div className="board-placeholder" aria-label="Board is empty">
              <div className="board-placeholder__icon" aria-hidden="true">
                <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
                  <rect x="4" y="8" width="40" height="28" rx="2" strokeOpacity="0.4" />
                  <path d="M12 18h24M12 24h16" strokeOpacity="0.35" />
                  <path d="M24 36v4M18 40h12" strokeOpacity="0.3" />
                </svg>
              </div>
              <p className="board-placeholder__title">Your AI Smart Board</p>
              <p className="board-placeholder__subtitle">
                Press <strong>Start Speaking</strong> or type below to begin.
              </p>
            </div>
          )}
        </div>

        {/* ── Status Bar ── */}
        <div className="board-statusbar" aria-hidden="true">
          <span className={`board-statusbar__indicator ${isRecording ? 'board-statusbar__indicator--recording' : ''}`} />
          <span className="board-statusbar__text">
            {isRecording ? 'Recording…' : 'Ready'}
          </span>
          {hasText && (
            <span className="board-statusbar__count">
              {transcribedText.trim().split(/\s+/).filter(Boolean).length} words
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
