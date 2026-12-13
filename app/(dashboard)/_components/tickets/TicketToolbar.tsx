import type { ReactNode } from 'react';
import type { StatusCounts, TicketPriority, TicketStats, TicketStatus } from '@/types/ticket';
import type { TicketSort } from '@/lib/api/tickets';
import { SORT_OPTIONS, quickViewLabel, type TicketFilterState } from './ticketFilters';
import type { AssignableUser, QuickViewId, ViewMode } from './types';

const FILTER_SELECT_CLASS =
  'app-select w-full min-w-0 truncate rounded-lg px-3 py-2.5 pr-9 text-sm lg:flex-1 lg:max-w-[180px]';
const FILTER_SELECT_WIDE_CLASS =
  'app-select w-full min-w-0 truncate rounded-lg px-3 py-2.5 pr-9 text-sm col-span-2 lg:col-span-1 lg:flex-1 lg:max-w-[200px]';

const ACTIVE_CHIP = 'app-chip--active border';
const INACTIVE_CHIP = 'app-chip hover:border-app-primary';

interface StatusChip {
  value: 'all' | TicketStatus;
  label: string;
  activeClass: string;
}

const STATUS_CHIPS: StatusChip[] = [
  { value: 'all', label: 'All', activeClass: ACTIVE_CHIP },
  { value: 'open', label: 'Open', activeClass: 'bg-cyan-500/20 text-status-info border border-cyan-500/30' },
  { value: 'in-progress', label: 'In Progress', activeClass: 'bg-yellow-500/20 text-status-progress border border-yellow-500/30' },
  { value: 'waiting-on-requester', label: 'Waiting', activeClass: 'bg-violet-500/20 text-violet-400 border border-violet-500/30' },
  { value: 'resolved', label: 'Resolved', activeClass: ACTIVE_CHIP },
];

interface TicketToolbarProps {
  search: string;
  onSearchChange: (value: string) => void;
  filters: TicketFilterState;
  onFilterChange: (patch: Partial<TicketFilterState>) => void;
  onReset: () => void;
  hasActiveFilters: boolean;
  stats: TicketStats | null;
  /** Counters for the status chips: everyone's tickets, or just the user's own. */
  counts: StatusCounts | null;
  /** Quick-view counters are global, so they are hidden when the list is limited to own tickets. */
  showQuickViewCounts: boolean;
  adminMode: boolean;
  isStaff: boolean;
  assignableUsers: AssignableUser[];
  viewMode: ViewMode;
  onViewModeChange: (mode: ViewMode) => void;
  isDesktopTable: boolean;
  /** Export controls (admin only). */
  exportMenu?: ReactNode;
}

