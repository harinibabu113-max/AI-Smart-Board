import { useState, useCallback, useEffect } from 'react';

import LandingPage    from './LandingPage';
import AuthPage       from './AuthPage';
import AppShell       from './AppShell';
import ToastContainer from './Toast';

/* Unique ID helper */
const uid = () => `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

const DEFAULT_NOTES = [
  {
    id: 'note-sample-1',
    text: 'Photosynthesis equation: 6CO₂ + 6H₂O + light energy → C₆H₁₂O₆ + 6O₂. Light reactions occur in the thylakoid membrane.',
    savedAt: Date.now() - 1000 * 60 * 45,
  },
  {
    id: 'note-sample-2',
    text: 'Newton’s Second Law: Force = Mass × Acceleration (F = ma). Direct relationship between net force and rate of acceleration.',
    savedAt: Date.now() - 1000 * 60 * 120,
  },
];

/**
 * App — root component and page controller.
 *
 * Page state: 'landing' | 'auth' | 'teacher-login' | 'dashboard' | 'board'
 */
export default function App() {
  const [page, setPage] = useState('landing');
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'signup'
  const [authRole, setAuthRole] = useState('teacher'); // 'teacher' | 'student'

  // User state
  const [currentUser, setCurrentUser] = useState(() => {
    try {
      const stored = localStorage.getItem('smartboard_active_user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const [theme, setTheme] = useState('dark');
  const [micStatus, setMicStatus] = useState('idle');
  const [boardText, setBoardText] = useState(() => {
    try {
      return localStorage.getItem('smartboard_board_text') || '';
    } catch {
      return '';
    }
  });

  const [savedNotes, setSavedNotes] = useState(() => {
    try {
      const stored = localStorage.getItem('smartboard_saved_notes');
      return stored ? JSON.parse(stored) : DEFAULT_NOTES;
    } catch {
      return DEFAULT_NOTES;
    }
  });

  const [toasts, setToasts] = useState([]);

  // Sync board text and notes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('smartboard_saved_notes', JSON.stringify(savedNotes));
    } catch (err) {
      console.error('Failed to sync notes to localStorage', err);
    }
  }, [savedNotes]);

  useEffect(() => {
    try {
      localStorage.setItem('smartboard_board_text', boardText);
    } catch (err) {
      console.error('Failed to sync board text to localStorage', err);
    }
  }, [boardText]);

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem('smartboard_active_user', JSON.stringify(currentUser));
      } else {
        localStorage.removeItem('smartboard_active_user');
      }
    } catch (err) {
      console.error('Failed to sync active user to localStorage', err);
    }
  }, [currentUser]);

  /* ---- Toast helpers ---- */
  const addToast = useCallback((opts) => {
    const id = uid();
    setToasts(prev => [...prev, { id, ...opts }]);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  /* ---- Navigation ---- */
  const goToLanding = useCallback(() => setPage('landing'), []);
  const goToBoard   = useCallback(() => setPage('board'),   []);

  const handleEnterLogin = useCallback(() => {
    setAuthMode('login');
    setAuthRole('teacher');
    setPage('auth');
  }, []);

  const handleEnterSignUp = useCallback(() => {
    setAuthMode('signup');
    setAuthRole('teacher');
    setPage('auth');
  }, []);

  const handleSelectRole = useCallback((mode, role) => {
    setAuthMode(mode);
    setAuthRole(role);
    setPage('auth');
  }, []);

  /* ---- User Auth Success ---- */
  const handleAuthSuccess = useCallback((user) => {
    const userObj = typeof user === 'string'
      ? { email: user, name: 'Educator', role: 'teacher' }
      : user;

    setCurrentUser(userObj);
    goToBoard();

    const roleName = userObj.role === 'student' ? 'Student' : 'Educator';
    addToast({
      type: 'success',
      title: `${roleName} Session Active`,
      message: `Welcome, ${userObj.name || userObj.email}. ${
        userObj.role === 'student'
          ? 'You can view notes and take quizzes.'
          : 'Your smart board session is ready.'
      }`,
      duration: 4000,
    });
  }, [goToBoard, addToast]);

  const handleLogout = useCallback(() => {
    setCurrentUser(null);
    setMicStatus('idle');
    setPage('landing');
    addToast({ type: 'info', message: 'You have been signed out.', duration: 2500 });
  }, [addToast]);

  /* ---- Theme ---- */
  const handleToggleTheme = useCallback(() => {
    setTheme(t => {
      const next = t === 'dark' ? 'light' : 'dark';
      addToast({ type: 'info', message: `Switched to ${next} mode.`, duration: 2000 });
      return next;
    });
  }, [addToast]);

  /* ---- Mic toggle (Teacher only) ---- */
  const handleToggleMic = useCallback(() => {
    if (currentUser?.role === 'student') return;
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
  }, [addToast, currentUser]);

  /* ---- Board actions (Teacher only) ---- */
  const handleClearBoard = useCallback(() => {
    if (currentUser?.role === 'student') return;
    setBoardText('');
    addToast({ type: 'info', message: 'Board erased.', duration: 2000 });
  }, [addToast, currentUser]);

  /* ---- Saved Notes ---- */
  const handleSaveNote = useCallback(() => {
    if (currentUser?.role === 'student') return;
    if (!boardText.trim()) return;
    setSavedNotes(prev => [
      { id: uid(), text: boardText.trim(), savedAt: Date.now() },
      ...prev,
    ]);
    addToast({ type: 'success', title: 'Note Saved', message: 'Note saved to the repository.', duration: 3000 });
  }, [boardText, addToast, currentUser]);

  const handleDeleteNote = useCallback((id) => {
    if (currentUser?.role === 'student') return;
    setSavedNotes(prev => prev.filter(n => n.id !== id));
  }, [currentUser]);

  const handleClearNotes = useCallback(() => {
    if (currentUser?.role === 'student') return;
    setSavedNotes([]);
    addToast({ type: 'info', message: 'All notes cleared.', duration: 2000 });
  }, [addToast, currentUser]);

  /* ---- Render page ---- */
  return (
    <>
      {page === 'landing' && (
        <LandingPage
          onEnterLogin={handleEnterLogin}
          onEnterSignUp={handleEnterSignUp}
          onSelectRole={handleSelectRole}
        />
      )}

      {(page === 'auth' || page === 'teacher-login') && (
        <AuthPage
          initialMode={authMode}
          initialRole={authRole}
          onLoginSuccess={handleAuthSuccess}
          onBack={goToLanding}
        />
      )}

      {(page === 'board' || page === 'dashboard' || page === 'app') && (
        <AppShell
          boardText={boardText}
          setBoardText={setBoardText}
          micStatus={micStatus}
          theme={theme}
          onToggleMic={handleToggleMic}
          onToggleTheme={handleToggleTheme}
          onClear={handleClearBoard}
          onSaveNote={handleSaveNote}
          savedNotes={savedNotes}
          onDeleteNote={handleDeleteNote}
          onClearNotes={handleClearNotes}
          currentUser={currentUser}
          teacherEmail={currentUser?.email}
          onLogout={handleLogout}
          initialSection={page === 'dashboard' ? 'overview' : 'board'}
        />
      )}

      {/* Toast notifications are global across all pages */}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </>
  );
}
