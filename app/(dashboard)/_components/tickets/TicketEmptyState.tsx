interface TicketEmptyStateProps {
  hasActiveFilters: boolean;
  showAllTickets: boolean;
  onClearFilters: () => void;
}

export default function TicketEmptyState({
  hasActiveFilters,
  showAllTickets,
  onClearFilters,
}: TicketEmptyStateProps) {
  return (
    <div className="rounded-xl border border-dashed border-app bg-app-surface-2 px-5 py-10 text-center">
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-app-surface-3 text-app-muted">
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
      </div>
      <h3 className="text-base font-semibold text-app mb-1">No tickets found</h3>
      <p className="text-sm text-app-muted max-w-md mx-auto">
        {hasActiveFilters
          ? 'No tickets match your current filters.'
          : showAllTickets
            ? 'No tickets have been created yet.'
            : "You haven't created any tickets yet."}
      </p>
      {hasActiveFilters && (
        <button
          type="button"
          onClick={onClearFilters}
          className="mt-4 px-4 py-2 bg-app-primary rounded-xl text-sm font-medium transition-colors"
        >
          Clear filters
        </button>
      )}
    </div>
  );
}

export function TicketLoadError({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div
      role="alert"
      className="rounded-xl border border-rose-500/40 bg-rose-500/10 px-5 py-6 text-center"
    >
      <h3 className="text-base font-semibold text-app mb-1">Couldn&apos;t load tickets</h3>
      <p className="text-sm text-app-soft max-w-md mx-auto">{message}</p>
      <button
        type="button"
        onClick={onRetry}
        className="mt-4 px-4 py-2 bg-app-primary text-app-on-primary rounded-xl text-sm font-medium transition-opacity hover:opacity-90"
      >
        Try again
      </button>
    </div>
  );
}
