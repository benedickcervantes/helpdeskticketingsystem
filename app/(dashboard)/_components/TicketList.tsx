'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import FeedbackForm from '@/app/(dashboard)/_components/FeedbackForm';
import { ExportColumnDialog } from '@/lib/ui/ExportColumnDialog';
import { ExportMenu } from '@/lib/ui/ExportMenu';
import { TicketListSkeleton } from '@/lib/ui/DashboardSkeletons';
import {
  ALL_TICKET_EXPORT_COLUMN_KEYS,
  TICKET_EXPORT_COLUMN_SECTIONS,
} from '@/lib/utils/exportTickets';
import type { TicketAttachment } from '@/types/ticket';
import BulkActionBar from './tickets/BulkActionBar';
import ImageLightbox from './tickets/ImageLightbox';
import Pagination from './tickets/Pagination';
import TicketCard from './tickets/TicketCard';
import TicketCompactCard from './tickets/TicketCompactCard';
import TicketDetailsModal from './tickets/TicketDetailsModal';
import TicketEmptyState, { TicketLoadError } from './tickets/TicketEmptyState';
import TicketTable from './tickets/TicketTable';
import TicketToolbar from './tickets/TicketToolbar';
import { useAssignableUsers } from './tickets/hooks/useAssignableUsers';
import { useDebouncedValue, useNow } from '@/lib/hooks/useTiming';
import { useTicketActions } from './tickets/hooks/useTicketActions';
import { useTicketExport } from './tickets/hooks/useTicketExport';
import { useTicketModal } from './tickets/hooks/useTicketModal';
import { useTicketQueue } from './tickets/hooks/useTicketQueue';
import { useTicketSelection } from './tickets/hooks/useTicketSelection';
import { hydrateTicket, useUserCache } from './tickets/hooks/useUserCache';
import {
  DEFAULT_FILTERS,
  buildFilterSummary,
  buildTicketQuery,
  hasActiveFilters as filtersAreActive,
  type TicketFilterState,
} from './tickets/ticketFilters';
import type {
  TicketRecord,
  TicketRowHandlers,
  TicketSelection,
  TicketViewConfig,
  ViewMode,
} from './tickets/types';

interface TicketListProps {
  /** Everyone's tickets (shared queue). */
  showAllTickets?: boolean;
  /** Only the signed-in user's tickets, even inside the shared queue layout. */
  showUserTicketsOnly?: boolean;
  /** Admin dashboard: assignment, status control, bulk actions, export. */
  adminMode?: boolean;
  /** Deep link: open this ticket's details on mount. */
  openTicketId?: string | null;
  openKey?: string | number | null;
  focusConversation?: boolean;
  /** Render only the details dialog (no list), e.g. from a notification link. */
  modalOnly?: boolean;
  onTicketModalClose?: (() => void) | null;
}

/** Tailwind `xl`: the breakpoint where the real table replaces the compact cards. */
const DESKTOP_TABLE_QUERY = '(min-width: 1280px)';

