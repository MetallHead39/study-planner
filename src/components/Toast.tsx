import React from 'react';
import { useTaskContext } from '../hooks/useTaskContext';
import './Toast.scss';

export const Toast: React.FC = () => {
  const { toast, dismissToast } = useTaskContext();

  if (!toast) return null;

  return (
    <div
      key={toast.id}
      className={`toast toast--${toast.type}`}
      role="status"
      aria-live="polite"
    >
      <div className="toast__content">
        <span className="toast__text">{toast.text}</span>
        <div className="toast__actions">
          <button
            type="button"
            className="toast__close-btn"
            onClick={dismissToast}
            aria-label="Закрити повідомлення"
          >
            ✕
          </button>
        </div>
      </div>
    </div>
  );
};
