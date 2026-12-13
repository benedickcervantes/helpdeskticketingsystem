import type { TicketRecord, TicketRowHandlers, TicketSelection, TicketViewConfig } from './types';
import {
  AgeBadge,
  AttachmentBadge,
  FeedbackRatingBadge,
  PriorityBadge,
  SlaPill,
  StatusBadge,
} from './TicketBadges';
import SelectCheckbox from './SelectCheckbox';
import { TicketActions, isWaitingOnMe } from './TicketRowActions';
import { UnassignedChip, UserAvatar, UserChip } from './UserDisplay';
import { formatDate, getCompletedDate } from './ticketMeta';

interface TicketCardProps {
  ticket: TicketRecord;
  config: TicketViewConfig;
  handlers: TicketRowHandlers;
  selection: TicketSelection;
}

/** Full-width card used in the default "cards" view. */
export default function TicketCard({ ticket, config, handlers, selection }: TicketCardProps) {
  const { adminMode, showAllTickets, showUserTicketsOnly, currentUserId, isStaff, now } = config;
  const completedAt = getCompletedDate(ticket);
  const attachmentCount = ticket.attachments?.length ?? 0;
  const showPeople = showAllTickets || adminMode || showUserTicketsOnly;
  const selected = selection.selectedIds.has(ticket.id);

  return (
    <div
      className={`app-card group relative rounded-xl border p-4 sm:p-5 ${
        selected ? 'ring-2 ring-[var(--app-primary)]' : ''
      }`}
    >
      <div className="accent-hover-line bg-app-primary" aria-hidden="true" />
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
        {selection.enabled && (
          <SelectCheckbox ticket={ticket} selection={selection} className="mt-1 hidden lg:block" />
        )}
        <div className="flex-1 min-w-0">
          <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 mb-2">
            <div className="flex flex-col gap-1.5 min-w-0 flex-1">
              <div className="flex items-center gap-2 self-start">
                {selection.enabled && (
                  <SelectCheckbox ticket={ticket} selection={selection} className="lg:hidden" />
                )}
                {ticket.ticketNumber && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border bg-app-primary-soft text-app-primary border-app-primary/30">
                    <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
                    </svg>
                    <span className="text-app-primary/80">Ticket No.</span>
                    <span className="font-mono font-semibold text-app-primary">{ticket.ticketNumber}</span>
                  </span>
                )}
              </div>
              <h3 className="text-lg font-semibold text-app truncate">{ticket.title}</h3>
            </div>
            <div className="flex flex-wrap gap-2">
              <StatusBadge status={ticket.status} />
              <PriorityBadge priority={ticket.priority} />
              <AgeBadge ticket={ticket} now={now} />
              {isStaff && <SlaPill ticket={ticket} now={now} />}
              {showAllTickets && ticket.assignedInfo && (
                <span className="px-2 py-1 rounded-lg text-xs font-medium border flex items-center gap-1.5 bg-app-surface-3 text-blue-400 border-blue-500/40">
                  <UserAvatar user={ticket.assignedInfo} size="xs" />
                  {ticket.assignedInfo.name || ticket.assignedInfo.email}
                </span>
              )}
              <FeedbackRatingBadge
                ticket={ticket}
                showSubmitter={(showAllTickets || adminMode) && ticket.createdBy !== currentUserId}
              />
              <AttachmentBadge count={attachmentCount} />
            </div>
          </div>

          <p className="text-app-muted mb-3 line-clamp-2 text-sm sm:text-base">{ticket.description}</p>

          {isWaitingOnMe(ticket, config) && (
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-violet-500/40 bg-violet-500/10 px-3 py-2 text-sm text-app">
              <span>IT support is waiting for your reply on this ticket.</span>
              <button
                type="button"
                onClick={() => handlers.onViewDetails(ticket)}
                className="rounded-md bg-violet-600 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-500 sm:px-3 sm:py-1"
              >
                Reply now
              </button>
            </div>
          )}

          <div className="flex flex-col gap-3">
            <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-2 sm:gap-4 text-xs sm:text-sm text-app-muted">
              <span>Created: {formatDate(ticket.createdAt)}</span>
              {completedAt && (
                <span className="text-app-primary font-medium">Completed: {formatDate(completedAt)}</span>
              )}
            </div>

            {showPeople && (ticket.creatorInfo || ticket.assignedInfo) && (
              <div className="flex flex-wrap items-center gap-4 pt-3 border-t border-app-subtle">
                {showAllTickets && ticket.creatorInfo && (
                  <UserChip user={ticket.creatorInfo} label="Created by" />
                )}
                {ticket.assignedInfo && <UserChip user={ticket.assignedInfo} label="Assigned to" />}
                {(showAllTickets || adminMode) && !ticket.assignedInfo && <UnassignedChip />}
              </div>
            )}
          </div>
        </div>

        <TicketActions ticket={ticket} config={config} handlers={handlers} layout="card" />
      </div>
    </div>
  );
}
