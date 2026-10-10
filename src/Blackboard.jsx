import { useState, useRef, useEffect, useCallback } from 'react';
import './Blackboard.css';

/**
 * Blackboard — the main writing & drawing surface.
 * Fills the available workspace height.
 *
 * Props:
 *  - transcribedText : string
 *  - micStatus       : 'idle' | 'recording'
 *  - onClear         : () => void
 *  - onSaveNote      : () => void
 *  - onToggleMic     : () => void
 *  - editMode        : boolean
 *  - onToggleEdit    : () => void
 *  - onBack          : () => void  — optional back-to-overview control
 *  - isReadOnly      : boolean     — if true (student mode), drawing & editing controls are disabled
 */
export default function Blackboard({
  transcribedText = '',
  micStatus = 'idle',
  onClear,
  onSaveNote,
  onToggleMic,
  onStartMic,
  onStopMic,
  onSaveSummary,
  canvasData = '',
  onCanvasChange,
  pages = [],
  currentPage = 1,
  totalPages = 1,
  onAddPage,
  onPrevPage,
  onNextPage,
  editMode = false,
  onToggleEdit,
  onBack,
  isReadOnly = false,
}) {
  const canvasRef = useRef(null);
  const boardWrapperRef = useRef(null);
  const isDrawingRef = useRef(false);
  const [userDrawn, setUserDrawn] = useState(false);
  const hasStrokes = Boolean((canvasData && canvasData.length > 50) || userDrawn);
  const [isMaximized, setIsMaximized] = useState(false);
  const [isSummaryOpen, setIsSummaryOpen] = useState(false);
  const [isSummaryLoading, setIsSummaryLoading] = useState(false);
  const [summary, setSummary] = useState('');
  const [summaryError, setSummaryError] = useState('');
  const [copyMessage, setCopyMessage] = useState('');

  const hasText = transcribedText.trim().length > 0;
  const isRecording = micStatus === 'recording';
  const canErase = !isReadOnly && (hasText || hasStrokes);

  const handleSummarize = useCallback(async () => {
    setIsSummaryOpen(true);
    setSummary('');
    setSummaryError('');
    setCopyMessage('');

    const lessonText = pages.length
      ? pages
        .map((page, index) => {
          const text = typeof page?.text === 'string' ? page.text.trim() : '';
          return text ? `[Page ${index + 1}]\n${text}` : '';
        })
        .filter(Boolean)
        .join('\n\n')
      : transcribedText.trim();

    if (!lessonText) {
      setSummaryError('There is no lesson text to summarize. Add spoken or typed text to the board first.');
      return;
    }

    setIsSummaryLoading(true);
    try {
      const response = await fetch('http://localhost:3001/api/summarize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: lessonText }),
      });
      const result = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(
          typeof result?.error === 'string'
            ? result.error
            : `The summarization service returned an error (HTTP ${response.status}).`
        );
      }

      if (typeof result?.summary !== 'string' || !result.summary.trim()) {
        throw new Error('Gemini returned an empty summary. Please retry.');
      }

      setSummary(result.summary.trim());
    } catch (error) {
      setSummaryError(
        error instanceof TypeError
          ? 'Could not connect to the summarization backend. Start the backend and check that it is running on port 3001.'
          : error.message || 'The summary could not be generated. Please retry.'
      );
    } finally {
      setIsSummaryLoading(false);
    }
  }, [pages, transcribedText]);

  const handleCopySummary = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(summary);
      setCopyMessage('Summary copied to clipboard.');
    } catch {
      setCopyMessage('Clipboard access is unavailable. Select and copy the summary text instead.');
    }
  }, [summary]);

  const handleToggleMaximize = useCallback(async () => {
    const boardWrapper = boardWrapperRef.current;
    if (!boardWrapper) return;

    if (isMaximized) {
      if (document.fullscreenElement === boardWrapper) {
        await document.exitFullscreen();
      } else {
        setIsMaximized(false);
      }
      return;
    }

    setIsMaximized(true);
    if (boardWrapper.requestFullscreen) {
      try {
        await boardWrapper.requestFullscreen();
      } catch {
        // Keep the CSS fullscreen fallback active if browser fullscreen is unavailable.
      }
    }
  }, [isMaximized]);

  useEffect(() => {
    const syncFullscreenState = () => {
      if (document.fullscreenElement !== boardWrapperRef.current) {
        setIsMaximized(false);
      }
    };

    document.addEventListener('fullscreenchange', syncFullscreenState);
    return () => document.removeEventListener('fullscreenchange', syncFullscreenState);
  }, []);

  /* ---- Copy text handler ---- */
  const handleCopy = () => {
    if (hasText) navigator.clipboard?.writeText(transcribedText);
  };

  /* ---- Erase text & drawing handler ---- */
  const handleEraseAll = () => {
    if (isReadOnly) return;
    if (canvasRef.current) {
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    setUserDrawn(false);
    if (onCanvasChange) onCanvasChange('');
    if (onClear) onClear();
  };

  /* ---- Restore canvas data on page change ---- */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (canvasData && canvasData.length > 50) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0, canvas.width / dpr, canvas.height / dpr);
      };
      img.src = canvasData;
    }
  }, [canvasData]);

  /* ---- Canvas resize & DPI scaling ---- */
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resizeCanvas = () => {
      const parent = canvas.parentElement;
      if (!parent) return;

      const rect = parent.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;

      // Save previous content before resize if any
      let backup = null;
      if (canvas.width > 0 && canvas.height > 0) {
        backup = document.createElement('canvas');
        backup.width = canvas.width;
        backup.height = canvas.height;
        const bCtx = backup.getContext('2d');
        bCtx.drawImage(canvas, 0, 0);
      }

      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;

      const ctx = canvas.getContext('2d');
      ctx.scale(dpr, dpr);

      // Restore previous content
      if (backup) {
        ctx.drawImage(backup, 0, 0, rect.width, rect.height);
      }
    };

    resizeCanvas();

    const ro = new ResizeObserver(resizeCanvas);
    if (canvas.parentElement) {
      ro.observe(canvas.parentElement);
    }

    return () => ro.disconnect();
  }, []);

  /* ---- Pointer / Stylus Drawing Handlers ---- */
  const getPointerPos = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handlePointerDown = useCallback((e) => {
    if (isReadOnly || !editMode) return;
    e.target.setPointerCapture?.(e.pointerId);

    const pos = getPointerPos(e);
    isDrawingRef.current = true;
    lastPosRef.current = pos;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();
    ctx.moveTo(pos.x, pos.y);
    ctx.lineTo(pos.x + 0.1, pos.y + 0.1);
    ctx.stroke();

    setUserDrawn(true);
  }, [editMode, isReadOnly]);

  const handlePointerMove = useCallback((e) => {
    if (isReadOnly || !isDrawingRef.current || !editMode) return;

    const pos = getPointerPos(e);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 3.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    ctx.beginPath();
    ctx.moveTo(lastPosRef.current.x, lastPosRef.current.y);
    ctx.lineTo(pos.x, pos.y);
    ctx.stroke();

    lastPosRef.current = pos;
  }, [editMode, isReadOnly]);

  const handlePointerUp = useCallback((e) => {
    if (isDrawingRef.current) {
      isDrawingRef.current = false;
      e.target.releasePointerCapture?.(e.pointerId);
      if (onCanvasChange && canvasRef.current) {
        onCanvasChange(canvasRef.current.toDataURL());
      }
    }
  }, [onCanvasChange]);

  return (
    <div
      ref={boardWrapperRef}
      className={`blackboard-wrapper${isMaximized ? ' blackboard-wrapper--maximized' : ''}`}
    >
      <div
        className={`blackboard${editMode && !isReadOnly ? ' blackboard--edit-mode' : ''}`}
        id="board"
        role="region"
        aria-label="Digital blackboard surface"
      >
        {/* Chalk texture overlay */}
        <div className="blackboard__texture" aria-hidden="true" />
        {/* Ruled lines */}
        <div className="blackboard__lines" aria-hidden="true" />

        {/* ── Freehand Canvas for Stylus / Touch Drawing ── */}
        <canvas
          ref={canvasRef}
          className="blackboard__canvas"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onPointerLeave={handlePointerUp}
          style={{ pointerEvents: isReadOnly ? 'none' : 'auto' }}
          aria-label="Stylus drawing canvas"
        />

        {/* ── Student View Banner ── */}
        {isReadOnly && (
          <div className="board-edit-banner" style={{ background: 'rgba(2, 132, 199, 0.25)', borderColor: 'rgba(56, 189, 248, 0.4)' }} role="status">
            <span className="board-edit-banner__dot" style={{ background: '#38bdf8', boxShadow: '0 0 8px #38bdf8' }} aria-hidden="true" />
            <span style={{ color: '#e0f2fe' }}>Student View: View-only blackboard session</span>
          </div>
        )}

        {/* ── Edit Mode Banner Indicator (Teacher only) ── */}
        {!isReadOnly && editMode && (
          <div className="board-edit-banner" role="status" aria-live="polite">
            <span className="board-edit-banner__dot" aria-hidden="true" />
            <span>Stylus Mode Active — Draw directly on the board</span>
            <button
              className="board-edit-banner__exit-btn"
              onClick={onToggleEdit}
              aria-label="Exit stylus edit mode"
            >
              Exit Edit
            </button>
          </div>
        )}

        {/* ── Board Toolbar ── */}
        <div className="board-toolbar" role="toolbar" aria-label="Board tools">
          <div className="board-toolbar__left">
            {onBack && (
              <button
                className="icon-btn board-toolbar__back"
                onClick={onBack}
                aria-label="Back to Dashboard overview"
                title="Overview"
              >
                <svg viewBox="0 0 20 20" fill="currentColor" width="15" height="15" aria-hidden="true">
                  <path fillRule="evenodd" d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010-1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1 1 0 110 2H5.414l4.293 4.293a1 1 0 010 1.414z" clipRule="evenodd" />
                </svg>
              </button>
            )}
            <span className="board-toolbar__label">
              <svg viewBox="0 0 16 16" fill="currentColor" width="13" height="13" aria-hidden="true">
                <rect x="1" y="2" width="14" height="10" rx="1" />
                <path d="M5 12v2M11 12v2M4 14h8" />
              </svg>
              Session Board
            </span>
          </div>

          <div className="board-toolbar__actions" role="group" aria-label="Board actions">
            {/* Teacher Only Controls */}
            {!isReadOnly && (
              <>
                {/* Start Speaking */}
                <button
                  id="board-mic-btn"
                  className={`board-tool-btn ${isRecording ? 'board-tool-btn--recording' : ''}`}
                  onClick={onStartMic || onToggleMic}
                  disabled={isRecording}
                  aria-label={isRecording ? 'Speaking in progress' : 'Start speaking'}
                  aria-pressed={isRecording}
                  title={isRecording ? 'Speaking active (en-US)' : 'Start Speaking'}
                >
                  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" width="13" height="13" aria-hidden="true">
                    <path d="M8 2a2 2 0 012 2v4a2 2 0 01-4 0V4a2 2 0 012-2z" />
                    <path d="M12 7a4 4 0 01-8 0M8 11v3M6 14h4" />
                  </svg>
                  <span>Start Speaking</span>
                  {isRecording && (
                    <span className="toolbar-wave" aria-hidden="true">
                      {[1,2,3,4,5].map(i => (
                        <span key={i} className="toolbar-wave__bar" style={{ animationDelay: `${i * 0.1}s` }} />
                      ))}
                    </span>
                  )}
                </button>

                {/* Stop Speaking */}
                <button
                  id="board-mic-stop-btn"
                  className={`board-tool-btn ${isRecording ? 'board-tool-btn--stop-active' : ''}`}
                  onClick={onStopMic || onToggleMic}
                  disabled={!isRecording}
                  aria-label="Stop speaking"
                  title="Stop Speaking"
                >
                  <svg viewBox="0 0 16 16" fill="currentColor" width="13" height="13" aria-hidden="true">
                    <rect x="3" y="3" width="10" height="10" rx="1" />
                  </svg>
                  <span>Stop Speaking</span>
                </button>

                {/* Edit Mode Toggle (Stylus Drawing) */}
                <button
                  id="board-edit-btn"
                  className={`board-tool-btn ${editMode ? 'board-tool-btn--edit-active' : ''}`}
                  onClick={onToggleEdit}
                  aria-label={editMode ? 'Exit stylus edit mode' : 'Enter stylus edit mode'}
                  aria-pressed={editMode}
                  title={editMode ? 'Exit Edit Mode' : 'Edit (Draw with Stylus)'}
                >
                  {editMode ? (
                    <>
                      <svg viewBox="0 0 16 16" fill="currentColor" width="13" height="13" aria-hidden="true">
                        <path d="M2.146 2.854a.5.5 0 1 1 .708-.708L8 7.293l5.146-5.147a.5.5 0 0 1 .708.708L8.707 8l5.147 5.146a.5.5 0 0 1-.708.708L8 8.707l-5.146 5.147a.5.5 0 0 1-.708-.708L7.293 8 2.146 2.854Z"/>
                      </svg>
                      <span>Exit Edit</span>
                    </>
                  ) : (
                    <>
                      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" width="13" height="13" aria-hidden="true">
                        <path d="M11.5 2.5a1.414 1.414 0 0 1 2 2L5 13H2.5v-2.5l8.5-8.5a1.414 1.414 0 0 1 .5-.5z"/>
                        <path d="m10.5 3.5 2 2"/>
                      </svg>
                      <span>Edit</span>
                    </>
                  )}
                </button>

                <div className="board-toolbar__divider" aria-hidden="true" />

                {/* Erase */}
                <button
                  id="board-erase-btn"
                  className="board-tool-btn"
                  onClick={handleEraseAll}
                  disabled={!canErase}
                  aria-label="Erase all text and drawings from board"
                  title="Erase"
                >
                  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" width="13" height="13" aria-hidden="true">
                    <path d="M2 13.5h12M9.5 2.5l-7 7 2 2 7-7-2-2zM11.5 4.5l-7 7" />
                  </svg>
                  <span>Erase</span>
                </button>
              </>
            )}

            {/* Copy (Available to both Teacher & Student) */}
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

            {/* Save (Teacher Only) */}
            {!isReadOnly && (
              <button
                id="board-save-btn"
                className="board-tool-btn"
                onClick={onSaveNote}
                disabled={!hasStrokes && !hasText}
                aria-label="Save board content as a note"
                title="Save Note"
              >
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" width="13" height="13" aria-hidden="true">
                  <path d="M13 13H3a1 1 0 01-1-1V4l3-2h7a1 1 0 011 1v10a1 1 0 01-1 1z" />
                  <path d="M5 13V9h6v4M10 2v4H6V2" />
                </svg>
                <span>Save</span>
              </button>
            )}

            <div className="board-toolbar__page-controls" role="group" aria-label="Page navigation">
              <button
                id="board-prev-page-btn"
                className="board-tool-btn board-page-control-btn"
                onClick={onPrevPage}
                disabled={currentPage <= 1}
                aria-label="Previous page"
                title="Previous page"
              >
                {'<'}
              </button>
              <button
                id="board-add-page-btn"
                className="board-tool-btn board-page-control-btn"
                onClick={onAddPage}
                disabled={isReadOnly || !onAddPage}
                aria-label="Add a new page"
                title={isReadOnly ? 'Students cannot add pages' : 'Add a new page'}
              >
                +
              </button>
              <button
                id="board-next-page-btn"
                className="board-tool-btn board-page-control-btn"
                onClick={onNextPage}
                disabled={currentPage >= totalPages}
                aria-label="Next page"
                title="Next page"
              >
                {'>'}
              </button>
              <span
                id="board-page-indicator"
                className="board-toolbar__page-indicator"
                aria-live="polite"
                aria-label={`Page ${currentPage} of ${totalPages}`}
              >
                Page {currentPage} of {totalPages}
              </span>
            </div>

            <button
              id="board-ai-summary-btn"
              className="board-tool-btn board-summary-btn"
              onClick={handleSummarize}
              disabled={isSummaryLoading}
              aria-label="AI Summarization"
              title="AI Summarization"
            >
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" width="13" height="13" aria-hidden="true">
                <path d="M8 1.5v3M8 11.5v3M1.5 8h3M11.5 8h3M3.4 3.4l2.1 2.1m5 5 2.1 2.1m0-9.2-2.1 2.1m-5 5-2.1 2.1" />
                <circle cx="8" cy="8" r="2.5" />
              </svg>
              <span>AI Summarization</span>
            </button>

            {/* Maximize / Minimize Board */}
            <button
              className="board-tool-btn"
              onClick={handleToggleMaximize}
              aria-label={isMaximized ? 'Restore board size' : 'Maximize board'}
              aria-pressed={isMaximized}
              title={isMaximized ? 'Restore' : 'Maximize'}
            >
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" width="13" height="13" aria-hidden="true">
                {isMaximized ? (
                  <path d="M5.5 2.5v3h-3M10.5 2.5v3h3M5.5 13.5v-3h-3M10.5 13.5v-3h3" />
                ) : (
                  <path d="M2.5 6V2.5H6M10 2.5h3.5V6M13.5 10v3.5H10M6 13.5H2.5V10" />
                )}
              </svg>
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
          ) : null}
        </div>

        {/* ── Status Bar ── */}
        <div className="board-statusbar" aria-hidden="true">
          <span className={`board-statusbar__indicator ${isRecording ? 'board-statusbar__indicator--recording' : ''}`} />
          <span className="board-statusbar__text">
            {isRecording
              ? 'Recording (en-US) · Browser online speech service'
              : editMode && !isReadOnly
              ? 'Stylus Mode (Draw freely)'
              : isReadOnly
              ? 'Student View (Read-Only)'
              : 'Ready'}
          </span>
          {totalPages > 1 && (
            <span className="board-statusbar__page" style={{ marginLeft: '1rem', color: '#6dbf85', fontWeight: '600' }}>
              Page {currentPage} of {totalPages}
            </span>
          )}
          {hasText && (
            <span className="board-statusbar__count">
              {transcribedText.trim().split(/\s+/).filter(Boolean).length} words
            </span>
          )}
        </div>
      </div>

      {isSummaryOpen && (
        <div className="board-summary-backdrop" onClick={() => setIsSummaryOpen(false)}>
          <section
            className="board-summary-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby="board-summary-title"
            onClick={event => event.stopPropagation()}
          >
            <header className="board-summary-dialog__header">
              <div>
                <h2 id="board-summary-title">AI Summarization</h2>
                <p>Exam-friendly study notes from all pages of this board.</p>
              </div>
              <button
                className="board-summary-dialog__close"
                onClick={() => setIsSummaryOpen(false)}
                aria-label="Close summary"
                title="Close"
              >
                ×
              </button>
            </header>

            <div className="board-summary-dialog__body" aria-live="polite">
              {isSummaryLoading ? (
                <div className="board-summary-loading" role="status">
                  <span className="board-summary-loading__spinner" aria-hidden="true" />
                  <span>Gemini is organizing your study notes…</span>
                </div>
              ) : summary ? (
                <div className="board-summary-text">{summary}</div>
              ) : summaryError ? (
                <p className="board-summary-error" role="alert">{summaryError}</p>
              ) : null}
            </div>

            {copyMessage && <p className="board-summary-copy-message" role="status">{copyMessage}</p>}

            <footer className="board-summary-dialog__footer">
              {!isSummaryLoading && summary && (
                <>
                  <button className="btn btn--secondary btn--sm" onClick={handleCopySummary}>
                    Copy Summary
                  </button>
                  {!isReadOnly && onSaveSummary && (
                    <button
                      className="btn btn--primary btn--sm"
                      onClick={() => {
                        onSaveSummary(summary);
                        setIsSummaryOpen(false);
                      }}
                    >
                      Save to Notes
                    </button>
                  )}
                </>
              )}
              {!isSummaryLoading && summaryError && summaryError.startsWith('There is no lesson text') === false && (
                <button className="btn btn--primary btn--sm" onClick={handleSummarize}>
                  Retry
                </button>
              )}
              <button
                className="btn btn--ghost btn--sm"
                onClick={() => setIsSummaryOpen(false)}
              >
                Close
              </button>
            </footer>
          </section>
        </div>
      )}
    </div>
  );
}
