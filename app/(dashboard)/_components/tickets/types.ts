import type { ApiTicket, TicketUserInfo } from '@/types/ticket';

/** A ticket with its creator/assignee resolved against the shared user cache. */
export interface TicketRecord extends ApiTicket {
  creatorInfo: TicketUserInfo | null;
  assignedInfo: TicketUserInfo | null;
}

/** A staff member a ticket can be assigned to. */
export interface AssignableUser {
  id: string;
  name?: string | null;
  email?: string | null;
  role?: string;
  isActive?: boolean;
  photoURL?: string | null;
  photo_url?: string | null;
}

/** How the list is being presented (who is looking, and at what scope). */
export interface TicketViewConfig {
  /** Admin dashboard: assignment, status control, bulk actions, export. */
  adminMode: boolean;
  /** Everyone's tickets (shared queue) rather than only the user's own. */
  showAllTickets: boolean;
  showUserTicketsOnly: boolean;
  /** Staff (admin/manager) see SLA information. */
  isStaff: boolean;
  currentUserId?: string;
  /** Ticking timestamp (ms) so relative labels stay fresh. */
  now: number;
}

export interface TicketRowHandlers {
  assignableUsers: AssignableUser[];
  assigningTicketId: string | null;
  onViewDetails: (ticket: TicketRecord) => void;
  onFeedback: (ticket: TicketRecord) => void;
  onStatusChange: (ticketId: string, status: ApiTicket['status']) => void;
  onAssign: (ticketId: string, assignedToId: string | null) => void;
}

export interface TicketSelection {
  enabled: boolean;
  selectedIds: ReadonlySet<string>;
  onToggle: (ticketId: string) => void;
}

export type QuickViewId =
  | 'unassigned'
  | 'mine'
  | 'urgent'
  | 'aging'
  | 'needs-feedback'
  | 'sla-breached';

export type ViewMode = 'auto' | 'table' | 'cards';
