import { api } from '@/lib/api/client';
import type {
  ApiTicket,
  BulkUpdateResult,
  TicketPage,
  TicketPriority,
  TicketStats,
  TicketStatus,
} from '@/types/ticket';

export type TicketSort = 'newest' | 'oldest' | 'updated' | 'priority' | 'due';

/** Server-side filters for the ticket queue (see `GET /api/v1/tickets`). */
export interface TicketListQuery {
  page: number;
  limit: number;
  status?: TicketStatus[];
  priority?: TicketPriority[];
  /** `me`, `unassigned`, `assigned` (anyone) or a user id. */
  assignee?: string;
  createdBy?: 'me';
  search?: string;
  sort?: TicketSort;
  minAgeHours?: number;
  needsFeedback?: boolean;
  sla?: 'breached';
}

export function buildTicketQueryString(query: Partial<TicketListQuery>): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value === undefined || value === null || value === '' || value === false) continue;
    if (Array.isArray(value)) {
      if (value.length) params.set(key, value.join(','));
    } else {
      params.set(key, String(value));
    }
  }
  return params.toString();
}

export async function fetchTicketPage(
  query: TicketListQuery,
  init?: { signal?: AbortSignal },
): Promise<TicketPage> {
  const qs = buildTicketQueryString(query);
  const result = await api.get<TicketPage>(`/api/v1/tickets?${qs}`, init);
  return (
    result ?? { items: [], page: query.page, limit: query.limit, total: 0, totalPages: 1 }
  );
}

export async function fetchTicket(ticketId: string): Promise<ApiTicket | null> {
  return api.get<ApiTicket>(`/api/v1/tickets/${ticketId}`);
}

export async function fetchTicketStats(): Promise<TicketStats | null> {
  return api.get<TicketStats>('/api/v1/tickets/stats');
}

/** Slim rows (no description/attachments/photos) for the management analytics. Staff only. */
export async function fetchAnalyticsTickets(): Promise<ApiTicket[]> {
  return (await api.get<ApiTicket[]>('/api/v1/tickets?view=analytics')) ?? [];
}

export async function updateTicketStatus(ticketId: string, status: TicketStatus) {
  return api.patch<ApiTicket>(`/api/v1/tickets/${ticketId}/status`, { status });
}

export async function assignTicket(ticketId: string, assignedToId: string | null) {
  return api.patch<ApiTicket>(`/api/v1/tickets/${ticketId}/assign`, { assignedToId });
}

export async function bulkUpdateTickets(input: {
  ticketIds: string[];
  status?: TicketStatus;
  /** A user id, or null to unassign. Admin only. */
  assignedToId?: string | null;
}): Promise<BulkUpdateResult> {
  const result = await api.post<BulkUpdateResult>('/api/v1/tickets/bulk', input);
  if (!result) throw new Error('Bulk update failed');
  return result;
}
