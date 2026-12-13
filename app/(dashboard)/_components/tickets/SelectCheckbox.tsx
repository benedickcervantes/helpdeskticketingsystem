import type { TicketRecord, TicketSelection } from './types';

export default function SelectCheckbox({
  ticket,
  selection,
  className = '',
}: {
  ticket: TicketRecord;
  selection: TicketSelection;
  className?: string;
}) {
  if (!selection.enabled) return null;

  return (
    <input
      type="checkbox"
      checked={selection.selectedIds.has(ticket.id)}
      onChange={() => selection.onToggle(ticket.id)}
      aria-label={`Select ticket ${ticket.ticketNumber || ticket.id}`}
      className={`h-4 w-4 shrink-0 cursor-pointer rounded border-app accent-[var(--app-primary)] ${className}`}
    />
  );
}
