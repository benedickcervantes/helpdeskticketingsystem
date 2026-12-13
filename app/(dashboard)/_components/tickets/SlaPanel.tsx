import type { SlaState, TicketSla } from '@/types/ticket';
import { SLA_STATE_CLASS, SLA_STATE_LABELS, formatDuration } from './ticketMeta';

interface TargetRowProps {
  label: string;
  dueAt: string;
  state: SlaState;
  doneAt: string | null;
  now: number;
  paused: boolean;
}

function TargetRow({ label, dueAt, state, doneAt, now, paused }: TargetRowProps) {
  const dueMs = new Date(dueAt).getTime();
  let detail: string;
  if (doneAt) {
    const earlyBy = dueMs - new Date(doneAt).getTime();
    detail =
      earlyBy >= 0
        ? `Done ${formatDuration(earlyBy)} before the target`
        : `Done ${formatDuration(earlyBy)} after the target`;
  } else if (paused) {
    detail = 'Clock paused while waiting on the requester';
  } else if (dueMs >= now) {
    detail = `${formatDuration(dueMs - now)} remaining`;
  } else {
    detail = `${formatDuration(now - dueMs)} overdue`;
  }

  return (
    <div className="rounded-xl bg-app-surface-2/50 border border-app-subtle px-3 py-2.5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-app-muted text-xs">{label}</span>
        <span className={`text-xs font-semibold ${SLA_STATE_CLASS[state]}`}>
          {SLA_STATE_LABELS[state]}
        </span>
      </div>
      <p className="text-app text-sm mt-0.5">Target: {new Date(dueAt).toLocaleString()}</p>
      <p className="text-app-muted text-xs mt-0.5">{detail}</p>
    </div>
  );
}

/** Staff-only SLA summary shown in the ticket details dialog. */
export default function SlaPanel({ sla, now }: { sla: TicketSla; now: number }) {
  return (
    <section className="app-card rounded-xl border p-4 sm:p-5">
      <div className="flex items-center gap-2 mb-3">
        <div className="p-1.5 rounded-lg bg-app-primary-soft text-app-primary">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <h4 className="text-sm sm:text-base font-semibold text-app">Service level (SLA)</h4>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <TargetRow
          label="First response"
          dueAt={sla.firstResponse.dueAt}
          state={sla.firstResponse.state}
          doneAt={sla.firstResponse.respondedAt}
          now={now}
          paused={sla.paused}
        />
        <TargetRow
          label="Resolution"
          dueAt={sla.resolution.dueAt}
          state={sla.resolution.state}
          doneAt={sla.resolution.resolvedAt}
          now={now}
          paused={sla.paused}
        />
      </div>
    </section>
  );
}
