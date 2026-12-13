'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { getErrorMessage } from '@/lib/api/client';
import {
  fetchTicketPage,
  fetchTicketStats,
  type TicketListQuery,
} from '@/lib/api/tickets';
import { subscribeTicketEvents } from '@/lib/realtime/socketClient';
import type { ApiTicket, TicketStats } from '@/types/ticket';
import { collectUsers } from './useUserCache';

export const TICKET_PAGE_SIZE = 20;

/** Realtime bursts (several events in a row) collapse into a single refetch. */
const REALTIME_REFETCH_DELAY_MS = 500;

export type TicketQuery = Omit<TicketListQuery, 'page' | 'limit'>;

interface UseTicketQueueOptions {
  query: TicketQuery;
  enabled: boolean;
  applyUsers: (users: ReturnType<typeof collectUsers>) => void;
}

/**
 * Server-driven ticket queue: one page at a time, filtered/sorted by the API, plus the dashboard
 * counters. Stale responses are aborted, and realtime events patch the visible row and trigger a
 * debounced refetch so ordering and filters stay correct.
 */
export function useTicketQueue({ query, enabled, applyUsers }: UseTicketQueueOptions) {
  const queryKey = JSON.stringify(query);
  // The query object is rebuilt by the caller on every render; its serialized form is the identity.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const stableQuery = useMemo(() => query, [queryKey]);

  const [items, setItems] = useState<ApiTicket[]>([]);
  const [totals, setTotals] = useState({ total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [fetching, setFetching] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<TicketStats | null>(null);

  // Page is remembered together with the query it belongs to, so changing any filter resets to 1.
  const [pageState, setPageState] = useState({ key: queryKey, page: 1 });
  const page = pageState.key === queryKey ? pageState.page : 1;
  const setPage = useCallback(
    (next: number) => setPageState({ key: queryKey, page: next }),
    [queryKey],
  );

  const abortRef = useRef<AbortController | null>(null);

  const loadPage = useCallback(
    async (options: { silent?: boolean } = {}) => {
      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;
      if (!options.silent) setFetching(true);

      try {
        const data = await fetchTicketPage(
          { ...stableQuery, page, limit: TICKET_PAGE_SIZE },
          { signal: controller.signal },
        );
        if (controller.signal.aborted) return;

        // The last page emptied out (tickets moved/removed): step back instead of showing nothing.
        if (data.items.length === 0 && data.total > 0 && page > 1) {
          setPage(data.totalPages);
          return;
        }

        applyUsers(collectUsers(data.items));
        setItems(data.items);
        setTotals({ total: data.total, totalPages: Math.max(1, data.totalPages) });
        setError(null);
      } catch (err) {
        if (controller.signal.aborted) return;
        setError(getErrorMessage(err, 'Failed to load tickets'));
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
          setFetching(false);
        }
      }
    },
    [stableQuery, page, applyUsers, setPage],
  );

  const loadStats = useCallback(async () => {
    try {
      const next = await fetchTicketStats();
      if (next) setStats(next);
    } catch {
      // Counters are decorative; the list itself reports errors.
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;
    void loadPage();
    return () => abortRef.current?.abort();
  }, [enabled, loadPage]);

  useEffect(() => {
    if (enabled) void loadStats();
  }, [enabled, loadStats]);

  const reload = useCallback(
    () => Promise.all([loadPage({ silent: true }), loadStats()]).then(() => undefined),
    [loadPage, loadStats],
  );

  // Always call the latest reload from the long-lived socket handlers.
  const reloadRef = useRef(reload);
  useEffect(() => {
    reloadRef.current = reload;
  }, [reload]);

  useEffect(() => {
    if (!enabled) return;
    let timer: ReturnType<typeof setTimeout> | undefined;

    const scheduleReload = () => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => void reloadRef.current(), REALTIME_REFETCH_DELAY_MS);
    };

    const unsubscribe = subscribeTicketEvents(
      () => scheduleReload(),
      (updated) => {
        const ticket = updated as unknown as Partial<ApiTicket> | undefined;
        if (!ticket?.id) return;
        // Show the change immediately; the debounced refetch then settles ordering and filters.
        setItems((prev) =>
          prev.map((row) => (row.id === ticket.id ? ({ ...row, ...ticket } as ApiTicket) : row)),
        );
        scheduleReload();
      },
    );

    return () => {
      if (timer) clearTimeout(timer);
      unsubscribe();
    };
  }, [enabled]);

  return {
    items,
    page,
    setPage,
    total: totals.total,
    totalPages: totals.totalPages,
    pageSize: TICKET_PAGE_SIZE,
    loading,
    fetching,
    error,
    stats,
    reload,
  };
}
