'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api/client';
import type { TicketUserInfo } from '@/types/ticket';
import type { AssignableUser } from '../types';

const ASSIGNABLE_ROLES = ['admin', 'manager'];

/** Active staff a ticket can be assigned to. Only loaded for admins. */
export function useAssignableUsers(
  enabled: boolean,
  applyUsers: (users: TicketUserInfo[]) => void,
): AssignableUser[] {
  const [users, setUsers] = useState<AssignableUser[]>([]);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;

    api
      .get<AssignableUser[]>('/api/v1/users/admin')
      .then((data) => {
        if (cancelled) return;
        const staff = (Array.isArray(data) ? data : []).filter(
          (user) => user.isActive !== false && ASSIGNABLE_ROLES.includes(String(user.role)),
        );
        setUsers(staff);
        applyUsers(staff);
      })
      .catch((error) => console.error('Error loading assignable users:', error));

    return () => {
      cancelled = true;
    };
  }, [enabled, applyUsers]);

  return users;
}
