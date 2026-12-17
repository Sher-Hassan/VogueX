import { useEffect, useRef } from 'react';
import { Trash2 } from 'lucide-react';

// "Are you sure?" pop-up used before deleting a product.
// The page decides what happens in onConfirm; busy disables the buttons
// while the request is running.
export default function ConfirmDialog({ title, message, confirmLabel, onConfirm, onCancel, busy = false, error = '' }) {
  const cancelButton = useRef(null);

  // Focus "Cancel" (the safe choice) when the dialog opens
  useEffect(() => {
    cancelButton.current?.focus();
  }, []);

  // Close with the Escape key
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && !busy) onCancel();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [busy, onCancel]);

  return (
    // clicking the dark background also cancels
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(26,24,22,.45)] p-6"
      onClick={() => !busy && onCancel()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="flex w-[440px] flex-col gap-4 rounded-[10px] bg-white p-7 shadow-[0_24px_60px_rgba(0,0,0,.2)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F6E1DE] text-danger">
          <Trash2 size={24} strokeWidth={1.6} aria-hidden="true" />
        </div>
        <h2 className="text-[20px] font-semibold">{title}</h2>
        <p className="text-[14.5px] leading-[1.55] text-body">{message}</p>
        {error && <p className="text-[13.5px] text-danger">{error}</p>}
        <div className="mt-[6px] flex justify-end gap-[10px]">
          <button
            ref={cancelButton}
            type="button"
            onClick={onCancel}
            disabled={busy}
            className="btn-admin-outline h-11 px-[18px] text-[14px] font-medium"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={busy}
            className="h-11 rounded-md bg-danger px-[18px] text-[14px] font-semibold text-white hover:bg-[#86231B] disabled:opacity-60"
          >
            {busy ? 'Deleting…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
