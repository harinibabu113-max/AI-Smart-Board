import './SavedNotes.css';

/**
 * NoteCard — single saved note with text preview, timestamp, and actions.
 */
function NoteCard({ note, onDelete }) {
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
        <span className="note-card__time">🕐 {timeStr}</span>
        <div className="note-card__actions">
          <button
            className="note-card__action-btn"
            aria-label="Copy note"
            title="Copy note"
            onClick={() => navigator.clipboard?.writeText(note.text)}
          >
            📋
          </button>
          <button
            className="note-card__action-btn"
            aria-label="Delete note"
            title="Delete note"
            onClick={() => onDelete(note.id)}
          >
            🗑️
          </button>
        </div>
      </footer>
    </article>
  );
}

/**
 * SavedNotes — panel displaying all saved session notes.
 *
 * Props:
 *  - notes   : Array<{ id, text, savedAt }>
 *  - onDelete: (id) => void
 *  - onClearAll: () => void
 */
export default function SavedNotes({ notes = [], onDelete, onClearAll }) {
  return (
    <section className="notes-panel" aria-label="Saved notes">
      <div className="notes-panel__header">
        <h2 className="notes-panel__title">
          📌 Saved Notes
          {notes.length > 0 && (
            <span className="notes-panel__count">{notes.length}</span>
          )}
        </h2>
        {notes.length > 0 && (
          <button
            id="clear-notes-btn"
            className="btn btn--ghost btn--sm"
            onClick={onClearAll}
            aria-label="Clear all saved notes"
          >
            🗑 Clear All
          </button>
        )}
      </div>

      {notes.length === 0 ? (
        <div className="notes-empty" aria-label="No saved notes yet">
          <span className="notes-empty__icon">📋</span>
          <p className="notes-empty__text">No notes saved yet.</p>
          <p className="notes-empty__text" style={{ fontSize: '0.85rem', opacity: 0.65 }}>
            Notes you save will appear here.
          </p>
        </div>
      ) : (
        <div className="notes-grid" role="list">
          {notes.map(note => (
            <NoteCard key={note.id} note={note} onDelete={onDelete} />
          ))}
        </div>
      )}
    </section>
  );
}
