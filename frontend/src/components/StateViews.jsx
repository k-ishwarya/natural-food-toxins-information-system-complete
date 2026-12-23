import React from "react";
import { Loader2, AlertTriangle, Inbox } from "lucide-react";

export function LoadingBlock({ label = "Loading..." }) {
  return (
    <div className="mt-10 flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed p-16 text-slate-400">
      <Loader2 className="animate-spin" size={28} />
      <p className="text-sm">{label}</p>
    </div>
  );
}

export function ErrorBlock({ message = "Something went wrong.", onRetry }) {
  return (
    <div className="mt-10 flex flex-col items-center justify-center gap-3 rounded-2xl border border-red-100 bg-red-50 p-12 text-center text-red-700">
      <AlertTriangle size={26} />
      <p className="max-w-md text-sm">{message}</p>
      {onRetry && (
        <button onClick={onRetry} className="mt-2 rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white">
          Try again
        </button>
      )}
    </div>
  );
}

export function EmptyBlock({ message = "Nothing here yet." }) {
  return (
    <div className="mt-10 flex flex-col items-center justify-center gap-3 rounded-2xl border border-dashed p-16 text-center text-slate-400">
      <Inbox size={26} />
      <p className="text-sm">{message}</p>
    </div>
  );
}
