import { useState, useCallback, useEffect } from 'react';

import LandingPage    from './LandingPage';
import AuthPage       from './AuthPage';
import AppShell       from './AppShell';
import ToastContainer from './Toast';
import { useSpeechRecognition } from './useSpeechRecognition';
import { cleanStudyNotes } from './formatNotes';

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

  // Multi-page board document state
  const [pages, setPages] = useState(() => {
    try {
      const stored = localStorage.getItem('smartboard_board_pages');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
      const legacyText = localStorage.getItem('smartboard_board_text');
      return [{ id: 'page-1', text: legacyText || '', canvasData: '' }];
    } catch {
      return [{ id: 'page-1', text: '', canvasData: '' }];
    }
  });
  const [currentPageIndex, setCurrentPageIndex] = useState(0);

  const [savedNotes, setSavedNotes] = useState(() => {
    try {
      const stored = localStorage.getItem('smartboard_saved_notes');
      return stored ? JSON.parse(stored) : DEFAULT_NOTES;
    } catch {
      return DEFAULT_NOTES;
    }
  });

  const [toasts, setToasts] = useState([]);

  /* ---- Toast helpers ---- */
  const addToast = useCallback((opts) => {
    const id = uid();
    setToasts(prev => [...prev, { id, ...opts }]);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  // Web Speech API transcript callback
  const handleTranscriptUpdate = useCallback((newText) => {
    setPages(prev => {
      const updated = [...prev];
      if (updated[currentPageIndex]) {
        updated[currentPageIndex] = {
          ...updated[currentPageIndex],
          text: newText,
        };
      }
      return updated;
    });
  }, [currentPageIndex]);

  // Free English Speech-to-Text via Web Speech API
  const {
    micStatus,
    isRecording,
    startSpeaking,
    stopSpeaking,
    updateLatestText,
  } = useSpeechRecognition({
    onTranscriptUpdate: handleTranscriptUpdate,
    onError: addToast,
    onInfo: addToast,
  });

  // Sync board pages and legacy text to localStorage
  useEffect(() => {
    try {
      localStorage.setItem('smartboard_saved_notes', JSON.stringify(savedNotes));
    } catch (err) {
      console.error('Failed to sync notes to localStorage', err);
    }
  }, [savedNotes]);

  useEffect(() => {
    try {
      localStorage.setItem('smartboard_board_pages', JSON.stringify(pages));
      const currentText = pages[currentPageIndex]?.text || '';
      localStorage.setItem('smartboard_board_text', currentText);
    } catch (err) {
      console.error('Failed to sync board pages to localStorage', err);
    }
  }, [pages, currentPageIndex]);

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
    stopSpeaking();
    setCurrentUser(null);
    setPage('landing');
    addToast({ type: 'info', message: 'You have been signed out.', duration: 2500 });
  }, [addToast, stopSpeaking]);

  /* ---- Theme ---- */
  const handleToggleTheme = useCallback(() => {
    setTheme(t => {
      const next = t === 'dark' ? 'light' : 'dark';
      addToast({ type: 'info', message: `Switched to ${next} mode.`, duration: 2000 });
      return next;
    });
  }, [addToast]);

  /* ---- Board Text Setter for Active Page ---- */
  const handleSetBoardText = useCallback((text) => {
    updateLatestText(text);
    setPages(prev => {
      const copy = [...prev];
      if (copy[currentPageIndex]) {
        copy[currentPageIndex] = {
          ...copy[currentPageIndex],
          text,
        };
      }
      return copy;
    });
  }, [currentPageIndex, updateLatestText]);

  /* ---- Web Speech API Handlers (Teacher only) ---- */
  const handleStartSpeaking = useCallback(() => {
    if (currentUser?.role === 'student') return;
    const currentText = pages[currentPageIndex]?.text || '';
    startSpeaking(currentText);
  }, [currentUser, pages, currentPageIndex, startSpeaking]);

  const handleStopSpeaking = useCallback(() => {
    stopSpeaking();
    addToast({ type: 'info', message: 'Speech recognition stopped.', duration: 2000 });
  }, [stopSpeaking, addToast]);

  const handleToggleMic = useCallback(() => {
    if (isRecording) {
      handleStopSpeaking();
    } else {
      handleStartSpeaking();
    }
  }, [isRecording, handleStopSpeaking, handleStartSpeaking]);

  /* ---- Multi-Page Operations within One Document ---- */
  const handleAddPage = useCallback(() => {
    if (currentUser?.role === 'student') return;
    if (isRecording) stopSpeaking();
    const newPage = {
      id: `page-${Date.now()}`,
      text: '',
      canvasData: '',
    };
    setPages(prev => {
      const nextPages = [...prev, newPage];
      setCurrentPageIndex(nextPages.length - 1);
      return nextPages;
    });
    addToast({
      type: 'info',
      title: 'Blank Page Created',
      message: `Created page ${pages.length + 1} of ${pages.length + 1} inside this board document.`,
      duration: 2500,
    });
  }, [currentUser, isRecording, stopSpeaking, pages.length, addToast]);

  const handlePrevPage = useCallback(() => {
    if (isRecording) stopSpeaking();
    setCurrentPageIndex(idx => Math.max(0, idx - 1));
  }, [isRecording, stopSpeaking]);

  const handleNextPage = useCallback(() => {
    if (isRecording) stopSpeaking();
    setCurrentPageIndex(idx => Math.min(pages.length - 1, idx + 1));
  }, [isRecording, stopSpeaking, pages.length]);

  const handleUpdateCanvas = useCallback((canvasData) => {
    setPages(prev => {
      const copy = [...prev];
      if (copy[currentPageIndex]) {
        copy[currentPageIndex] = {
          ...copy[currentPageIndex],
          canvasData,
        };
      }
      return copy;
    });
  }, [currentPageIndex]);

  /* ---- Board actions (Teacher only) ---- */
  const handleClearBoard = useCallback(() => {
    if (currentUser?.role === 'student') return;
    setPages(prev => {
      const copy = [...prev];
      if (copy[currentPageIndex]) {
        copy[currentPageIndex] = {
          ...copy[currentPageIndex],
          text: '',
          canvasData: '',
        };
      }
      return copy;
    });
    addToast({ type: 'info', message: `Page ${currentPageIndex + 1} cleared.`, duration: 2000 });
  }, [currentUser, currentPageIndex, addToast]);

  /* ---- Save Document (Preserves every page together) ---- */
  /* ---- Replace Board Content with AI Summary ---- */
  const handleReplaceBoardWithSummary = useCallback((summaryText) => {
    const cleanText = cleanStudyNotes(summaryText);
    updateLatestText(cleanText);
    setPages(prev => prev.map((boardPage, index) => (
      index === currentPageIndex
        ? { ...boardPage, text: cleanText }
        : boardPage
    )));
  }, [currentPageIndex, updateLatestText]);

  /* ---- Save Document (Preserves every page together) ---- */
  const handleSaveDocument = useCallback((currentBoardText) => {
    if (currentUser?.role === 'student') return;
    const currentPages = pages.map((boardPage, index) => (
      index === currentPageIndex && typeof currentBoardText === 'string'
        ? { ...boardPage, text: currentBoardText }
        : boardPage
    ));
    const hasAnyContent = currentPages.some(
      p => (p.text && p.text.trim().length > 0) || (p.canvasData && p.canvasData.length > 50)
    );
    if (!hasAnyContent) {
      addToast({
        type: 'warning',
        title: 'Empty Document',
        message: 'The board document has no content to save. Write or draw something first.',
        duration: 3000,
      });
      return;
    }

    const firstLine = (currentPages[0]?.text || '').trim().split('\n')[0].replace(/^[•\-\*]\s*/, '').slice(0, 42).trim();
    const docTitle = firstLine ? firstLine : `Board Document (${currentPages.length} page${currentPages.length > 1 ? 's' : ''})`;
    const combinedText = currentPages
      .map((p, i) => (pages.length > 1 ? `[Page ${i + 1}]\n${p.text}` : p.text))
      .filter(Boolean)
      .join('\n\n');

    const cleanText = cleanStudyNotes(combinedText);

    const newDoc = {
      id: uid(),
      title: docTitle,
      text: cleanText || 'Visual board content',
      pages: JSON.parse(JSON.stringify(currentPages)),
      savedAt: Date.now(),
    };

    setSavedNotes(prev => [newDoc, ...prev]);
    addToast({
      type: 'success',
      title: 'Document Saved',
      message: `Preserved all ${currentPages.length} page${currentPages.length > 1 ? 's' : ''} together in Saved Notes.`,
      duration: 3500,
    });
  }, [currentUser, pages, currentPageIndex, addToast]);

  const handleSaveSummary = useCallback((summary) => {
    if (currentUser?.role === 'student') return;
    const savedAt = Date.now();
    const cleanText = cleanStudyNotes(summary);
    const firstLine = cleanText.split('\n')[0].replace(/^[•\-\*]\s*/, '').slice(0, 42).trim();
    setSavedNotes(prev => [{
      id: uid(),
      title: firstLine ? `AI Summary — ${firstLine}` : `AI Summary — ${new Date(savedAt).toLocaleDateString()}`,
      text: cleanText,
      savedAt,
    }, ...prev]);
    addToast({
      type: 'success',
      title: 'Summary Saved',
      message: 'The AI summary was added to Saved Notes.',
      duration: 3000,
    });
  }, [currentUser, addToast]);

  /* ---- Load Document (Restores all pages and their content) ---- */
  const handleLoadBoardDocument = useCallback((doc) => {
    if (isRecording) stopSpeaking();
    if (doc.pages && Array.isArray(doc.pages) && doc.pages.length > 0) {
      setPages(JSON.parse(JSON.stringify(doc.pages)));
      setCurrentPageIndex(0);
    } else if (doc.text) {
      setPages([{ id: 'page-1', text: doc.text, canvasData: '' }]);
      setCurrentPageIndex(0);
    }
    setPage('board');
    addToast({
      type: 'info',
      title: 'Document Restored',
      message: `Restored board document with ${doc.pages ? doc.pages.length : 1} page${(doc.pages ? doc.pages.length : 1) > 1 ? 's' : ''}.`,
      duration: 3000,
    });
  }, [isRecording, stopSpeaking, addToast]);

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
          pages={pages}
          currentPageIndex={currentPageIndex}
          currentPage={currentPageIndex + 1}
          totalPages={pages.length}
          boardText={pages[currentPageIndex]?.text || ''}
          setBoardText={handleSetBoardText}
          onReplaceBoardWithSummary={handleReplaceBoardWithSummary}
          canvasData={pages[currentPageIndex]?.canvasData || ''}
          onUpdateCanvas={handleUpdateCanvas}
          onAddPage={handleAddPage}
          onPrevPage={handlePrevPage}
          onNextPage={handleNextPage}
          onLoadBoardDocument={handleLoadBoardDocument}
          micStatus={micStatus}
          isRecording={isRecording}
          onStartMic={handleStartSpeaking}
          onStopMic={handleStopSpeaking}
          onToggleMic={handleToggleMic}
          theme={theme}
          onToggleTheme={handleToggleTheme}
          onClear={handleClearBoard}
          onSaveNote={handleSaveDocument}
          onSaveSummary={handleSaveSummary}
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
