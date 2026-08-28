import { useState, useEffect } from 'react';
import './Toast.css';

/* ---- SVG Icon components for each toast type ---- */
function IconSuccess() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15" aria-hidden="true">
      <circle cx="8" cy="8" r="7" />
      <path d="M5 8.5l2 2 4-4" />
    </svg>
  );
}
function IconError() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15" aria-hidden="true">
      <circle cx="8" cy="8" r="7" />
      <path d="M5.5 5.5l5 5M10.5 5.5l-5 5" />
    </svg>
  );
}
function IconInfo() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15" aria-hidden="true">
      <circle cx="8" cy="8" r="7" />
      <path d="M8 7v4M8 5.5v.5" />
    </svg>
  );
}
function IconWarning() {
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" width="15" height="15" aria-hidden="true">
      <path d="M8 2L1.5 13.5h13L8 2z" />
      <path d="M8 6v4M8 11.5v.5" />
    </svg>
  );
}

const ICONS = {
  success: <IconSuccess />,
  error:   <IconError />,
  info:    <IconInfo />,
  warning: <IconWarning />,
};

/**
 * ToastItem — single animated notification.
 */
function ToastItem({ toast, onDismiss }) {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setExiting(true);
      setTimeout(() => onDismiss(toast.id), 280);
    }, toast.duration ?? 4000);
    return () => clearTimeout(timer);
  }, [toast, onDismiss]);

  const handleClose = () => {
    setExiting(true);
    setTimeout(() => onDismiss(toast.id), 280);
  };

  return (
    <div
      className={`toast toast--${toast.type ?? 'info'} ${exiting ? 'toast--exiting' : ''}`}
      role="alert"
      aria-live="assertive"
      aria-atomic="true"
    >
      <span className="toast__icon" aria-hidden="true">
        {ICONS[toast.type] ?? ICONS.info}
      </span>
      <div className="toast__body">
        {toast.title && <div className="toast__title">{toast.title}</div>}
        <div className="toast__message">{toast.message}</div>
      </div>
      <button
        className="toast__close"
        onClick={handleClose}
        aria-label="Dismiss notification"
      >
        <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2" width="10" height="10" aria-hidden="true">
          <path d="M1 1l10 10M11 1L1 11" />
        </svg>
      </button>
    </div>
  );
}

/**
 * ToastContainer — renders all active toasts.
 *
 * Props:
 *  - toasts   : Array<{ id, type, title?, message, duration? }>
 *  - onDismiss: (id) => void
 */
export default function ToastContainer({ toasts = [], onDismiss }) {
  if (toasts.length === 0) return null;

  return (
    <div className="toast-container" aria-label="Notifications">
      {toasts.map(t => (
        <ToastItem key={t.id} toast={t} onDismiss={onDismiss} />
      ))}
    </div>
  );
}
