'use client';

import { useCallback, useEffect, useState } from 'react';
import { subscribeUserProfileEvents } from '@/lib/realtime/socketClient';
import type { ApiTicket, TicketUserInfo } from '@/types/ticket';
import type { TicketRecord } from '../types';

type UserCache = Record<string, TicketUserInfo>;

const photoOf = (user: TicketUserInfo | null | undefined) =>
  user?.photoURL || user?.photo_url || null;

const idOf = (user: TicketUserInfo | null | undefined) => user?.id || user?.uid;

function mergeWithCache(
  user: TicketUserInfo | null | undefined,
  cache: UserCache,
): TicketUserInfo | null {
  const id = idOf(user);
  if (!user || !id) return user ?? null;
  const cached = cache[id];
  return {
    ...cached,
    ...user,
    id,
    name: user.name || cached?.name,
    email: user.email || cached?.email,
    photoURL: photoOf(user) || photoOf(cached),
  };
}

/** Attach creator/assignee details, preferring whatever the cache learned from realtime events. */
export function hydrateTicket(ticket: ApiTicket, cache: UserCache): TicketRecord {
  return {
    ...ticket,
    creatorInfo: mergeWithCache(ticket.creator, cache),
    assignedInfo: mergeWithCache(ticket.assignee, cache),
  };
}

export function collectUsers(tickets: ApiTicket[]): TicketUserInfo[] {
  const users: TicketUserInfo[] = [];
  for (const ticket of tickets) {
    if (ticket.creator) users.push(ticket.creator);
    if (ticket.assignee) users.push(ticket.assignee);
  }
  return users;
}

/**
 * Remembers names/avatars of people seen on tickets and keeps them fresh when a profile changes
 * (so a new avatar shows up everywhere without refetching the list).
 */
export function useUserCache() {
  const [userCache, setUserCache] = useState<UserCache>({});

  const applyUsers = useCallback((users: Array<TicketUserInfo | null | undefined>) => {
    if (!users.length) return;

    setUserCache((prev) => {
      const next = { ...prev };
      let changed = false;

      for (const user of users) {
        const id = idOf(user);
        if (!user || !id) continue;

        const entry: TicketUserInfo = {
          id,
          name: user.name || next[id]?.name,
          email: user.email || next[id]?.email,
          photoURL: photoOf(user) || photoOf(next[id]),
        };
        const previous = next[id];
        if (
          !previous ||
          previous.name !== entry.name ||
          previous.email !== entry.email ||
          previous.photoURL !== entry.photoURL
        ) {
          next[id] = entry;
          changed = true;
        }
      }

      return changed ? next : prev;
    });
  }, []);

  useEffect(
    () =>
      subscribeUserProfileEvents((user) => {
        if (user) applyUsers([user]);
      }),
    [applyUsers],
  );

  return { userCache, applyUsers };
}
