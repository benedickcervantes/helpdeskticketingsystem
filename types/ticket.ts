export interface TicketAttachment {
  id: string;
  fileName?: string;
  contentType?: string;
  fileSize?: number;
  url?: string | null;
  createdAt?: string;
}

export interface TicketMessageAuthor {
  id: string;
  name: string;
  email: string;
  role?: string;
  photoUrl?: string | null;
}

export interface TicketMessage {
  id: string;
  ticketId: string;
  body: string;
  createdAt: string;
  author: TicketMessageAuthor;
  attachments: TicketAttachment[];
  /** Present on own messages: true when the other party has read up to this message */
  seen?: boolean;
  /** Staff-only note: never shown to (or notified to) the requester. */
  isInternal?: boolean;
}

export type TicketStatus =
  | 'open'
  | 'in-progress'
  | 'waiting-on-requester'
  | 'resolved'
  | 'closed';

export type TicketPriority = 'low' | 'medium' | 'high' | 'critical';

export type SlaState = 'on_track' | 'at_risk' | 'breached' | 'paused' | 'met';

/** SLA summary computed by the API (calendar hours, paused while waiting on the requester). */
export interface TicketSla {
  state: SlaState;
  paused: boolean;
  firstResponse: { dueAt: string; state: SlaState; respondedAt: string | null };
  resolution: { dueAt: string; state: SlaState; resolvedAt: string | null };
}

/** A person as the API describes them on a ticket (creator, assignee, rater). */
export interface TicketUserInfo {
  id?: string;
  uid?: string;
  name?: string | null;
  email?: string | null;
  department?: string | null;
  photoURL?: string | null;
  photo_url?: string | null;
}

export interface TicketFeedback {
  rating: number;
  createdAt?: string;
  submittedBy?: { id: string; name?: string | null; email?: string | null } | null;
}

/** A ticket exactly as returned by `/api/v1/tickets`. */
export interface ApiTicket {
  id: string;
  ticketNumber?: string;
  title: string;
  /** Absent on slim analytics rows. */
  description?: string;
  status: TicketStatus;
  priority: TicketPriority;
  category?: string;
  createdBy: string;
  assignedTo?: string | null;
  resolvedBy?: string | null;
  autoResolved?: boolean;
  /** Set while the ticket is waiting on the requester. */
  waitingSince?: string | null;
  sla?: TicketSla | null;
  /** True for other users' security tickets: title/description are masked. */
  confidential?: boolean;
  feedbackSubmitted?: boolean;
  feedback?: TicketFeedback | null;
  attachments?: TicketAttachment[];
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string | null;
  creator?: TicketUserInfo | null;
  assignee?: TicketUserInfo | null;
}

/** Page of tickets from `GET /api/v1/tickets?page=…`. */
export interface TicketPage {
  items: ApiTicket[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface StatusCounts {
  total: number;
  byStatus: Record<TicketStatus, number>;
}

/** Dashboard counters from `GET /api/v1/tickets/stats`. */
export interface TicketStats extends StatusCounts {
  byPriority: Record<TicketPriority, number>;
  mine: StatusCounts;
  quickViews: {
    unassigned: number;
    assignedToMe: number;
    urgentActive: number;
    aging: number;
    needsFeedback: number;
  };
  slaBreached: number;
}

export interface BulkUpdateResult {
  succeeded: number;
  failed: number;
  results: Array<{ ticketId: string; ok: boolean; error?: string }>;
}

/** Loose ticket shape still used by older components. Prefer `ApiTicket`. */
export interface Ticket {
  id: string;
  ticketNumber?: string;
  title?: string;
  status?: string;
  priority?: string;
  createdBy?: string;
  /** True for other users' security tickets: title/description are masked. */
  confidential?: boolean;
  createdAt?: string | Date;
  updatedAt?: string | Date;
  attachments?: TicketAttachment[];
  [key: string]: unknown;
}
