'use client';

import { useEffect } from 'react';
import Link from 'next/link';

export default function DashboardError({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error('Dashboard segment error:', error);
  }, [error]);

  const message =
    error instanceof Error && error.message
      ? error.message
      : 'We could not load this dashboard section.';

  return (
    <div className="mx-auto flex min-h-[60dvh] max-w-lg items-center justify-center px-4 py-12">
      <div className="w-full rounded-2xl border border-app bg-app-panel p-6 sm:p-8 text-center shadow-lg">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-rose-500/15 text-status-open">
          <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
          </svg>
        </div>
        <h2 className="text-lg sm:text-xl font-bold text-app">Unable to load view</h2>
        <p className="mt-2 text-sm text-app-muted leading-relaxed">{message}</p>
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => retry()}
            className="w-full sm:w-auto rounded-xl bg-app-primary px-5 py-2.5 text-sm font-semibold text-app-on-primary transition-opacity hover:opacity-90"
          >
            Retry
          </button>
          <Link
            href="/"
            className="w-full sm:w-auto rounded-xl border border-app bg-app-surface-2 px-5 py-2.5 text-sm font-medium text-app-soft transition-colors hover:bg-app-surface-3 hover:text-app"
          >
            Go Home
          </Link>
        </div>
      </div>
    </div>
  );
}
