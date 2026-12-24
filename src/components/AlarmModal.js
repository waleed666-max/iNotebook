import React, { useEffect } from 'react';
import { startAlarmLoop, stopAlarmLoop } from '../utils/alarmAudio';

const AlarmModal = ({ note, onDismiss, onSnooze }) => {
  useEffect(() => {
    if (!note) return;
    startAlarmLoop(note.reminderTone || 'chime');
    return () => stopAlarmLoop();
  }, [note]);

  if (!note) return null;

  return (
    <div
      className="alarm-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="alarmModalTitle"
    >
      <div className="alarm-dialog shadow-lg">
        <div className="alarm-pulse-icon mx-auto mb-3">
          <i className="fas fa-bell"></i>
        </div>
        <div className="eyebrow-label text-center mb-1">Note Reminder</div>
        <h4 id="alarmModalTitle" className="font-serif fw-bold text-center mb-2">
          {note.title}
        </h4>
        <p className="text-muted text-center small mb-3" style={{ whiteSpace: 'pre-line', maxHeight: '140px', overflowY: 'auto' }}>
          {note.description}
        </p>

        {note.reminderAt && (
          <div className="text-center font-mono text-muted mb-4" style={{ fontSize: '0.75rem' }}>
            <i className="far fa-clock me-1"></i>
            Scheduled for{' '}
            {new Date(note.reminderAt).toLocaleString('en-US', {
              month: 'short',
              day: 'numeric',
              hour: 'numeric',
              minute: '2-digit',
            })}
          </div>
        )}

        <div className="d-flex flex-column flex-sm-row gap-2">
          <button
            type="button"
            className="btn btn-outline-secondary rounded-pill flex-fill fw-semibold"
            onClick={() => {
              stopAlarmLoop();
              onSnooze(note, 10);
            }}
          >
            <i className="fas fa-redo me-1"></i>Snooze 10m
          </button>
          <button
            type="button"
            className="btn btn-editorial rounded-pill flex-fill fw-semibold"
            onClick={() => {
              stopAlarmLoop();
              onDismiss(note);
            }}
          >
            <i className="fas fa-check me-1"></i>Dismiss
          </button>
        </div>
      </div>

      <style>{`
        .alarm-backdrop {
          position: fixed;
          inset: 0;
          background: rgba(18, 17, 16, 0.7);
          backdrop-filter: blur(4px);
          z-index: 2050;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 16px;
        }
        .alarm-dialog {
          width: 100%;
          max-width: 400px;
          border-radius: 20px;
          background-color: var(--bg-surface);
          color: var(--text-primary);
          border: 1px solid var(--border-subtle);
          padding: 28px 24px 22px;
          animation: fadeSlideUp 0.28s cubic-bezier(0.22, 1, 0.36, 1) both;
        }
        .alarm-pulse-icon {
          width: 56px;
          height: 56px;
          border-radius: 50%;
          background-color: var(--accent);
          color: #ffffff;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.4rem;
          animation: alarmBellRing 1.1s ease-in-out infinite;
        }
        @keyframes alarmBellRing {
          0%, 100% { transform: rotate(0deg) scale(1); }
          15% { transform: rotate(14deg) scale(1.06); }
          30% { transform: rotate(-14deg) scale(1.06); }
          45% { transform: rotate(10deg); }
          60% { transform: rotate(-10deg); }
          75% { transform: rotate(0deg) scale(1); }
        }
      `}</style>
    </div>
  );
};

export default AlarmModal;
