import { useState, useCallback } from 'react';
import './App.css';

import Header      from './Header';
import Blackboard  from './Blackboard';
import MicControl  from './MicControl';
import SavedNotes  from './SavedNotes';
import ToastContainer from './Toast';

/* Unique ID helper */
const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

/**
 * App — root component, owns global state.
 *
 * State:
 *  - theme         : 'dark' | 'light'
 *  - micStatus     : 'idle' | 'active' | 'recording'
 *  - boardText     : string
 *  - savedNotes    : Array<{ id, text, savedAt }>
 *  - toasts        : Array<{ id, type, title, message, duration }>
 */
export default function App() {
  const [theme,      setTheme]      = useState('dark');
  const [micStatus,  setMicStatus]  = useState('idle');
  const [boardText,  setBoardText]  = useState('');
  const [savedNotes, setSavedNotes] = useState([]);
  const [toasts,     setToasts]     = useState([]);

  /* ---- Theme ---- */
  const handleToggleTheme = useCallback(() => {
    setTheme(t => {
      const next = t === 'dark' ? 'light' : 'dark';
      addToast({
        type: 'info',
        message: `Switched to ${next} board`,
        duration: 2500,
      });
      return next;
    });
  }, []);

  /* ---- Toast helpers ---- */
  const addToast = useCallback((opts) => {
    const id = uid();
    setToasts(prev => [...prev, { id, ...opts }]);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  /* ---- Mic toggle (UI only — voice recognition not implemented) ---- */
  const handleToggleMic = useCallback(() => {
    setMicStatus(prev => {
      if (prev === 'idle') {
        addToast({
          type: 'info',
          title: 'Voice Recognition',
          message: 'Microphone control is ready. Voice recognition will be added soon.',
          duration: 4000,
        });
        return 'recording'; // UI demo: goes to recording state
      }
      // Simulate end of recording → idle
      addToast({
        type: 'success',
        message: 'Recording stopped.',
        duration: 3000,
      });
      return 'idle';
    });
  }, [addToast]);

  /* ---- Board actions ---- */
  const handleClearBoard = useCallback(() => {
    setBoardText('');
    addToast({ type: 'info', message: 'Board erased.', duration: 2000 });
  }, [addToast]);

  /* ---- Demo: type text via input bar ---- */
  const handleDemoInput = useCallback((e) => {
    setBoardText(e.target.value);
  }, []);

  /* ---- Saved Notes ---- */
  const handleSaveNote = useCallback(() => {
    if (!boardText.trim()) return;
    setSavedNotes(prev => [
      { id: uid(), text: boardText.trim(), savedAt: Date.now() },
      ...prev,
    ]);
    addToast({ type: 'success', title: 'Note Saved', message: 'Your note has been saved!', duration: 3000 });
  }, [boardText, addToast]);

  const handleDeleteNote = useCallback((id) => {
    setSavedNotes(prev => prev.filter(n => n.id !== id));
  }, []);

  const handleClearNotes = useCallback(() => {
    setSavedNotes([]);
    addToast({ type: 'info', message: 'All notes cleared.', duration: 2000 });
  }, [addToast]);

  return (
    <div className="app" data-theme={theme}>
      {/* ── Header ── */}
      <Header
        theme={theme}
        onToggleTheme={handleToggleTheme}
        micStatus={micStatus}
      />

      {/* ── Main ── */}
      <main className="app-main" id="main-content">
        {/* Blackboard surface */}
        <Blackboard
          transcribedText={boardText}
          onClear={handleClearBoard}
        />

        {/* Bottom control zone */}
        <div className="controls-zone">
          {/* Mic Control Panel */}
          <MicControl
            micStatus={micStatus}
            onToggleMic={handleToggleMic}
            onRequestAI={() =>
              addToast({ type: 'warning', title: 'Coming Soon', message: 'AI processing will be available in a future update.', duration: 4000 })
            }
            onSaveNote={handleSaveNote}
          />

          {/* Demo Input Bar (type to preview chalk text) */}
          <div className="demo-bar" role="search" aria-label="Demo: type text to preview on the board">
            <span className="demo-bar__label" aria-hidden="true">✏️ Preview text:</span>
            <input
              id="demo-input"
              className="demo-bar__input"
              type="text"
              value={boardText}
              onChange={handleDemoInput}
              placeholder="Type here to preview chalk writing on the board…"
              aria-label="Type text to preview on the blackboard"
              autoComplete="off"
              spellCheck="false"
            />
            <button
              id="demo-save-btn"
              className="btn btn--primary btn--sm"
              onClick={handleSaveNote}
              disabled={!boardText.trim()}
              aria-label="Save current board text as a note"
            >
              📌 Save
            </button>
          </div>

          {/* Saved Notes Panel */}
          <SavedNotes
            notes={savedNotes}
            onDelete={handleDeleteNote}
            onClearAll={handleClearNotes}
          />
        </div>
      </main>

      {/* ── Footer ── */}
      <footer className="app-footer" role="contentinfo">
        AI Smart Board &nbsp;·&nbsp; Digital Classroom &nbsp;·&nbsp;
        Built with React + Vite &nbsp;·&nbsp;
        <span style={{ opacity: 0.55 }}>Voice AI coming soon ✨</span>
      </footer>

      {/* ── Toast Notifications ── */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}
