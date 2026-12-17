import { createContext, useCallback, useContext, useRef, useState } from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';

// Short pop-up messages in the bottom-right corner, e.g. "Added to cart".
// Any component can call:  const { showToast } = useToast();
//                          showToast('Product saved');            // success
//                          showToast('Could not save', 'error');  // error
// Each message disappears by itself after a few seconds.
const ToastContext = createContext(null);

const TOAST_DURATION = 3000; // ms

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(1);

  const removeToast = useCallback((id) => {
    setToasts((list) => list.filter((t) => t.id !== id));
  }, []);

  // useCallback keeps the same function between renders, so pages can use
  // showToast inside useEffect without it running again and again
  const showToast = useCallback(
    (message, type = 'success') => {
      const id = nextId.current++;
      // keep at most 3 on screen
      setToasts((list) => [...list.slice(-2), { id, message, type }]);
      setTimeout(() => removeToast(id), TOAST_DURATION);
    },
    [removeToast]
  );

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}

      {/* aria-live: screen readers read new messages out loud */}
      <div aria-live="polite" className="pointer-events-none fixed bottom-6 right-6 z-[60] flex flex-col items-end gap-2">
        {toasts.map((toast) => {
          const isError = toast.type === 'error';
          const Icon = isError ? AlertCircle : CheckCircle2;
          return (
            <div
              key={toast.id}
              role="status"
              className={`toast-in pointer-events-auto flex min-w-[260px] max-w-[380px] items-center gap-3 px-[18px] py-[14px] text-[14px] text-white shadow-[0_12px_32px_rgba(0,0,0,.18)] ${
                isError ? 'bg-danger' : 'bg-ink'
              }`}
            >
              <Icon size={18} strokeWidth={1.8} className={isError ? 'text-white' : 'text-gold-light'} aria-hidden="true" />
              <span className="flex-1">{toast.message}</span>
              <button
                type="button"
                onClick={() => removeToast(toast.id)}
                aria-label="Dismiss"
                className="text-stone hover:text-white"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
}

export const useToast = () => useContext(ToastContext);