function useIsDesktopTable(): boolean {
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const media = window.matchMedia(DESKTOP_TABLE_QUERY);
    const update = () => setIsDesktop(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  return isDesktop;
}

/**
 * The ticket queue. Filtering, sorting and paging happen on the API; this component only holds the
 * UI state and wires the pieces in `./tickets` together.
 */
const TicketList = ({
  showAllTickets = false,
  showUserTicketsOnly = false,
  adminMode = false,
  openTicketId = null,
  focusConversation = false,
  modalOnly = false,
  openKey = null,
  onTicketModalClose = null,
}: TicketListProps) => {
  const { currentUser, userProfile } = useAuth();
  const now = useNow();
  const isDesktopTable = useIsDesktopTable();

  const [mounted, setMounted] = useState(false);
  const [viewMode, setViewMode] = useState<ViewMode>('cards');
  const [filters, setFilters] = useState<TicketFilterState>(DEFAULT_FILTERS);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, 300);
  const [feedbackTicket, setFeedbackTicket] = useState<TicketRecord | null>(null);
  const [lightboxImage, setLightboxImage] = useState<TicketAttachment | null>(null);

  useEffect(() => setMounted(true), []);

  const role = String(userProfile?.role ?? currentUser?.role ?? '').toLowerCase();
  const isStaff = role === 'admin' || role === 'manager';
  const ownOnly = showUserTicketsOnly || (!showAllTickets && !adminMode);

  const { userCache, applyUsers } = useUserCache();
  useEffect(() => {
    if (userProfile) applyUsers([userProfile]);
  }, [userProfile, applyUsers]);

  const assignableUsers = useAssignableUsers(adminMode && !!currentUser, applyUsers);

  const query = useMemo(
    () => buildTicketQuery({ filters, search: debouncedSearch, ownOnly, adminMode }),
    [filters, debouncedSearch, ownOnly, adminMode],
  );

  const queue = useTicketQueue({
    query,
    enabled: !modalOnly && !!currentUser,
    applyUsers,
  });

  const rows = useMemo(
    () => queue.items.map((ticket) => hydrateTicket(ticket, userCache)),
    [queue.items, userCache],
  );

  const actions = useTicketActions({ reload: queue.reload });
  const modal = useTicketModal({
    openTicketId,
    openKey,
    focusConversation,
    onTicketModalClose,
    userCache,
    applyUsers,
  });

  const selectionState = useTicketSelection(`${JSON.stringify(query)}|${queue.page}`);
  const allOnPageSelected = rows.length > 0 && rows.every((t) => selectionState.selectedIds.has(t.id));

  const filterSummary = buildFilterSummary(filters, debouncedSearch, adminMode, assignableUsers);
  const exporter = useTicketExport({ query, filterSummary, matchCount: queue.total });

  const config: TicketViewConfig = {
    adminMode,
    showAllTickets,
    showUserTicketsOnly,
    isStaff,
    currentUserId: currentUser?.uid,
    now,
  };

  const closeFeedbackForm = useCallback(() => {
    setFeedbackTicket(null);
    void queue.reload();
  }, [queue]);

  const handlers: TicketRowHandlers = {
    assignableUsers,
    assigningTicketId: actions.assigningTicketId,
    onViewDetails: modal.open,
    onFeedback: setFeedbackTicket,
    onStatusChange: actions.changeStatus,
    onAssign: actions.assign,
  };

  const selection: TicketSelection = {
    enabled: adminMode,
    selectedIds: selectionState.selectedIds,
    onToggle: selectionState.toggle,
  };

  const handleModalAssign = (assignedToId: string | null) => {
    if (!modal.selected) return;
    void actions.assign(modal.selected.id, assignedToId);
    const assignee = assignableUsers.find((user) => user.id === assignedToId);
    // Reflect the choice right away; the server echo confirms it.
    modal.patch({
      assignedTo: assignedToId,
      assignee: assignee
        ? {
            id: assignee.id,
            name: assignee.name,
            email: assignee.email,
            photoURL: assignee.photoURL || assignee.photo_url || null,
          }
        : null,
    });
  };

  const handleBulk = async (change: Parameters<typeof actions.applyBulk>[1]) => {
    const result = await actions.applyBulk([...selectionState.selectedIds], change);
    // Keep only the tickets that failed checked, so the admin can see and retry them.
    if (result) {
      selectionState.setAll(result.results.filter((r) => !r.ok).map((r) => r.ticketId));
    }
  };

  const resetFilters = () => {
    setSearch('');
    setFilters(DEFAULT_FILTERS);
  };

  const overlays = (
    <>
      {modal.selected && (
        <TicketDetailsModal
          ticket={modal.selected}
          config={config}
          currentUserRole={currentUser?.role || userProfile?.role}
          assignableUsers={assignableUsers}
          assigning={actions.assigningTicketId === modal.selected.id}
          focusConversation={focusConversation}
          onClose={modal.close}
          onAssign={handleModalAssign}
          onGiveFeedback={() => {
            const ticket = modal.selected;
            modal.close();
            if (ticket) setFeedbackTicket(ticket);
          }}
          onImageClick={setLightboxImage}
        />
      )}
      <ImageLightbox image={lightboxImage} onClose={() => setLightboxImage(null)} />
      <FeedbackForm
        ticketId={feedbackTicket?.id}
        ticketTitle={feedbackTicket?.title}
        isOpen={!!feedbackTicket}
        onClose={closeFeedbackForm}
      />
    </>
  );

  if (!mounted) return null;
  if (modalOnly) return <div>{overlays}</div>;
  if (queue.loading) return <TicketListSkeleton />;

  const filtersActive = filtersAreActive(filters, debouncedSearch, adminMode);
  const effectiveViewMode = viewMode === 'auto' ? (isDesktopTable ? 'table' : 'cards') : viewMode;
  const hasRows = rows.length > 0;
  const counts = queue.stats ? (ownOnly ? queue.stats.mine : queue.stats) : null;

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <TicketToolbar
          search={search}
          onSearchChange={setSearch}
          filters={filters}
          onFilterChange={(patch) => setFilters((prev) => ({ ...prev, ...patch }))}
          onReset={resetFilters}
          hasActiveFilters={filtersActive}
          stats={queue.stats}
          counts={counts}
          showQuickViewCounts={!ownOnly}
          adminMode={adminMode}
          isStaff={isStaff}
          assignableUsers={assignableUsers}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
          isDesktopTable={isDesktopTable}
          exportMenu={
            adminMode ? (
              <ExportMenu
                className="w-full sm:w-auto"
                disabled={queue.total === 0}
                exporting={exporter.exporting}
                onCustomize={exporter.openDialog}
                onExportExcel={() => exporter.run('excel')}
                onExportPdf={() => exporter.run('pdf')}
              />
            ) : undefined
          }
        />

        <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-app-muted">
          <span aria-live="polite">
            {queue.total} ticket{queue.total === 1 ? '' : 's'}
            {debouncedSearch.trim() && ` matching "${debouncedSearch.trim()}"`}
            {filtersActive && !debouncedSearch.trim() && ' match the current filters'}
            </span>
          {adminMode && hasRows && (
                <button
                  type="button"
              onClick={() =>
                allOnPageSelected
                  ? selectionState.clear()
                  : selectionState.setAll(rows.map((t) => t.id))
              }
              className="-my-2 py-2 pl-2 text-xs font-medium text-app-primary hover:underline"
            >
              {allOnPageSelected ? 'Deselect this page' : 'Select all on this page'}
              </button>
            )}
          </div>

        {adminMode && exporter.notice && (
          <div className="rounded-lg border border-app-primary/30 bg-app-primary-soft/40 px-3 py-2 text-sm text-app-primary">
            {exporter.notice}
          </div>
        )}
        {adminMode && exporter.error && (
          <div className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-sm text-rose-600">
            {exporter.error}
          </div>
        )}
      </div>

      {adminMode && (
        <ExportColumnDialog
          open={exporter.dialogOpen}
          titleId="ticket-export-columns"
          allColumnKeys={ALL_TICKET_EXPORT_COLUMN_KEYS}
          columnSections={TICKET_EXPORT_COLUMN_SECTIONS}
          filterSummary={filterSummary}
          exporting={exporter.exporting}
          onClose={exporter.closeDialog}
          onExport={exporter.run}
        />
      )}

      {queue.error && !hasRows ? (
        <TicketLoadError message={queue.error} onRetry={() => void queue.reload()} />
      ) : !hasRows ? (
        <TicketEmptyState
          hasActiveFilters={filtersActive}
          showAllTickets={showAllTickets}
          onClearFilters={resetFilters}
        />
      ) : (
        <div
          aria-busy={queue.fetching}
          className={`space-y-4 transition-opacity ${queue.fetching ? 'opacity-60' : ''}`}
        >
          {queue.error && (
            <div role="alert" className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-sm text-rose-600">
              {queue.error}
                        </div>
                      )}

          {effectiveViewMode === 'cards' ? (
            <div className="space-y-3 sm:space-y-4">
              {rows.map((ticket) => (
                <TicketCard
                  key={ticket.id}
                          ticket={ticket}
                  config={config}
                  handlers={handlers}
                  selection={selection}
                />
          ))}
        </div>
          ) : !isDesktopTable ? (
        <div className="space-y-3">
              {rows.map((ticket) => (
                <TicketCompactCard
                  key={ticket.id}
                  ticket={ticket}
                  config={config}
                  handlers={handlers}
                  selection={selection}
                />
              ))}
        </div>
          ) : (
            <TicketTable
              tickets={rows}
              config={config}
              handlers={handlers}
              selection={selection}
              allOnPageSelected={allOnPageSelected}
              onToggleAllOnPage={() =>
                allOnPageSelected
                  ? selectionState.clear()
                  : selectionState.setAll(rows.map((t) => t.id))
              }
            />
          )}

          <Pagination
            page={queue.page}
            totalPages={queue.totalPages}
            total={queue.total}
            pageSize={queue.pageSize}
            disabled={queue.fetching}
            onPageChange={(page) => {
              queue.setPage(page);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        </div>
      )}

      {adminMode && (
        <BulkActionBar
          count={selectionState.selectedIds.size}
          busy={actions.bulkBusy}
          assignableUsers={assignableUsers}
          onApplyStatus={(status) => void handleBulk({ status })}
          onApplyAssignee={(assignedToId) => void handleBulk({ assignedToId })}
          onClear={selectionState.clear}
        />
      )}

      {overlays}
    </div>
  );
};

export default TicketList;
