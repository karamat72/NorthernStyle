import { CheckCircle2, Info, X, AlertCircle } from 'lucide-react';
import { useStore } from '../../context/StoreContext';

export function ToastHost() {
  const { toasts, dismissToast } = useStore();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2 w-full max-w-xs px-4 sm:px-0 pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm font-medium shadow-xl border ${
            toast.tone === 'error'
              ? 'bg-[#2A1315] text-red-100 border-red-500/30'
              : toast.tone === 'info'
                ? 'bg-[#151519] text-neutral-100 border-white/15'
                : 'bg-[#0E0E12] text-[#F8F3E4] border-[#D4AF37]/40'
          }`}
        >
          {toast.tone === 'error' ? (
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
          ) : toast.tone === 'info' ? (
            <Info className="w-4 h-4 text-neutral-300 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-[#E0B84C] shrink-0" />
          )}
          <span className="flex-1 text-xs leading-snug">{toast.text}</span>
          <button
            type="button"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
            className="text-neutral-400 hover:text-white"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
