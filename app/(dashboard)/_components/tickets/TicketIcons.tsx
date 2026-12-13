import type { TicketPriority, TicketStatus } from '@/types/ticket';

const ICON_CLASS = 'w-4 h-4';

function Icon({ path, className = ICON_CLASS }: { path: string; className?: string }) {
  return (
    <svg className={className} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={path} />
    </svg>
  );
}

const WARNING_PATH =
  'M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z';

const STATUS_ICON_PATHS: Record<TicketStatus, string> = {
  open: WARNING_PATH,
  'in-progress': 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
  'waiting-on-requester':
    'M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z',
  resolved: 'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
  closed: 'M5 13l4 4L19 7',
};

const PRIORITY_ICON_PATHS: Record<TicketPriority, string> = {
  critical: WARNING_PATH,
  high: 'M7 11l5-5m0 0l5 5m-5-5v12',
  medium: 'M5 10h14',
  low: 'M7 13l5 5m0 0l5-5m-5 5V6',
};

export function StatusIcon({ status }: { status: TicketStatus }) {
  const path = STATUS_ICON_PATHS[status];
  return path ? <Icon path={path} /> : null;
}

export function PriorityIcon({ priority }: { priority: TicketPriority }) {
  const path = PRIORITY_ICON_PATHS[priority];
  return path ? <Icon path={path} /> : null;
}

/** Small status marker used inside the status dropdown (dot for active states, check for finished). */
export function StatusIndicator({
  status,
  onSolid = false,
}: {
  status: TicketStatus;
  onSolid?: boolean;
}) {
  const dot = (activeColor: string) => (
    <span
      className={`inline-block h-2.5 w-2.5 rounded-full shrink-0 ${
        onSolid ? 'bg-current opacity-90' : activeColor
      }`}
      aria-hidden="true"
    />
  );

  switch (status) {
    case 'open':
      return dot('bg-cyan-400');
    case 'in-progress':
      return dot('bg-amber-400');
    case 'waiting-on-requester':
      return dot('bg-violet-400');
    case 'resolved':
      return <Icon className="w-3.5 h-3.5 shrink-0" path="M5 13l4 4L19 7" />;
    case 'closed':
    default:
      return (
        <Icon
          className="w-3.5 h-3.5 shrink-0"
          path="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
        />
      );
  }
}
