import type { TicketRecord, TicketRowHandlers, TicketSelection, TicketViewConfig } from './types';
import { AgeBadge, PriorityBadge, SlaPill } from './TicketBadges';
import SelectCheckbox from './SelectCheckbox';
import { AssignSelect, StatusControl, TicketActions } from './TicketRowActions';
import { UserChipInline } from './UserDisplay';
import { formatDate, getCompletedDate } from './ticketMeta';

interface TicketTableProps {
  tickets: TicketRecord[];
  config: TicketViewConfig;
  handlers: TicketRowHandlers;
  selection: TicketSelection;
  allOnPageSelected: boolean;
  onToggleAllOnPage: () => void;
}

/** Dense desktop table (xl and up). */
export default function TicketTable({
  tickets,
  config,
  handlers,
  selection,
  allOnPageSelected,
  onToggleAllOnPage,
}: TicketTableProps) {
  const { adminMode, showAllTickets, showUserTicketsOnly, isStaff, now } = config;
  const showAssigned = showAllTickets || adminMode || showUserTicketsOnly;

  return (
    <div className="app-card hidden xl:block overflow-x-auto rounded-xl border">
      <table className="w-full min-w-[900px] text-sm">
        <thead>
          <tr className="border-b border-app bg-app-surface-2/60 text-left text-[11px] uppercase tracking-wide text-app-muted">
            {selection.enabled && (
              <th className="px-3 py-2.5 w-[40px]">
                <input
                  type="checkbox"
                  checked={allOnPageSelected}
                  onChange={onToggleAllOnPage}
                  aria-label="Select all tickets on this page"
                  className="h-4 w-4 cursor-pointer rounded border-app accent-[var(--app-primary)]"
                />
              </th>
            )}
            <th className="px-3 py-2.5 font-semibold whitespace-nowrap w-[120px]">Ticket No.</th>
            <th className="px-3 py-2.5 font-semibold min-w-[200px]">Title</th>
            <th className="px-3 py-2.5 font-semibold whitespace-nowrap w-[140px]">Status</th>
            <th className="px-3 py-2.5 font-semibold whitespace-nowrap w-[110px]">Priority</th>
            <th className="px-3 py-2.5 font-semibold whitespace-nowrap hidden md:table-cell w-[130px]">Created</th>
            {showAllTickets && (
              <th className="px-3 py-2.5 font-semibold whitespace-nowrap hidden lg:table-cell w-[150px]">Created By</th>
            )}
            {showAssigned && (
              <th className="px-3 py-2.5 font-semibold whitespace-nowrap hidden lg:table-cell w-[160px]">Assigned</th>
            )}
            <th className="px-3 py-2.5 font-semibold whitespace-nowrap text-right w-[88px]">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[color:var(--app-border-subtle)]">
          {tickets.map((ticket) => {
            const completedAt = getCompletedDate(ticket);
            return (
              <tr
                key={ticket.id}
                className={`hover:bg-app-surface-2/50 transition-colors ${
                  selection.selectedIds.has(ticket.id) ? 'bg-app-primary-soft/40' : ''
                }`}
              >
                {selection.enabled && (
                  <td className="px-3 py-2.5 align-middle">
                    <SelectCheckbox ticket={ticket} selection={selection} />
                  </td>
                )}
                <td className="px-3 py-2.5 align-middle">
                  {ticket.confidential ? (
                    <span className="font-mono text-xs font-semibold text-app-primary whitespace-nowrap">
                      {ticket.ticketNumber || '—'}
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handlers.onViewDetails(ticket)}
                      className="font-mono text-xs font-semibold text-app-primary hover:opacity-80 whitespace-nowrap transition-colors"
                    >
                      {ticket.ticketNumber || '—'}
                    </button>
                  )}
                </td>
                <td className="px-3 py-2.5 align-middle max-w-[240px] lg:max-w-[320px]">
                  <p className="font-medium text-app truncate leading-snug" title={ticket.title}>
                    {ticket.title}
                  </p>
                  <p className="text-[11px] text-app-muted line-clamp-1 mt-0.5 leading-snug">
                    {ticket.description}
                  </p>
                </td>
                <td className="px-3 py-2.5 align-middle min-w-[132px] max-w-[160px]">
                  <div className="w-full min-w-0">
                    <StatusControl ticket={ticket} config={config} handlers={handlers} compact />
                  </div>
                  {isStaff && (
                    <div className="mt-1">
                      <SlaPill ticket={ticket} now={now} />
                    </div>
                  )}
                </td>
                <td className="px-3 py-2.5 align-middle whitespace-nowrap">
                  <PriorityBadge priority={ticket.priority} className="!text-[11px]" />
                </td>
                <td className="px-3 py-2.5 align-middle text-app-muted text-[11px] whitespace-nowrap hidden md:table-cell">
                  <div>{formatDate(ticket.createdAt)}</div>
                  <div className="mt-1">
                    <AgeBadge ticket={ticket} now={now} />
                  </div>
                  {completedAt && (
                    <div className="text-app-primary mt-0.5">Done {formatDate(completedAt)}</div>
                  )}
                </td>
                {showAllTickets && (
                  <td className="px-3 py-2.5 align-middle text-app-soft text-xs hidden lg:table-cell max-w-[160px]">
                    <UserChipInline user={ticket.creatorInfo} />
                  </td>
                )}
                {showAssigned && (
                  <td className="px-3 py-2.5 align-middle text-app-soft text-xs hidden lg:table-cell min-w-[140px] max-w-[180px]">
                    {adminMode && ticket.status !== 'closed' ? (
                      <AssignSelect ticket={ticket} config={config} handlers={handlers} compact />
                    ) : (
                      <UserChipInline user={ticket.assignedInfo} fallback="Unassigned" />
                    )}
                  </td>
                )}
                <td className="px-3 py-2.5 align-middle">
                  <div className="flex justify-end">
                    <TicketActions ticket={ticket} config={config} handlers={handlers} layout="desktop-table" />
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
