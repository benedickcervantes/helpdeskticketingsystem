import type { TicketRecord, TicketRowHandlers, TicketSelection, TicketViewConfig } from './types';
import { FeedbackRatingBadge, PriorityBadge, SlaPill, StatusBadge } from './TicketBadges';
import SelectCheckbox from './SelectCheckbox';
import { TicketActions, canGiveFeedback } from './TicketRowActions';
import { UserChipInline } from './UserDisplay';
import { formatDate, getCompletedDate } from './ticketMeta';

interface TicketCompactCardProps {
  ticket: TicketRecord;
  config: TicketViewConfig;
  handlers: TicketRowHandlers;
  selection: TicketSelection;
}

/** Condensed card used by the "table" view on screens too narrow for a real table. */
export default function TicketCompactCard({
  ticket,
  config,
  handlers,
  selection,
}: TicketCompactCardProps) {
  const { adminMode, showAllTickets, showUserTicketsOnly, currentUserId, isStaff, now } = config;
  const completedAt = getCompletedDate(ticket);
  const attachmentCount = ticket.attachments?.length ?? 0;
  const showActions = adminMode || canGiveFeedback(ticket, config);

  return (
    <div className="app-card group relative rounded-xl border p-4">
      <div className="accent-hover-line bg-app-primary" aria-hidden="true" />
      <div className="flex items-start justify-between gap-3 mb-2">
        <SelectCheckbox ticket={ticket} selection={selection} className="mt-1" />
        <div className="min-w-0 flex-1">
          {ticket.ticketNumber && (
            <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-app-primary mb-1">
              {ticket.ticketNumber}
            </span>
          )}
          <h3 className="text-base font-semibold text-app leading-snug break-words">{ticket.title}</h3>
        </div>
        {!ticket.confidential && (
          <button
            type="button"
            onClick={() => handlers.onViewDetails(ticket)}
            className="flex-shrink-0 px-3 py-1.5 bg-app-surface-3 hover:bg-app-surface-2 text-app rounded-lg text-xs font-medium transition-colors"
          >
            View
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-1.5 mb-3">
        <StatusBadge status={ticket.status} className="!px-2 !py-0.5 !rounded-md" />
        <PriorityBadge priority={ticket.priority} className="!px-2 !py-0.5 !rounded-md" />
        {isStaff && <SlaPill ticket={ticket} now={now} />}
        <FeedbackRatingBadge
          ticket={ticket}
          showSubmitter={(showAllTickets || adminMode) && ticket.createdBy !== currentUserId}
        />
      </div>

      <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-2 text-xs mb-1">
        <div>
          <dt className="text-app-muted">Created</dt>
          <dd className="text-app-soft mt-0.5">{formatDate(ticket.createdAt)}</dd>
        </div>
        {completedAt && (
          <div>
            <dt className="text-app-muted">Completed</dt>
            <dd className="text-app-primary mt-0.5">{formatDate(completedAt)}</dd>
          </div>
        )}
        {showAllTickets && ticket.creatorInfo && (
          <div>
            <dt className="text-app-muted">Created By</dt>
            <dd className="text-app-soft mt-0.5">
              <UserChipInline user={ticket.creatorInfo} />
            </dd>
          </div>
        )}
        {(showAllTickets || adminMode || showUserTicketsOnly) && (
          <div>
            <dt className="text-app-muted">Assigned</dt>
            <dd className="text-app-soft mt-0.5">
              <UserChipInline user={ticket.assignedInfo} fallback="Unassigned" />
            </dd>
          </div>
        )}
        {attachmentCount > 0 && (
          <div>
            <dt className="text-app-muted">Attachments</dt>
            <dd className="text-purple-300 mt-0.5">
              {attachmentCount} photo{attachmentCount > 1 ? 's' : ''}
            </dd>
          </div>
        )}
      </dl>

      {showActions && (
        <TicketActions ticket={ticket} config={config} handlers={handlers} layout="compact-table" />
      )}
    </div>
  );
}
