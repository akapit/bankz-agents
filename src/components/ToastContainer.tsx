import { useToast } from '../contexts/ToastContext';

export function ToastContainer() {
  const { toasts, removeToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed top-4 right-4 z-50 flex flex-col gap-2"
      role="region"
      aria-label="Notifications"
      aria-live="polite"
    >
      {toasts.map(toast => (
        <div
          key={toast.id}
          className={`
            min-w-[300px] max-w-md rounded-lg shadow-lg p-4 flex items-start gap-3
            animate-[slideIn_0.2s_ease-out]
            ${toast.type === 'success' ? 'bg-green-50 text-green-900 border border-green-200' : ''}
            ${toast.type === 'error' ? 'bg-red-50 text-red-900 border border-red-200' : ''}
            ${toast.type === 'warning' ? 'bg-yellow-50 text-yellow-900 border border-yellow-200' : ''}
            ${toast.type === 'info' ? 'bg-blue-50 text-blue-900 border border-blue-200' : ''}
          `}
          role="alert"
        >
          <div className="flex-1 text-sm">{toast.message}</div>
          <button
            onClick={() => removeToast(toast.id)}
            className="text-current opacity-50 hover:opacity-100 transition-opacity focus:outline-none focus:ring-2 focus:ring-current rounded"
            aria-label="Close notification"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
      ))}
    </div>
  );
}
