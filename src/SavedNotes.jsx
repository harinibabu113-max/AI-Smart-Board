import './SavedNotes.css';

/**
 * NoteCard — single saved note with text preview, timestamp, page badge, and actions.
 */
function NoteCard({ note, onDelete, onOpen, onExportPdf, isReadOnly = false }) {
  const timeStr = new Date(note.savedAt).toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

  const pageCount = note.pages?.length || 1;

  return (
    <article
      className="note-card"
      aria-label={`Saved document from ${timeStr}`}
    >
      <div className="note-card__top">
        <span className="note-card__time">{timeStr}</span>
        {pageCount > 1 && (
          <span className="note-card__badge" title={`${pageCount} pages inside this document`}>
            {pageCount} Pages
          </span>
        )}
      </div>

      <p className="note-card__text">{note.text}</p>

      <footer className="note-card__footer">
        <div className="note-card__actions">
          {onOpen && (
            <button
              id={`note-open-btn-${note.id}`}
              className="note-card__action-btn note-card__action-btn--primary"
              aria-label="Open and restore all document pages on board"
              title="Open all pages on Board"
              onClick={() => onOpen(note)}
            >
              <svg viewBox="0 0 16 16" fill="currentColor" width="13" height="13" aria-hidden="true">
                <path d="M14 8.5V13a1 1 0 01-1 1H3a1 1 0 01-1-1V3a1 1 0 011-1h4.5v1.5H3v10h10v-5H14z" />
                <path d="M9.5 2h5v5l-2-2-3.5 3.5-1-1L11.5 4l-2-2z" />
              </svg>
              <span>Open</span>
            </button>
          )}

          {onExportPdf && (
            <button
              id={`note-pdf-btn-${note.id}`}
              className="note-card__action-btn"
              aria-label="Export this saved document to PDF"
              title="Export to PDF"
              onClick={() => onExportPdf(note)}
            >
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" width="13" height="13" aria-hidden="true">
                <path d="M3 2a1 1 0 00-1 1v10a1 1 0 001 1h10a1 1 0 001-1V6.5L9.5 2H3z" />
                <path d="M9 2v5h5M8 9v4M6 11l2 2 2-2" />
              </svg>
              <span>PDF</span>
            </button>
          )}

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
 * SavedNotes — panel displaying all saved session notes and multi-page board documents.
 *
 * Props:
 *  - notes          : Array<{ id, text, pages?, savedAt }>
 *  - onDelete       : (id) => void
 *  - onClearAll     : () => void
 *  - onOpenNote     : (note) => void
 *  - onExportPdfNote: (note) => void
 *  - isReadOnly     : boolean
 */
export default function SavedNotes({
  notes = [],
  onDelete,
  onClearAll,
  onOpenNote,
  onExportPdfNote,
  isReadOnly = false,
}) {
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
          <p className="notes-empty__sub">Notes and documents saved from the board will appear here.</p>
        </div>
      ) : (
        <div className="notes-grid" role="list">
          {notes.map(note => (
            <NoteCard
              key={note.id}
              note={note}
              onDelete={onDelete}
              onOpen={onOpenNote}
              onExportPdf={onExportPdfNote}
              isReadOnly={isReadOnly}
            />
          ))}
        </div>
      )}
    </section>
  );
}
