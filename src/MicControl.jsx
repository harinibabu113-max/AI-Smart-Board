import './MicControl.css';

const WAVE_BAR_COUNT = 8;
const WAVE_HEIGHTS_IDLE = [6, 10, 7, 12, 8, 11, 6, 9];

/**
 * MicControl — microphone button panel with waveform visualizer.
 * Voice recognition is NOT implemented here; this is UI-only.
 *
 * Props:
 *  - micStatus     : 'idle' | 'active' | 'recording'
 *  - onToggleMic   : () => void  — toggles recording (UI only for now)
 *  - onRequestAI   : () => void  — triggers AI processing (future)
 *  - onSaveNote    : () => void  — saves current note (future)
 */
export default function MicControl({
  micStatus = 'idle',
  onToggleMic,
  onRequestAI,
  onSaveNote,
}) {
  const isRecording = micStatus === 'recording';
  const isActive    = micStatus === 'active';

  const panelClass = [
    'mic-panel',
    isRecording ? 'mic-panel--recording' : '',
    isActive    ? 'mic-panel--active'    : '',
  ].filter(Boolean).join(' ');

  const waveClass = [
    'waveform',
    isRecording ? 'waveform--recording' : '',
    isActive    ? 'waveform--active'    : '',
  ].filter(Boolean).join(' ');

  const statusLabel =
    isRecording ? 'Recording' :
    isActive    ? 'Listening' :
                  'Standby';

  const micLabel =
    isRecording ? 'Stop Recording' :
    isActive    ? 'Listening…'     :
                  'Start Recording';

  const micHint =
    isRecording
      ? 'Tap to stop. AI will transcribe your speech onto the board.'
      : 'Tap the mic to start voice recognition. Speak clearly for best results.';

  return (
    <section
      className={panelClass}
      aria-label="Microphone control panel"
      role="region"
    >
      {/* ---- Mic Button ---- */}
      <div className={`mic-btn-wrapper ${isRecording ? 'mic-btn-wrapper--recording' : ''}`}>
        <div className="mic-btn-wrapper__ring" aria-hidden="true" />
        <button
          id="mic-toggle-btn"
          className={`mic-btn mic-btn--${isRecording ? 'recording' : 'idle'}`}
          onClick={onToggleMic}
          aria-label={micLabel}
          aria-pressed={isRecording}
          title={micLabel}
        >
          {isRecording ? '⏹' : '🎙️'}
        </button>
      </div>

      {/* ---- Status Info ---- */}
      <div className="mic-info">
        <span className={`mic-info__status mic-info__status--${micStatus}`}>
          {statusLabel}
        </span>
        <span className="mic-info__label">{micLabel}</span>
        <span className="mic-info__hint">{micHint}</span>
      </div>

      {/* ---- Waveform Visualizer ---- */}
      <div className={waveClass} aria-hidden="true">
        {WAVE_HEIGHTS_IDLE.map((h, i) => (
          <div
            key={i}
            className="waveform__bar"
            style={{ height: `${h}px` }}
          />
        ))}
      </div>

      {/* ---- Quick Actions ---- */}
      <div className="mic-panel__actions">
        <button
          id="ai-process-btn"
          className="btn btn--primary btn--sm"
          onClick={onRequestAI}
          disabled
          aria-label="Ask AI to process and summarise (coming soon)"
          title="AI processing – coming soon"
        >
          ✨ AI Summarise
        </button>
        <button
          id="save-note-btn"
          className="btn btn--ghost btn--sm"
          onClick={onSaveNote}
          disabled
          aria-label="Save note (coming soon)"
          title="Save note – coming soon"
        >
          📌 Save Note
        </button>
      </div>
    </section>
  );
}
