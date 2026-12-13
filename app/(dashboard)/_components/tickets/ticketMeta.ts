import type {
  ApiTicket,
  TicketPriority,
  TicketSla,
  TicketStatus,
} from '@/types/ticket';

export const ACTIVE_STATUSES: TicketStatus[] = [
  'open',
  'in-progress',
  'waiting-on-requester',
];

export const STATUS_LABELS: Record<TicketStatus, string> = {
  open: 'Open',
  'in-progress': 'In Progress',
  'waiting-on-requester': 'Waiting on requester',
  resolved: 'Resolved',
  closed: 'Closed',
};

export const PRIORITY_LABELS: Record<TicketPriority, string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  critical: 'Critical',
};

export const STATUS_BADGE_CLASS: Record<TicketStatus, string> = {
  open: 'bg-app-surface-3 text-cyan-400 border-cyan-500/40',
  'in-progress': 'bg-app-surface-3 text-yellow-400 border-yellow-500/40',
  'waiting-on-requester': 'bg-app-surface-3 text-violet-400 border-violet-500/40',
  resolved: 'bg-app-surface-3 text-app-primary border-app-primary/40',
  closed: 'bg-app-surface-3 text-app-muted border-app',
};

export const PRIORITY_BADGE_CLASS: Record<TicketPriority, string> = {
  low: 'bg-app-surface-3 text-app-primary border-app-primary/40',
  medium: 'bg-app-surface-3 text-yellow-400 border-yellow-500/40',
  high: 'bg-app-surface-3 text-orange-400 border-orange-500/40',
  critical: 'bg-app-surface-3 text-red-400 border-red-500/40',
};

export const statusLabel = (status: string | undefined): string =>
  STATUS_LABELS[status as TicketStatus] ?? status ?? '';

export const isFinishedStatus = (status: string | undefined): boolean =>
  status === 'resolved' || status === 'closed';

export const isActiveStatus = (status: string | undefined): boolean =>
  !isFinishedStatus(status);

/** Days of silence after which a waiting ticket is closed automatically (mirrors the backend job). */
export const WAITING_AUTO_CLOSE_DAYS = 7;

export interface StatusConfirmCopy {
  title: string;
  message: string;
  confirmLabel: string;
  confirmClass: string;
}

/** Status changes that need an explicit confirmation before they are sent. */
export const STATUS_CONFIRM_MESSAGES: Partial<Record<TicketStatus, StatusConfirmCopy>> = {
  'in-progress': {
    title: 'Move to In Progress?',
    message:
      'This ticket will be marked as in progress. The requester will be notified of the status change.',
    confirmLabel: 'Move to In Progress',
    confirmClass: 'bg-yellow-600 hover:bg-yellow-700',
  },
  'waiting-on-requester': {
    title: 'Wait for the requester?',
    message: `The requester will be asked to reply and the SLA clock pauses until they do. If they do not reply within ${WAITING_AUTO_CLOSE_DAYS} days the ticket is resolved automatically.`,
    confirmLabel: 'Mark as waiting',
    confirmClass: 'bg-violet-600 hover:bg-violet-700',
  },
  resolved: {
    title: 'Mark as Resolved?',
    message:
      'This ticket will be marked as resolved. The requester may submit feedback after resolution.',
    confirmLabel: 'Mark Resolved',
    confirmClass: 'bg-app-primary hover:opacity-90',
  },
};

export interface TicketAgeBadge {
  label: string;
  className: string;
}

/** How long an unresolved ticket has been sitting in the queue. */
export function getTicketAgeBadge(
  ticket: Pick<ApiTicket, 'createdAt' | 'status'>,
  now: number,
): TicketAgeBadge | null {
  if (!ticket.createdAt || isFinishedStatus(ticket.status)) return null;
  const createdMs = new Date(ticket.createdAt).getTime();
  if (Number.isNaN(createdMs)) return null;

  const ageHours = Math.max(0, (now - createdMs) / 3_600_000);
  if (ageHours >= 168) {
    return {
      label: `Overdue ${Math.floor(ageHours / 24)}d`,
      className: 'bg-rose-500/15 text-status-danger border-rose-500/35',
    };
  }
  if (ageHours >= 72) {
    return {
      label: `Aging ${Math.floor(ageHours / 24)}d`,
      className: 'bg-orange-500/15 text-status-warning border-orange-500/35',
    };
  }
  if (ageHours >= 24) {
    return {
      label: `Waiting ${Math.floor(ageHours / 24)}d`,
      className: 'bg-amber-500/15 text-status-progress border-amber-500/35',
    };
  }
  return {
    label: ageHours < 1 ? 'Just opened' : `${Math.max(1, Math.floor(ageHours))}h old`,
    className: 'bg-cyan-500/10 text-status-info border-cyan-500/30',
  };
}

