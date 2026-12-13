'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { fetchTicket } from '@/lib/api/tickets';
import { useToast } from '@/lib/contexts/ToastContext';
import { subscribeTicketEvents } from '@/lib/realtime/socketClient';
import { buildUrlWithoutTicketParams } from '@/lib/utils/ticketNavigation';
import type { ApiTicket, TicketUserInfo } from '@/types/ticket';
import type { TicketRecord } from '../types';
import { collectUsers, hydrateTicket } from './useUserCache';

interface UseTicketModalOptions {
  openTicketId: string | null;
  openKey: string | number | null;
  focusConversation: boolean;
  onTicketModalClose: (() => void) | null;
  userCache: Record<string, TicketUserInfo>;
  applyUsers: (users: TicketUserInfo[]) => void;
}

/**
 * The ticket details dialog: opening from a row or a deep link (`?ticket=…`), keeping the open
 * ticket in sync with realtime updates, and cleaning the URL up afterwards.
 */
export function useTicketModal({
  openTicketId,
  openKey,
  focusConversation,
  onTicketModalClose,
  userCache,
  applyUsers,
}: UseTicketModalOptions) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const toast = useToast();
  const [selectedRaw, setSelectedRaw] = useState<ApiTicket | null>(null);
  const openedSessionRef = useRef<string | null>(null);

  const selected: TicketRecord | null = useMemo(
    () => (selectedRaw ? hydrateTicket(selectedRaw, userCache) : null),
    [selectedRaw, userCache],
  );

  const clearUrlParams = useCallback(() => {
    if (!searchParams.get('ticket')) return;
    router.replace(buildUrlWithoutTicketParams(pathname, searchParams), { scroll: false });
  }, [router, pathname, searchParams]);

  const open = useCallback((ticket: ApiTicket) => setSelectedRaw(ticket), []);

  const close = useCallback(() => {
    setSelectedRaw(null);
    openedSessionRef.current = null;
    clearUrlParams();
    onTicketModalClose?.();
  }, [clearUrlParams, onTicketModalClose]);

  /** Apply a local change (e.g. a just-picked assignee) without waiting for the server echo. */
  const patch = useCallback((changes: Partial<ApiTicket>) => {
    setSelectedRaw((prev) => (prev ? { ...prev, ...changes } : prev));
  }, []);

  useEffect(() => {
    if (!selectedRaw) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedRaw, close]);

  // Keep the open ticket live.
  useEffect(
    () =>
      subscribeTicketEvents(undefined, (updated) => {
        const ticket = updated as unknown as ApiTicket | undefined;
        if (!ticket?.id) return;
        applyUsers(collectUsers([ticket]));
        setSelectedRaw((prev) => (prev && prev.id === ticket.id ? { ...prev, ...ticket } : prev));
      }),
    [applyUsers],
  );

  // Volatile callbacks (inline arrows from parents, router state) must not restart a deep-link
  // fetch that is already in flight, so the effect below reads them through a ref.
  const latest = useRef({ clearUrlParams, onTicketModalClose, applyUsers, toast, focusConversation });
  useEffect(() => {
    latest.current = { clearUrlParams, onTicketModalClose, applyUsers, toast, focusConversation };
  });

  // Deep link: /…?ticket=<id>[&open=<key>][&focus=conversation]
  useEffect(() => {
    if (!openTicketId) return;

    const sessionKey = `${openTicketId}:${openKey ?? ''}`;
    if (openedSessionRef.current === sessionKey) return;
    openedSessionRef.current = sessionKey;

    fetchTicket(openTicketId)
      .then((ticket) => {
        if (!ticket) throw new Error('Ticket not found');
        const current = latest.current;
        current.applyUsers(collectUsers([ticket]));
        setSelectedRaw(ticket);
        current.clearUrlParams();

        if (current.focusConversation) {
          setTimeout(() => {
            document
              .getElementById('ticket-conversation')
              ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }, 350);
        }
      })
      .catch(() => {
        const current = latest.current;
        current.toast.error(
          'That ticket could not be opened. It may have been removed or you may not have access.',
        );
        current.clearUrlParams();
        current.onTicketModalClose?.();
      });
  }, [openTicketId, openKey]);

  return { selected, open, close, patch };
}