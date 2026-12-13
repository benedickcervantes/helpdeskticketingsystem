'use client';

import { useState } from 'react';
import type { TicketStatus } from '@/types/ticket';
import type { AssignableUser } from './types';

type BulkStatus = Extract<TicketStatus, 'in-progress' | 'waiting-on-requester' | 'resolved'>;

const BULK_STATUS_OPTIONS: Array<{ value: BulkStatus; label: string }> = [
  { value: 'in-progress', label: 'In Progress' },
  { value: 'waiting-on-requester', label: 'Waiting on requester' },
  { value: 'resolved', label: 'Resolved' },
];

const UNASSIGN = '__unassign__';

interface BulkActionBarProps {
  count: number;
  busy: boolean;
  assignableUsers: AssignableUser[];
  onApplyStatus: (status: BulkStatus) => void;
  onApplyAssignee: (assignedToId: string | null) => void;
  onClear: () => void;
}

/** Floating bar shown while tickets are checked: change status or assignee for all of them. */
export default function BulkActionBar({
  count,
  busy,
  assignableUsers,
  onApplyStatus,
  onApplyAssignee,
  onClear,
}: BulkActionBarProps) {
  const [status, setStatus] = useState<BulkStatus | ''>('');
  const [assignee, setAssignee] = useState('');

  if (count === 0) return null;

  const applyStatus = () => {
    if (!status) return;
    if (
      status === 'resolved' &&
      !window.confirm(
        `Mark ${count} ticket${count === 1 ? '' : 's'} as resolved? Requesters will be notified and resolved tickets cannot be reopened.`,
      )
    ) {
      return;
    }
    onApplyStatus(status);
    setStatus('');
  };

  const applyAssignee = () => {
    if (!assignee) return;
    onApplyAssignee(assignee === UNASSIGN ? null : assignee);
    setAssignee('');
  };

  const selectClass = 'app-select min-w-0 rounded-lg px-3 py-2 pr-9 text-sm disabled:opacity-50';
  const applyClass =
    'rounded-lg bg-app-primary px-3 py-2 text-sm font-semibold text-app-on-primary transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40';

  return (
    <div
      role="region"
      aria-label="Bulk actions"
      className="sticky bottom-4 z-30 mx-auto flex w-full max-w-5xl flex-col gap-3 rounded-2xl border border-app bg-app-panel p-3 shadow-2xl sm:flex-row sm:flex-wrap sm:items-center sm:p-4"
    >
      <p className="text-sm font-semibold text-app sm:mr-2">
        {count} ticket{count === 1 ? '' : 's'} selected
      </p>

      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as BulkStatus | '')}
          disabled={busy}
          aria-label="Bulk status"
          className={selectClass}
        >
          <option value="">Change status…</option>
          {BULK_STATUS_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
        <button type="button" onClick={applyStatus} disabled={busy || !status} className={applyClass}>
          Apply
        </button>

        <select
          value={assignee}
          onChange={(e) => setAssignee(e.target.value)}
          disabled={busy}
          aria-label="Bulk assignee"
          className={selectClass}
        >
          <option value="">Assign to…</option>
          <option value={UNASSIGN}>Unassigned</option>
          {assignableUsers.map((user) => (
            <option key={user.id} value={user.id}>
              {user.name || user.email}
            </option>
          ))}
        </select>
        <button type="button" onClick={applyAssignee} disabled={busy || !assignee} className={applyClass}>
          Assign
        </button>
      </div>

      <button
        type="button"
        onClick={onClear}
        disabled={busy}
        className="text-sm font-medium text-app-muted hover:text-app disabled:opacity-50"
      >
        {busy ? 'Working…' : 'Clear selection'}
      </button>
    </div>
  );
}
