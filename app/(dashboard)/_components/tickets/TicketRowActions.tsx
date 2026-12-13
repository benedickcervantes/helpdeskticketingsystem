import type { TicketRecord, TicketRowHandlers, TicketViewConfig } from './types';
import StatusDropdown from './StatusDropdown';
import { StatusBadge } from './TicketBadges';
import { StatusIndicator } from './TicketIcons';

interface RowProps {
  ticket: TicketRecord;
  config: TicketViewConfig;
  handlers: TicketRowHandlers;
}

/** The requester of a resolved ticket can still leave feedback. */
export function canGiveFeedback(ticket: TicketRecord, config: TicketViewConfig): boolean {
  return (
    !config.adminMode &&
    ticket.status === 'resolved' &&
    ticket.createdBy === config.currentUserId &&
    !ticket.feedbackSubmitted
  );
}

/** True when staff asked this user a question and the ticket is parked until they answer. */
export function isWaitingOnMe(ticket: TicketRecord, config: TicketViewConfig): boolean {
  return ticket.status === 'waiting-on-requester' && ticket.createdBy === config.currentUserId;
}

export function AssignSelect({
  ticket,
  config,
  handlers,
  compact = false,
}: RowProps & { compact?: boolean }) {
  if (!config.adminMode || ticket.status === 'closed') return null;

  return (
    <select
      value={ticket.assignedTo || ''}
      onChange={(e) => handlers.onAssign(ticket.id, e.target.value || null)}
      disabled={handlers.assigningTicketId === ticket.id}
      aria-label={`Assign ticket ${ticket.ticketNumber || ticket.id}`}
      className={`app-select w-full min-w-0 rounded-lg disabled:opacity-50 ${
        compact ? 'px-2 py-1.5 pr-8 text-[11px]' : 'px-3 py-2 pr-9 text-xs sm:text-sm'
      }`}
    >
      <option value="">Unassigned</option>
      {handlers.assignableUsers.map((user) => (
        <option key={user.id} value={user.id}>
          {user.name || user.email}
        </option>
      ))}
    </select>
  );
}

export function StatusControl({
  ticket,
  config,
  handlers,
  compact = false,
}: RowProps & { compact?: boolean }) {
  if (config.adminMode && ticket.status !== 'closed' && ticket.status !== 'resolved') {
    return (
      <StatusDropdown
        currentStatus={ticket.status}
        ticketId={ticket.id}
        ticketTitle={ticket.title}
        assignedTo={ticket.assignedTo}
        onStatusChange={handlers.onStatusChange}
        compact={compact}
      />
    );
  }

  if (config.adminMode && ticket.status === 'resolved') {
    return (
      <div
        className={`w-full min-w-0 rounded-lg font-semibold whitespace-nowrap flex items-center justify-center gap-1.5 border border-app-primary/40 bg-app-primary-soft text-app-primary ${
          compact ? 'px-2 py-1.5 text-[11px]' : 'px-3 py-2 text-xs sm:text-sm'
        }`}
        title="Resolved tickets cannot be reopened"
      >
        <StatusIndicator status="resolved" />
        <span className="truncate">Resolved</span>
      </div>
    );
  }

  return <StatusBadge status={ticket.status} className={compact ? 'text-[11px]' : ''} />;
}

export type ActionLayout = 'card' | 'compact-table' | 'desktop-table';

export function TicketActions({
  ticket,
  config,
  handlers,
  layout,
}: RowProps & { layout: ActionLayout }) {
  // Other users' security tickets are masked: there are no details to open.
  if (ticket.confidential) return null;

  const feedbackAllowed = canGiveFeedback(ticket, config);
  const waitingOnMe = isWaitingOnMe(ticket, config);

  if (layout === 'desktop-table') {
    return (
      <div className="inline-flex items-center justify-end gap-1.5">
        {feedbackAllowed && (
          <button
            type="button"
            onClick={() => handlers.onFeedback(ticket)}
            className="px-2.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[11px] font-semibold transition-colors"
          >
            Feedback
          </button>
        )}
        <button
          type="button"
          onClick={() => handlers.onViewDetails(ticket)}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 bg-app-primary text-app-on-primary rounded-lg text-[11px] font-semibold transition-colors hover:opacity-90"
        >
          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
          {waitingOnMe ? 'Reply' : 'View'}
        </button>
      </div>
    );
  }

  return (
    <div
      className={
        layout === 'compact-table'
          ? 'flex flex-col gap-2 w-full min-w-0 pt-3 border-t border-app-subtle'
          : 'flex flex-col gap-2 w-full min-w-0 sm:max-w-[220px] sm:ml-auto lg:ml-0 lg:w-[200px] lg:flex-shrink-0'
      }
    >
      <AssignSelect ticket={ticket} config={config} handlers={handlers} />
      {config.adminMode && ticket.status !== 'closed' ? (
        <div className="w-full min-w-0">
          <StatusControl ticket={ticket} config={config} handlers={handlers} />
        </div>
      ) : null}
      {feedbackAllowed && (
        <button
          type="button"
          onClick={() => handlers.onFeedback(ticket)}
          className="w-full min-w-0 px-3 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs sm:text-sm font-semibold transition-colors truncate"
        >
          Request Feedback
        </button>
      )}
      <button
        type="button"
        onClick={() => handlers.onViewDetails(ticket)}
        className="w-full min-w-0 px-3 py-2 bg-app-primary text-app-on-primary rounded-lg text-xs sm:text-sm font-semibold transition-colors hover:opacity-90 truncate"
      >
        {waitingOnMe ? 'Reply' : 'View Details'}
      </button>
    </div>
  );
}