/** "3h 20m", "2d 4h", "45m" — always positive. */
export function formatDuration(ms: number): string {
  const totalMinutes = Math.max(0, Math.round(Math.abs(ms) / 60_000));
  if (totalMinutes < 1) return '<1m';
  const days = Math.floor(totalMinutes / 1440);
  const hours = Math.floor((totalMinutes % 1440) / 60);
  const minutes = totalMinutes % 60;
  if (days > 0) return hours ? `${days}d ${hours}h` : `${days}d`;
  if (hours > 0) return minutes ? `${hours}h ${minutes}m` : `${hours}h`;
  return `${minutes}m`;
}

export interface SlaBadge {
  label: string;
  title: string;
  className: string;
}

/**
 * Badge for the most urgent open SLA target. Healthy and finished tickets get none, to keep the
 * queue quiet; the details modal shows the full picture.
 */
export function getSlaBadge(
  ticket: Pick<ApiTicket, 'sla' | 'status'>,
  now: number,
): SlaBadge | null {
  const sla = ticket.sla;
  if (!sla || isFinishedStatus(ticket.status)) return null;

  if (sla.paused) {
    return {
      label: 'SLA paused',
      title: 'The SLA clock is paused while waiting on the requester',
      className: 'bg-violet-500/10 text-violet-400 border-violet-500/30',
    };
  }

  const awaitingFirstResponse = !sla.firstResponse.respondedAt;
  const target = awaitingFirstResponse && sla.firstResponse.state !== 'met'
    ? { name: 'First response', ...sla.firstResponse }
    : { name: 'Resolution', ...sla.resolution };
  const remaining = new Date(target.dueAt).getTime() - now;

  if (sla.state === 'breached') {
    const breachedTarget =
      awaitingFirstResponse && sla.firstResponse.state === 'breached'
        ? { name: 'First response', dueAt: sla.firstResponse.dueAt }
        : { name: 'Resolution', dueAt: sla.resolution.dueAt };
    const over = now - new Date(breachedTarget.dueAt).getTime();
    return {
      label: `${breachedTarget.name} overdue ${formatDuration(over)}`,
      title: `${breachedTarget.name} target was ${new Date(breachedTarget.dueAt).toLocaleString()}`,
      className: 'bg-rose-500/15 text-status-danger border-rose-500/35',
    };
  }

  if (sla.state === 'at_risk') {
    return {
      label: `${target.name} due in ${formatDuration(remaining)}`,
      title: `${target.name} target: ${new Date(target.dueAt).toLocaleString()}`,
      className: 'bg-orange-500/15 text-status-warning border-orange-500/35',
    };
  }

  return null;
}

export const SLA_STATE_LABELS: Record<TicketSla['state'], string> = {
  on_track: 'On track',
  at_risk: 'At risk',
  breached: 'Breached',
  paused: 'Paused',
  met: 'Met',
};

export const SLA_STATE_CLASS: Record<TicketSla['state'], string> = {
  on_track: 'text-app-primary',
  at_risk: 'text-status-warning',
  breached: 'text-status-danger',
  paused: 'text-violet-400',
  met: 'text-app-primary',
};

/** `createdAt` etc. arrive as ISO strings; format them for display. */
export function formatDate(value: string | Date | null | undefined): string {
  if (!value) return 'N/A';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return 'N/A';
  return `${date.toLocaleDateString()} ${date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  })}`;
}

export function hasMeaningfulUpdate(ticket: Pick<ApiTicket, 'createdAt' | 'updatedAt'>): boolean {
  if (!ticket.updatedAt || !ticket.createdAt) return false;
  return new Date(ticket.updatedAt).getTime() - new Date(ticket.createdAt).getTime() > 60_000;
}

export function getCompletedDate(
  ticket: Pick<ApiTicket, 'status' | 'resolvedAt'>,
): string | null {
  if (!isFinishedStatus(ticket.status) || !ticket.resolvedAt) return null;
  return ticket.resolvedAt;
}
