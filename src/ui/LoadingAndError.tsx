import { AlertTriangle, Compass } from 'lucide-react';

export function LoadingOverlay() {
  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#1B1916]"
      role="status"
      aria-live="polite"
    >
      <div className="flex h-12 w-12 items-center justify-center rounded border border-[#D1B66E]/40 bg-[#24221E] text-[#D1B66E]">
        <Compass className="h-6 w-6 animate-spin" />
      </div>
      <p className="mt-4 font-display text-xl tracking-[0.22em] text-[#F5EFE2]">
        CHRONOS
      </p>
      <p className="mt-1 text-xs text-[#9A8B74]">
        Sculpting historical relief & archival records…
      </p>
    </div>
  );
}

export function ErrorOverlay({
  message,
  onRetry,
}: {
  message: string;
  onRetry: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1B1916] p-6"
      role="alert"
    >
      <div className="max-w-md rounded-lg border border-[#98664A]/45 bg-[#24221E] p-6 text-center">
        <AlertTriangle className="mx-auto h-8 w-8 text-[#C47A56]" />
        <h2 className="mt-3 font-display text-xl font-semibold text-[#F5EFE2]">
          Dataset Initialization Failed
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-[#B8A17B]">{message}</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 rounded border border-[#D1B66E]/45 bg-[#2E2A23] px-4 py-2 text-xs font-medium text-[#E8D292] transition hover:bg-[#383329]"
        >
          Retry Loading
        </button>
      </div>
    </div>
  );
}
