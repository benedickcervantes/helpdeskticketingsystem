'use client';

import { useCallback, useState } from 'react';
import { getErrorMessage } from '@/lib/api/client';
import { fetchTicketPage } from '@/lib/api/tickets';
import {
  ALL_TICKET_EXPORT_COLUMN_KEYS,
  exportTicketsExcel,
  exportTicketsPdf,
  type TicketExportColumnKey,
} from '@/lib/utils/exportTickets';
import type { ApiTicket } from '@/types/ticket';
import type { TicketQuery } from './useTicketQueue';

/** The API caps a page at 100 rows. */
const EXPORT_PAGE_SIZE = 100;
/** Safety valve so an export can never pull the whole database into the browser. */
const MAX_EXPORT_ROWS = 2000;

async function fetchAllMatching(query: TicketQuery): Promise<{ rows: ApiTicket[]; truncated: boolean }> {
  const rows: ApiTicket[] = [];
  let page = 1;
  let totalPages = 1;
  let total = 0;

  do {
    const data = await fetchTicketPage({ ...query, page, limit: EXPORT_PAGE_SIZE });
    rows.push(...data.items);
    totalPages = data.totalPages;
    total = data.total;
    page += 1;
  } while (page <= totalPages && rows.length < MAX_EXPORT_ROWS);

  return { rows: rows.slice(0, MAX_EXPORT_ROWS), truncated: total > MAX_EXPORT_ROWS };
}

interface UseTicketExportOptions {
  /** Current server-side filters: the export covers every match, not just the visible page. */
  query: TicketQuery;
  filterSummary: string;
  matchCount: number;
}

export function useTicketExport({ query, filterSummary, matchCount }: UseTicketExportOptions) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const run = useCallback(
    async (
      format: 'excel' | 'pdf',
      columns: TicketExportColumnKey[] = ALL_TICKET_EXPORT_COLUMN_KEYS,
    ) => {
      if (exporting) return;
      if (!columns.length) {
        setError('Select at least one column to export.');
        setDialogOpen(true);
        return;
      }

      setExporting(true);
      setError('');
      setNotice('');
      try {
        if (matchCount === 0) {
          setError('No tickets match the current filters to export.');
          return;
        }
        const { rows, truncated } = await fetchAllMatching(query);
        if (format === 'excel') {
          await exportTicketsExcel(rows, filterSummary, columns);
        } else {
          exportTicketsPdf(rows, filterSummary, columns);
        }
        setNotice(
          `Exported ${rows.length} ticket${rows.length === 1 ? '' : 's'} to ${format === 'excel' ? 'Excel' : 'PDF'}.` +
            (truncated ? ` Limited to the first ${MAX_EXPORT_ROWS}; narrow the filters to export the rest.` : ''),
        );
        setDialogOpen(false);
      } catch (err) {
        setError(getErrorMessage(err, 'Export failed'));
      } finally {
        setExporting(false);
      }
    },
    [exporting, matchCount, query, filterSummary],
  );

  return {
    dialogOpen,
    openDialog: () => setDialogOpen(true),
    closeDialog: () => setDialogOpen(false),
    exporting,
    notice,
    error,
    run,
  };
}
