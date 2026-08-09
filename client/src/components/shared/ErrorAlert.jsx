import { AlertCircle, RefreshCw } from "lucide-react";

export default function ErrorAlert({ message, onRetry }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-4 text-center px-4">
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-red-100">
        <AlertCircle size={28} className="text-red-500" />
      </div>
      <p className="text-sm font-semibold text-slate-700">
        {message || "Something went wrong. Please try again."}
      </p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 transition"
        >
          <RefreshCw size={15} />
          Retry
        </button>
      )}
    </div>
  );
}
