'use client';

import { useCallback, useState } from 'react';

const EMPTY: ReadonlySet<string> = new Set();

/**
 * Checked-ticket state for bulk actions. The selection belongs to `scopeKey` (filters + page):
 * when that changes the selection is dropped, so nothing off-screen is ever acted on by accident.
 */
export function useTicketSelection(scopeKey: string) {
  const [state, setState] = useState<{ key: string; ids: ReadonlySet<string> }>({
    key: scopeKey,
    ids: EMPTY,
  });
  const selectedIds = state.key === scopeKey ? state.ids : EMPTY;

  const update = useCallback(
    (fn: (current: ReadonlySet<string>) => ReadonlySet<string>) =>
      setState((prev) => ({
        key: scopeKey,
        ids: fn(prev.key === scopeKey ? prev.ids : EMPTY),
      })),
    [scopeKey],
  );

  const toggle = useCallback(
    (ticketId: string) =>
      update((current) => {
        const next = new Set(current);
        if (next.has(ticketId)) next.delete(ticketId);
        else next.add(ticketId);
        return next;
      }),
    [update],
  );

  const setAll = useCallback((ids: string[]) => update(() => new Set(ids)), [update]);
  const clear = useCallback(() => update(() => EMPTY), [update]);

  return { selectedIds, toggle, setAll, clear };
}
