import { FiAlertCircle } from "react-icons/fi";

export default function ErrorBanner({ message, onRetry }) {
  if (!message) return null;
  return (
    <div className="card p-4 flex items-start gap-3 border-rose-200 bg-rose-50">
      <FiAlertCircle className="text-rose-600 mt-0.5 shrink-0 w-5 h-5" />
      <div className="flex-1">
        <div className="text-sm font-semibold text-rose-800">Something went wrong</div>
        <div className="text-sm text-rose-700 mt-0.5">{message}</div>
      </div>
      {onRetry && (
        <button onClick={onRetry} className="btn-ghost !py-1.5">
          Retry
        </button>
      )}
    </div>
  );
}
