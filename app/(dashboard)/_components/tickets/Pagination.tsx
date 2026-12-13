interface PaginationProps {
  page: number;
  totalPages: number;
  total: number;
  pageSize: number;
  disabled?: boolean;
  onPageChange: (page: number) => void;
}

/** 1 … 4 5 [6] 7 8 … 20 */
function pageWindow(page: number, totalPages: number): Array<number | 'gap'> {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);

  const pages = new Set([1, totalPages, page - 1, page, page + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= totalPages).sort((a, b) => a - b);

  const result: Array<number | 'gap'> = [];
  sorted.forEach((p, index) => {
    if (index > 0 && p - sorted[index - 1] > 1) result.push('gap');
    result.push(p);
  });
  return result;
}

export default function Pagination({
  page,
  totalPages,
  total,
  pageSize,
  disabled = false,
  onPageChange,
}: PaginationProps) {
  if (total === 0) return null;

  const from = (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  const buttonClass =
    'min-w-[2.25rem] rounded-lg border px-2.5 py-1.5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-40';

  return (
    <nav
      aria-label="Ticket pages"
      className="flex flex-col items-center justify-between gap-3 pt-2 sm:flex-row"
    >
      <p className="text-sm text-app-muted">
        Showing <span className="font-medium text-app">{from}</span>–
        <span className="font-medium text-app">{to}</span> of{' '}
        <span className="font-medium text-app">{total}</span> tickets
      </p>

      {totalPages > 1 && (
        <div className="flex flex-wrap items-center justify-center gap-1.5">
          <button
            type="button"
            className={`${buttonClass} app-chip hover:border-app-primary`}
            disabled={disabled || page <= 1}
            onClick={() => onPageChange(page - 1)}
          >
            Previous
          </button>
          {pageWindow(page, totalPages).map((entry, index) =>
            entry === 'gap' ? (
              <span key={`gap-${index}`} className="px-1 text-app-muted" aria-hidden="true">
                …
              </span>
            ) : (
              <button
                key={entry}
                type="button"
                disabled={disabled}
                aria-current={entry === page ? 'page' : undefined}
                onClick={() => onPageChange(entry)}
                className={`${buttonClass} ${
                  entry === page ? 'app-chip--active' : 'app-chip hover:border-app-primary'
                }`}
              >
                {entry}
              </button>
            ),
          )}
          <button
            type="button"
            className={`${buttonClass} app-chip hover:border-app-primary`}
            disabled={disabled || page >= totalPages}
            onClick={() => onPageChange(page + 1)}
          >
            Next
          </button>
        </div>
      )}
    </nav>
  );
}
