import { ToastItem } from '../types';

interface ToastContainerProps {
  toasts: ToastItem[];
}

export function ToastContainer({ toasts }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  const styles: Record<ToastItem['type'], string> = {
    success: 'bg-emerald-700 text-white border-emerald-600',
    error: 'bg-rose-700 text-white border-rose-600',
    info: 'bg-slate-800 text-white border-slate-700',
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`pointer-events-auto px-4 py-3 rounded-xl shadow-lg border text-xs font-medium flex items-center gap-2 transition-all duration-200 ${styles[toast.type]}`}
        >
          <span>{toast.message}</span>
        </div>
      ))}
    </div>
  );
}
