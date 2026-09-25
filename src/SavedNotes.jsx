import './SavedNotes.css';

/**
 * NoteCard — single saved note with text preview, timestamp, and actions.
 */
function NoteCard({ note, onDelete, isReadOnly = false }) {
  const timeStr = new Date(note.savedAt).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <article
      className="note-card"
      aria-label={`Saved note from ${timeStr}`}
    >
      <p className="note-card__text">{note.text}</p>
      <footer className="note-card__footer">
        <span className="note-card__time">{timeStr}</span>
        <div className="note-card__actions">
          <button
            className="note-card__action-btn"
            aria-label="Copy note to clipboard"
            title="Copy"
            onClick={() => navigator.clipboard?.writeText(note.text)}
          >
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" width="13" height="13" aria-hidden="true">
              <rect x="5" y="5" width="9" height="9" rx="1" />
              <path d="M5 5V3a1 1 0 00-1-1H3a1 1 0 00-1 1v9a1 1 0 001 1h2" />
            </svg>
          </button>
          {!isReadOnly && onDelete && (
            <button
              className="note-card__action-btn note-card__action-btn--delete"
              aria-label="Delete note"
              title="Delete"
              onClick={() => onDelete(note.id)}
            >
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" width="13" height="13" aria-hidden="true">
                <path d="M2 4h12M5 4V3a1 1 0 011-1h4a1 1 0 011 1v1M6 7v5M10 7v5M3 4l1 9a1 1 0 001 1h6a1 1 0 001-1l1-9" />
              </svg>
            </button>
          )}
        </div>
      </footer>
    </article>
  );
}

/**
 * SavedNotes — panel displaying all saved session notes.
 *
 * Props:
 *  - notes      : Array<{ id, text, savedAt }>
 *  - onDelete   : (id) => void
 *  - onClearAll : () => void
 *  - isReadOnly : boolean  — if true (student mode), editing/deleting is disabled
 */
export default function SavedNotes({ notes = [], onDelete, onClearAll, isReadOnly = false }) {
  return (
    <section className="notes-panel" aria-label="Saved notes">
      {notes.length > 0 && !isReadOnly && onClearAll && (
        <div className="notes-panel__header">
          <button
            id="clear-notes-btn"
            className="btn btn--danger btn--sm"
            onClick={onClearAll}
            aria-label="Clear all saved notes"
          >
            Clear All
          </button>
        </div>
      )}

      {notes.length === 0 ? (
        <div className="notes-empty" aria-label="No saved notes yet">
          <svg className="notes-empty__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
            <path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2" />
            <rect x="9" y="3" width="6" height="4" rx="1" />
          </svg>
          <p className="notes-empty__title">No notes yet</p>
          <p className="notes-empty__sub">Notes saved from the board will appear here.</p>
        </div>
      ) : (
        <div className="notes-grid" role="list">
          {notes.map(note => (
            <NoteCard key={note.id} note={note} onDelete={onDelete} isReadOnly={isReadOnly} />
          ))}
        </div>
      )}
    </section>
  );
}
