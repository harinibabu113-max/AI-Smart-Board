import { useState, useCallback } from 'react';

import LandingPage   from './LandingPage';
import Dashboard     from './Dashboard';
import BoardPage     from './BoardPage';
import ToastContainer from './Toast';

/* Unique ID helper */
const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

/**
 * App — root component and page controller.
 *
 * Page state: 'landing' | 'dashboard' | 'board'
 *
 * Global state:
 *  - theme      : 'dark' | 'light'
 *  - micStatus  : 'idle' | 'recording'
 *  - boardText  : string
 *  - savedNotes : Array<{ id, text, savedAt }>
 *  - toasts     : Array<{ id, type, title?, message, duration? }>
 */
export default function App() {
  const [page,       setPage]       = useState('landing');
  const [theme,      setTheme]      = useState('dark');
  const [micStatus,  setMicStatus]  = useState('idle');
  const [boardText,  setBoardText]  = useState('');
  const [savedNotes, setSavedNotes] = useState([]);
  const [toasts,     setToasts]     = useState([]);

  /* ---- Toast helpers ---- */
  const addToast = useCallback((opts) => {
    const id = uid();
    setToasts(prev => [...prev, { id, ...opts }]);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  /* ---- Navigation ---- */
  const goToLanding   = useCallback(() => setPage('landing'),   []);
  const goToDashboard = useCallback(() => setPage('dashboard'), []);
  const goToBoard     = useCallback(() => setPage('board'),     []);

  /* ---- Theme ---- */
  const handleToggleTheme = useCallback(() => {
    setTheme(t => {
      const next = t === 'dark' ? 'light' : 'dark';
      addToast({ type: 'info', message: `Switched to ${next} board.`, duration: 2000 });
      return next;
    });
  }, [addToast]);

  /* ---- Mic toggle (UI only) ---- */
  const handleToggleMic = useCallback(() => {
    setMicStatus(prev => {
      if (prev === 'idle') {
        addToast({
          type: 'info',
          title: 'Voice Recognition',
          message: 'Microphone is ready. Voice transcription will be available soon.',
          duration: 4000,
        });
        return 'recording';
      }
      addToast({ type: 'info', message: 'Recording stopped.', duration: 2500 });
      return 'idle';
    });
  }, [addToast]);

  /* ---- Board actions ---- */
  const handleClearBoard = useCallback(() => {
    setBoardText('');
    addToast({ type: 'info', message: 'Board erased.', duration: 2000 });
  }, [addToast]);

  /* ---- Saved Notes ---- */
  const handleSaveNote = useCallback(() => {
    if (!boardText.trim()) return;
    setSavedNotes(prev => [
      { id: uid(), text: boardText.trim(), savedAt: Date.now() },
      ...prev,
    ]);
    addToast({ type: 'success', title: 'Note Saved', message: 'Your note has been saved to the dashboard.', duration: 3000 });
  }, [boardText, addToast]);

  const handleDeleteNote = useCallback((id) => {
    setSavedNotes(prev => prev.filter(n => n.id !== id));
  }, []);

  const handleClearNotes = useCallback(() => {
    setSavedNotes([]);
    addToast({ type: 'info', message: 'All notes cleared.', duration: 2000 });
  }, [addToast]);

  /* ---- AI Tools placeholder ---- */
  const handleRequestAI = useCallback(() => {
    addToast({
      type: 'warning',
      title: 'Coming Soon',
      message: 'AI summarisation will be available in a future update.',
      duration: 4000,
    });
  }, [addToast]);

  /* ---- Render page ---- */
  return (
    <>
      {page === 'landing' && (
        <LandingPage
          onEnter={goToDashboard}
        />
      )}

      {page === 'dashboard' && (
        <Dashboard
          savedNotes={savedNotes}
          onNewBoard={goToBoard}
          onDeleteNote={handleDeleteNote}
          onClearNotes={handleClearNotes}
          onRequestAI={handleRequestAI}
        />
      )}

      {page === 'board' && (
        <BoardPage
          boardText={boardText}
          setBoardText={setBoardText}
          micStatus={micStatus}
          theme={theme}
          onToggleMic={handleToggleMic}
          onToggleTheme={handleToggleTheme}
          onClear={handleClearBoard}
          onSaveNote={handleSaveNote}
          onGoBack={goToDashboard}
        />
      )}

      {/* Toast notifications are global across all pages */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}