export default function TicketToolbar({
  search,
  onSearchChange,
  filters,
  onFilterChange,
  onReset,
  hasActiveFilters,
  stats,
  counts,
  showQuickViewCounts,
  adminMode,
  isStaff,
  assignableUsers,
  viewMode,
  onViewModeChange,
  isDesktopTable,
  exportMenu,
}: TicketToolbarProps) {
  const isCardsActive = viewMode === 'cards' || (viewMode === 'auto' && !isDesktopTable);
  const isTableActive = viewMode === 'table' || (viewMode === 'auto' && isDesktopTable);

  const quickViews: Array<{ id: QuickViewId; count: number | null }> = adminMode
    ? [
        { id: 'unassigned', count: stats?.quickViews.unassigned ?? null },
        { id: 'mine', count: stats?.quickViews.assignedToMe ?? null },
        { id: 'urgent', count: stats?.quickViews.urgentActive ?? null },
        { id: 'aging', count: stats?.quickViews.aging ?? null },
        { id: 'sla-breached', count: stats?.slaBreached ?? null },
      ]
    : [
        { id: 'needs-feedback', count: stats?.quickViews.needsFeedback ?? null },
        { id: 'urgent', count: showQuickViewCounts ? (stats?.quickViews.urgentActive ?? null) : null },
        { id: 'aging', count: showQuickViewCounts ? (stats?.quickViews.aging ?? null) : null },
      ];

  const statusCount = (value: 'all' | TicketStatus): string => {
    if (!counts) return '';
    const n = value === 'all' ? counts.total : counts.byStatus[value] ?? 0;
    return ` (${n})`;
  };

  return (
    <div className="space-y-4">
      {/* Search */}
      <div className="relative">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <svg className="h-5 w-5 text-app-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <input
          type="text"
          placeholder={adminMode ? 'Search tickets, users, ticket number…' : 'Search tickets…'}
          aria-label="Search tickets"
          maxLength={120}
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="app-field block w-full pl-10 pr-10 py-2.5 border rounded-lg transition-colors"
        />
        {search && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
            className="absolute inset-y-0 right-0 pr-3 flex items-center text-app-muted hover:text-app transition-colors"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      <div className="flex flex-col gap-3 w-full">
        {/* Status chips */}
        <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1 scrollbar-hide w-full">
          {STATUS_CHIPS.map((chip) => (
            <button
              key={chip.value}
              type="button"
              onClick={() => onFilterChange({ status: chip.value })}
              aria-pressed={filters.status === chip.value}
              className={`flex-shrink-0 px-3 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                filters.status === chip.value ? chip.activeClass : INACTIVE_CHIP
              }`}
            >
              {chip.label}
              {statusCount(chip.value)}
            </button>
          ))}
        </div>

        {/* Quick views */}
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-app-muted mr-1">
            Quick views:
          </span>
          {quickViews.map((item) => {
            const active = filters.quickView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onFilterChange({ quickView: active ? 'all' : item.id })}
                aria-pressed={active}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-2 sm:px-2.5 sm:py-1 text-xs font-medium transition-colors ${
                  active
                    ? 'bg-app-primary-soft text-app-primary border-app-primary/40'
                    : 'app-chip hover:border-app-primary hover:text-app'
                }`}
              >
                <span>{quickViewLabel(item.id)}</span>
                {item.count !== null && (
                  <span className="rounded-full bg-app-surface-3 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums">
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onReset}
              className="ml-auto text-xs font-medium text-app-primary hover:underline"
            >
              Reset filters
            </button>
          )}
        </div>

        {/* Priority, assignment, sort, view, export */}
        <div className="grid grid-cols-2 lg:flex lg:flex-row lg:flex-wrap gap-2 w-full">
          {adminMode && (
            <select
              value={filters.assignee}
              onChange={(e) => onFilterChange({ assignee: e.target.value })}
              aria-label="Filter by assignee"
              className={FILTER_SELECT_WIDE_CLASS}
            >
              <option value="all">All Assignments</option>
              <option value="unassigned">Unassigned</option>
              <option value="assigned">Assigned</option>
              {assignableUsers.map((user) => (
                <option key={user.id} value={user.id}>
                  {user.name || user.email}
                </option>
              ))}
            </select>
          )}

          <select
            value={filters.priority}
            onChange={(e) => onFilterChange({ priority: e.target.value as 'all' | TicketPriority })}
            aria-label="Filter by priority"
            className={FILTER_SELECT_CLASS}
          >
            <option value="all">All Priorities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>


          <select
            value={filters.sort}
            onChange={(e) => onFilterChange({ sort: e.target.value as TicketSort })}
            aria-label="Sort tickets"
            className={FILTER_SELECT_CLASS}
          >
            {SORT_OPTIONS.filter((option) => isStaff || !option.staffOnly).map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>

          <div className="flex app-select-toolbar rounded-lg overflow-hidden w-full sm:w-auto lg:ml-auto lg:flex-shrink-0 self-stretch sm:self-auto">
            <button
              type="button"
              onClick={() => onViewModeChange('cards')}
              className={`flex-1 sm:flex-none p-2.5 transition-colors ${
                isCardsActive ? 'bg-app-primary-soft text-app-primary' : 'text-app-muted hover:text-app'
              }`}
              title="Card View"
              aria-label="Card view"
              aria-pressed={isCardsActive}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => onViewModeChange('table')}
              className={`flex-1 sm:flex-none p-2.5 transition-colors ${
                isTableActive ? 'bg-app-primary-soft text-app-primary' : 'text-app-muted hover:text-app'
              }`}
              title="Table View"
              aria-label="Table view"
              aria-pressed={isTableActive}
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M3 14h18m-9-4v8m-7 0V6a2 2 0 012-2h14a2 2 0 012 2v16a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
              </svg>
            </button>
          </div>

          {exportMenu}
        </div>
      </div>
    </div>
  );
}
