import { AlertCircle, Loader2, SearchX } from "lucide-react";

export function LoadingState({ label = "Memuat data..." }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-center justify-center gap-2 py-10 text-sm font-medium text-slate-500"
    >
      <Loader2 aria-hidden="true" size={18} className="animate-spin" />
      <span>{label}</span>
    </div>
  );
}

export function EmptyState({ title = "Belum ada data", description, action }) {
  return (
    <div className="flex flex-col items-center px-6 py-12 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-400">
        <SearchX aria-hidden="true" size={22} />
      </div>
      <p className="text-sm font-bold text-slate-800">{title}</p>
      {description && (
        <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-500">
          {description}
        </p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({
  title = "Gagal memuat data",
  description = "Periksa koneksi Anda lalu coba kembali.",
  onRetry,
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center px-6 py-10 text-center"
    >
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full border border-rose-200 bg-rose-50 text-rose-600">
        <AlertCircle aria-hidden="true" size={22} />
      </div>
      <p className="text-sm font-bold text-slate-800">{title}</p>
      <p className="mt-1 max-w-md text-xs leading-relaxed text-slate-500">
        {description}
      </p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-5 rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800"
        >
          Coba Lagi
        </button>
      )}
    </div>
  );
}
