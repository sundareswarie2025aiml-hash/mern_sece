import { AlertCircleIcon, CheckCircleIcon, CloseIcon } from './Icons';

export default function ToastContainer({ toasts, onDismiss }) {
  if (toasts.length === 0) return null;

  return (
    <div className="toast-stack" aria-live="polite" aria-atomic="true">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`toast toast--${toast.type || 'success'}`}
          role="status"
        >
          <span className="toast__icon">
            {toast.type === 'error' ? (
              <AlertCircleIcon size={18} />
            ) : (
              <CheckCircleIcon size={18} />
            )}
          </span>
          <span className="toast__message">{toast.message}</span>
          <button
            type="button"
            className="toast__close"
            onClick={() => onDismiss(toast.id)}
            aria-label="Dismiss notification"
          >
            <CloseIcon size={14} />
          </button>
        </div>
      ))}
    </div>
  );
}
