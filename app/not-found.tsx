import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-dvh bg-app-gradient text-app flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-app bg-app-panel p-6 sm:p-8 text-center shadow-xl">
        <p className="text-xs font-semibold uppercase tracking-[0.16em] text-app-primary">
          404 · Not Found
        </p>
        <h1 className="mt-2 text-2xl font-bold text-app">Page not found</h1>
        <p className="mt-2 text-sm text-app-muted leading-relaxed">
          The helpdesk page you are looking for does not exist or may have moved.
        </p>
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href="/"
            className="w-full sm:w-auto rounded-xl bg-app-primary px-5 py-2.5 text-sm font-semibold text-app-on-primary transition-opacity hover:opacity-90"
          >
            Go to Home
          </Link>
          <Link
            href="/auth"
            className="w-full sm:w-auto rounded-xl border border-app bg-app-surface-2 px-5 py-2.5 text-sm font-medium text-app-soft transition-colors hover:bg-app-surface-3 hover:text-app"
          >
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
