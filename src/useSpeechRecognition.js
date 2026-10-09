import { useState, useRef, useEffect, useCallback } from 'react';

/**
 * useSpeechRecognition — Free English Speech-to-Text using browser Web Speech API.
 * Uses window.SpeechRecognition or window.webkitSpeechRecognition.
 * Recognition language: en-US.
 * No external APIs, no paid services, no secrets.
 *
 * Browser speech recognition communicates with the browser's online speech engine
 * (e.g. Google speech servers in Chrome) and requires an active internet connection.
 */
export function useSpeechRecognition({
  onTranscriptUpdate,
  onError,
  onInfo,
  onStart,
  onStop,
}) {
  const [micStatus, setMicStatus] = useState('idle'); // 'idle' | 'recording'
  const recognitionRef = useRef(null);
  const isIntentionalRecordingRef = useRef(false);
  const baselineTextRef = useRef('');
  const latestBoardTextRef = useRef('');

  // Keep latest text ref updated
  const updateLatestText = useCallback((text) => {
    latestBoardTextRef.current = typeof text === 'string' ? text : '';
  }, []);

  // Stop recognition properly
  const stopSpeaking = useCallback(() => {
    isIntentionalRecordingRef.current = false;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (err) {
        console.warn('Speech recognition stop notice:', err);
      }
      recognitionRef.current = null;
    }
    setMicStatus('idle');
    if (onStop) onStop();
  }, [onStop]);

  // Start speech recognition
  const startSpeaking = useCallback((currentText = '') => {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setMicStatus('idle');
      isIntentionalRecordingRef.current = false;
      if (onError) {
        onError({
          type: 'error',
          title: 'Browser Not Supported',
          message: 'Web Speech API is not supported in this browser. Please use Google Chrome or Microsoft Edge for speech recognition.',
          duration: 6000,
        });
      }
      return;
    }

    // Stop any running instance before starting
    if (recognitionRef.current) {
      try {
        recognitionRef.current.abort();
      } catch {}
      recognitionRef.current = null;
    }

    const baseline = typeof currentText === 'string' ? currentText : '';
    baselineTextRef.current = baseline;
    latestBoardTextRef.current = baseline;
    isIntentionalRecordingRef.current = true;

    try {
      const recognition = new SpeechRecognition();
      recognition.lang = 'en-US';
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setMicStatus('recording');
        if (onStart) onStart();
        if (onInfo) {
          onInfo({
            type: 'info',
            title: 'Speech Recognition Active (English)',
            message: 'Listening in English (en-US). Note: Browser speech recognition uses an online recognition service and may not work offline.',
            duration: 4500,
          });
        }
      };

      recognition.onresult = (event) => {
        let finalTranscripts = '';
        let interimTranscripts = '';

        for (let i = 0; i < event.results.length; i++) {
          const res = event.results[i];
          const transcript = res[0]?.transcript || '';
          if (res.isFinal) {
            finalTranscripts += (finalTranscripts ? ' ' : '') + transcript.trim();
          } else {
            interimTranscripts += (interimTranscripts ? ' ' : '') + transcript.trim();
          }
        }

        const sessionSpeech = [finalTranscripts, interimTranscripts]
          .filter(Boolean)
          .join(' ')
          .trim();

        if (sessionSpeech) {
          const base = baselineTextRef.current.trim();
          const combined = base
            ? `${base} ${sessionSpeech}`
            : sessionSpeech;

          latestBoardTextRef.current = combined;
          if (onTranscriptUpdate) {
            onTranscriptUpdate(combined);
          }
        }
      };

      recognition.onerror = (event) => {
        console.warn('Speech recognition error:', event.error);

        // 'no-speech' is non-fatal silence during continuous listening
        if (event.error === 'no-speech') {
          return;
        }

        // 'aborted' happens during intentional stop
        if (event.error === 'aborted') {
          return;
        }

        isIntentionalRecordingRef.current = false;
        setMicStatus('idle');
        recognitionRef.current = null;

        let errorTitle = 'Speech Recognition Failure';
        let errorMessage = 'An error occurred during speech recognition.';

        switch (event.error) {
          case 'not-allowed':
          case 'service-not-allowed':
            errorTitle = 'Microphone Permission Denied';
            errorMessage = 'Microphone access was denied. Please allow microphone access in your browser settings to speak onto the board.';
            break;
          case 'network':
            errorTitle = 'Network Error';
            errorMessage = 'Speech recognition requires an internet connection because browser speech recognition relies on an online service. It may not work offline.';
            break;
          case 'audio-capture':
            errorTitle = 'No Microphone Detected';
            errorMessage = 'No audio input microphone was detected on your computer or device.';
            break;
          case 'bad-grammar':
          case 'language-not-supported':
            errorTitle = 'Language Error';
            errorMessage = 'English (en-US) recognition is not supported or grammar is invalid.';
            break;
          default:
            errorMessage = `Speech recognition failed (${event.error || 'unknown'}). Please check your microphone and network connection.`;
            break;
        }

        if (onError) {
          onError({
            type: 'error',
            title: errorTitle,
            message: errorMessage,
            duration: 5000,
          });
        }
      };

      recognition.onend = () => {
        // If continuous recognition stopped automatically (silence timeout) but user is still speaking
        if (isIntentionalRecordingRef.current) {
          // Re-baseline with latest text to avoid losing or duplicating text
          baselineTextRef.current = latestBoardTextRef.current;
          try {
            recognition.start();
            return;
          } catch {
            // Cannot restart
          }
        }
        setMicStatus('idle');
        recognitionRef.current = null;
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (err) {
      console.error('Failed to start speech recognition:', err);
      isIntentionalRecordingRef.current = false;
      setMicStatus('idle');
      recognitionRef.current = null;
      if (onError) {
        onError({
          type: 'error',
          title: 'Speech Recognition Error',
          message: `Could not start speech recognition: ${err.message || 'Unknown error'}`,
          duration: 5000,
        });
      }
    }
  }, [onError, onInfo, onStart, onTranscriptUpdate]);

  // Cleanup on unmount or navigation
  useEffect(() => {
    return () => {
      isIntentionalRecordingRef.current = false;
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {}
        recognitionRef.current = null;
      }
    };
  }, []);

  return {
    micStatus,
    isRecording: micStatus === 'recording',
    startSpeaking,
    stopSpeaking,
    updateLatestText,
  };
}
