'use client';

import { useCallback, useState } from 'react';
import { getErrorMessage } from '@/lib/api/client';
import { assignTicket, bulkUpdateTickets, updateTicketStatus } from '@/lib/api/tickets';
import { useToast } from '@/lib/contexts/ToastContext';
import type { BulkUpdateResult, TicketStatus } from '@/types/ticket';
import { statusLabel } from '../ticketMeta';

interface UseTicketActionsOptions {
  /** Refetch the list and counters after a change. */
  reload: () => Promise<void>;
}

export interface BulkChange {
  status?: TicketStatus;
  /** A user id, or null to unassign. */
  assignedToId?: string | null;
}

/** Status / assignment / bulk mutations, with consistent toasts and a refresh afterwards. */
export function useTicketActions({ reload }: UseTicketActionsOptions) {
  const toast = useToast();
  const [assigningTicketId, setAssigningTicketId] = useState<string | null>(null);
  const [bulkBusy, setBulkBusy] = useState(false);

  const changeStatus = useCallback(
    async (ticketId: string, status: TicketStatus) => {
      try {
        await updateTicketStatus(ticketId, status);
        toast.success(`Ticket status updated to ${statusLabel(status).toLowerCase()}.`);
        void reload();
      } catch (error) {
        console.error('Error updating ticket status:', error);
        toast.error(getErrorMessage(error, 'Failed to update ticket status'));
      }
    },
    [toast, reload],
  );

  const assign = useCallback(
    async (ticketId: string, assignedToId: string | null) => {
      setAssigningTicketId(ticketId);
      try {
        await assignTicket(ticketId, assignedToId);
        toast.success(assignedToId ? 'Ticket assigned successfully.' : 'Ticket unassigned.');
        void reload();
      } catch (error) {
        console.error('Error assigning ticket:', error);
        toast.error(getErrorMessage(error, 'Failed to assign ticket'));
      } finally {
        setAssigningTicketId(null);
      }
    },
    [toast, reload],
  );

  const applyBulk = useCallback(
    async (ticketIds: string[], change: BulkChange): Promise<BulkUpdateResult | null> => {
      setBulkBusy(true);
      try {
        const result = await bulkUpdateTickets({ ticketIds, ...change });
        if (result.failed === 0) {
          toast.success(
            `${result.succeeded} ticket${result.succeeded === 1 ? '' : 's'} updated.`,
          );
        } else {
          const firstError = result.results.find((r) => !r.ok)?.error;
          toast.error(
            `${result.succeeded} updated, ${result.failed} failed${firstError ? `: ${firstError}` : '.'}`,
          );
        }
        await reload();
        return result;
      } catch (error) {
        console.error('Bulk update failed:', error);
        toast.error(getErrorMessage(error, 'Bulk update failed'));
        return null;
      } finally {
        setBulkBusy(false);
      }
    },
    [toast, reload],
  );

  return { changeStatus, assign, applyBulk, assigningTicketId, bulkBusy };
}
