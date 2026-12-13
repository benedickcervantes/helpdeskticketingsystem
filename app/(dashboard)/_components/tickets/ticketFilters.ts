import type { TicketSort } from '@/lib/api/tickets';
import type { TicketPriority, TicketStatus } from '@/types/ticket';
import type { TicketQuery } from './hooks/useTicketQueue';
import type { AssignableUser, QuickViewId } from './types';
import { ACTIVE_STATUSES, PRIORITY_LABELS, statusLabel } from './ticketMeta';

/** Hours after which an unresolved ticket counts as "aging" (matches the API's quick-view counter). */
export const AGING_HOURS = 72;

export interface TicketFilterState {
  status: 'all' | TicketStatus;
  priority: 'all' | TicketPriority;
  /** `all`, `unassigned`, `assigned` or a staff user id. Admin only. */
  assignee: string;
  quickView: 'all' | QuickViewId;
  sort: TicketSort;
}

export const DEFAULT_FILTERS: TicketFilterState = {
  status: 'all',
  priority: 'all',
  assignee: 'all',
  quickView: 'all',
  sort: 'newest',
};

export const SORT_OPTIONS: Array<{ value: TicketSort; label: string; staffOnly?: boolean }> = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'updated', label: 'Recently updated' },
  { value: 'priority', label: 'Priority' },
  { value: 'due', label: 'SLA due soonest', staffOnly: true },
];

const QUICK_VIEW_LABELS: Record<QuickViewId, string> = {
  unassigned: 'Unassigned',
  mine: 'Assigned to me',
  urgent: 'Critical & High',
  aging: `Aging ${AGING_HOURS / 24}d+`,
  'needs-feedback': 'Needs Feedback',
  'sla-breached': 'SLA breached',
};

export const quickViewLabel = (id: QuickViewId): string => QUICK_VIEW_LABELS[id];

export interface BuildQueryOptions {
  filters: TicketFilterState;
  /** Debounced search text. */
  search: string;
  /** Only the signed-in user's own tickets. */
  ownOnly: boolean;
  adminMode: boolean;
}

/** Translate the UI filter state into the API's query parameters. */
export function buildTicketQuery({ filters, search, ownOnly, adminMode }: BuildQueryOptions): TicketQuery {
  const query: TicketQuery = { sort: filters.sort };

  const trimmed = search.trim();
  if (trimmed) query.search = trimmed;
  if (ownOnly) query.createdBy = 'me';

  let status: TicketStatus[] | undefined = filters.status !== 'all' ? [filters.status] : undefined;
  let priority: TicketPriority[] | undefined =
    filters.priority !== 'all' ? [filters.priority] : undefined;
  let assignee: string | undefined =
    adminMode && filters.assignee !== 'all' ? filters.assignee : undefined;

  // Quick views only ever describe work that is still open, unless a status chip says otherwise.
  switch (filters.quickView) {
    case 'unassigned':
      assignee = 'unassigned';
      status ??= ACTIVE_STATUSES;
      break;
    case 'mine':
      assignee = 'me';
      status ??= ACTIVE_STATUSES;
      break;
    case 'urgent':
      priority ??= ['critical', 'high'];
      status ??= ACTIVE_STATUSES;
      break;
    case 'aging':
      query.minAgeHours = AGING_HOURS;
      status ??= ACTIVE_STATUSES;
      break;
    case 'needs-feedback':
      query.needsFeedback = true;
      break;
    case 'sla-breached':
      query.sla = 'breached';
      break;
    default:
      break;
  }

  if (status) query.status = status;
  if (priority) query.priority = priority;
  if (assignee) query.assignee = assignee;
  return query;
}

export function hasActiveFilters(filters: TicketFilterState, search: string, adminMode: boolean) {
  return (
    !!search.trim() ||
    filters.status !== 'all' ||
    filters.priority !== 'all' ||
    filters.quickView !== 'all' ||
    (adminMode && filters.assignee !== 'all')
  );
}

/** One-line description of the active filters, printed on exports. */
export function buildFilterSummary(
  filters: TicketFilterState,
  search: string,
  adminMode: boolean,
  assignableUsers: AssignableUser[],
): string {
  const parts: string[] = [];
  if (search.trim()) parts.push(`Search: "${search.trim()}"`);
  if (filters.status !== 'all') parts.push(`Status: ${statusLabel(filters.status)}`);
  if (filters.quickView !== 'all') parts.push(`Quick View: ${quickViewLabel(filters.quickView)}`);
  if (filters.priority !== 'all') parts.push(`Priority: ${PRIORITY_LABELS[filters.priority]}`);
  if (adminMode && filters.assignee !== 'all') {
    if (filters.assignee === 'unassigned') parts.push('Assignment: Unassigned');
    else if (filters.assignee === 'assigned') parts.push('Assignment: Assigned');
    else {
      const assignee = assignableUsers.find((user) => user.id === filters.assignee);
      parts.push(`Assignee: ${assignee?.name || assignee?.email || filters.assignee}`);
    }
  }
  return parts.length ? parts.join(' · ') : 'None (all records)';
}
