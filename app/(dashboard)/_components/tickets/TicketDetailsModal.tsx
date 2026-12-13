'use client';

import TicketConversation from '@/app/(dashboard)/_components/TicketConversation';
import type { TicketAttachment } from '@/types/ticket';
import type { AssignableUser, TicketRecord, TicketViewConfig } from './types';
import {
  FeedbackRatingPanel,
  PriorityBadge,
  SlaPill,
  StatusBadge,
} from './TicketBadges';
import SlaPanel from './SlaPanel';
import { UserAvatar, UserChip } from './UserDisplay';
import { canGiveFeedback, isWaitingOnMe } from './TicketRowActions';
import {
  WAITING_AUTO_CLOSE_DAYS,
  formatDate,
  getCompletedDate,
  hasMeaningfulUpdate,
} from './ticketMeta';

interface TicketDetailsModalProps {
  ticket: TicketRecord;
  config: TicketViewConfig;
  currentUserRole?: string;
  assignableUsers: AssignableUser[];
  assigning: boolean;
  focusConversation: boolean;
  onClose: () => void;
  onAssign: (assignedToId: string | null) => void;
  onGiveFeedback: () => void;
  onImageClick: (attachment: TicketAttachment) => void;
}

function SectionHeader({
  title,
  iconPath,
  tone = 'primary',
}: {
  title: string;
  iconPath: string;
  tone?: 'primary' | 'purple' | 'amber';
}) {
  const toneClass = {
    primary: 'bg-app-primary-soft text-app-primary',
    purple: 'bg-purple-500/15 text-purple-400',
    amber: 'bg-amber-500/15 text-amber-400',
  }[tone];

  return (
    <div className="flex items-center gap-2 mb-3">
      <div className={`p-1.5 rounded-lg ${toneClass}`}>
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={iconPath} />
        </svg>
      </div>
      <h4 className="text-sm sm:text-base font-semibold text-app">{title}</h4>
    </div>
  );
}

export default function TicketDetailsModal({
  ticket,
  config,
  currentUserRole,
  assignableUsers,
  assigning,
  focusConversation,
  onClose,
  onAssign,
  onGiveFeedback,
  onImageClick,
}: TicketDetailsModalProps) {
  const { adminMode, showAllTickets, isStaff, currentUserId, now } = config;
  const completedAt = getCompletedDate(ticket);
  const attachments = ticket.attachments ?? [];
  const department = ticket.creatorInfo?.department;
  const waitingOnMe = isWaitingOnMe(ticket, config);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-sm animate-slide-up-fade"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Ticket Details"
        className="relative w-full max-w-5xl max-h-[92dvh] flex flex-col overflow-hidden rounded-2xl border border-app bg-app-panel shadow-xl animate-scale-in"
      >
        <div className="absolute inset-x-0 top-0 h-0.5 bg-app-primary z-10" />

        {/* Header */}
        <div className="flex items-start justify-between gap-3 p-4 sm:p-5 border-b border-app-subtle bg-app-panel shrink-0">
          <div className="flex items-start gap-3 min-w-0">
            <div className="flex h-10 w-10 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-xl bg-app-primary-soft text-app-primary ring-1 ring-app-primary/20">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-xl font-bold text-app truncate">Ticket Details</h2>
              {ticket.ticketNumber ? (
                <p className="mt-0.5 text-xs sm:text-sm flex items-center gap-1.5 flex-wrap">
                  <span className="text-app-muted">Ticket No.</span>
                  <span className="text-app-primary font-mono font-semibold">{ticket.ticketNumber}</span>
                </p>
              ) : (
                <p className="mt-0.5 text-xs text-app-muted truncate">#{ticket.id}</p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-app-muted hover:text-app transition-all duration-200 rounded-lg hover:bg-app-surface-3 hover:rotate-90 shrink-0"
            aria-label="Close"
          >
            <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-5 space-y-4 sm:space-y-5">
          <section className="app-card group relative overflow-hidden rounded-xl border p-4 sm:p-5">
            <div className="accent-hover-line bg-app-primary" aria-hidden="true" />
            <h3 className="text-base sm:text-lg font-bold text-app leading-snug break-words">{ticket.title}</h3>
            <div className="flex flex-wrap gap-2 mt-3">
              <StatusBadge status={ticket.status} size="md" />
              <PriorityBadge priority={ticket.priority} size="md" />
              {isStaff && <SlaPill ticket={ticket} now={now} />}
              {(adminMode || showAllTickets) && ticket.assignedInfo && (
                <span className="px-2.5 py-1 rounded-lg text-xs font-medium border inline-flex items-center gap-1.5 bg-app-surface-3 text-blue-400 border-blue-500/40">
                  <UserAvatar user={ticket.assignedInfo} size="xs" />
                  <span className="truncate max-w-[140px] sm:max-w-none">
                    {ticket.assignedInfo.name || ticket.assignedInfo.email}
                  </span>
                </span>
              )}
            </div>
          </section>

          {waitingOnMe && (
            <div className="rounded-xl border border-violet-500/40 bg-violet-500/10 px-4 py-3 text-sm text-app">
              <p className="font-semibold">IT support is waiting for your reply.</p>
              <p className="mt-0.5 text-app-soft">
                Answer in the conversation below to continue. Tickets with no reply for{' '}
                {WAITING_AUTO_CLOSE_DAYS} days are closed automatically.
              </p>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {/* Description */}
            <section className="app-card lg:col-span-2 rounded-xl border p-4 sm:p-5">
              <SectionHeader title="Description" iconPath="M4 6h16M4 12h16M4 18h10" />
              <p className="text-sm text-app-soft leading-relaxed whitespace-pre-wrap break-words">
                {ticket.description}
              </p>

              {attachments.length > 0 && (
                <div className="mt-5 pt-4 border-t border-app-subtle">
                  <SectionHeader
                    title={`Screenshots (${attachments.length})`}
                    tone="purple"
                    iconPath="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                  />
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                    {attachments.map((attachment) => (
                      <button
                        key={attachment.id}
                        type="button"
                        onClick={() => onImageClick(attachment)}
                        className="group relative rounded-xl overflow-hidden border border-app-subtle bg-app-surface-2/80 aspect-square hover:border-app-primary transition-colors"
                      >
                        {attachment.url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={attachment.url}
                            alt={attachment.fileName || 'Ticket attachment'}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-app-muted text-xs px-2 text-center">
                            Unavailable
                          </div>
                        )}
                        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-2 py-1.5">
                          <p className="text-[10px] sm:text-xs text-app-soft truncate">
                            {attachment.fileName || 'Screenshot'}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* Information */}
            <section className="app-card rounded-xl border p-4 sm:p-5">
              <SectionHeader
                title="Information"
                iconPath="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
              />
              <div className="space-y-3">
                <div>
                  <span className="text-app-muted text-xs block mb-1">Ticket Number</span>
                  <span className="text-app-primary font-mono text-sm font-semibold bg-app-primary-soft px-2 py-1 rounded-lg inline-block border border-app-primary/25">
                    {ticket.ticketNumber || 'N/A'}
                  </span>
                </div>
                {adminMode && (
                  <div>
                    <span className="text-app-muted text-xs block mb-1">Internal ID</span>
                    <span className="text-app-muted font-mono text-[10px] bg-app-surface-2/50 px-2 py-1 rounded-lg break-all inline-block">
                      {ticket.id}
                    </span>
                  </div>
                )}
                <div>
                  <span className="text-app-muted text-xs block mb-1">Created</span>
                  <span className="text-app text-sm">{formatDate(ticket.createdAt)}</span>
                </div>
                {completedAt ? (
                  <div>
                    <span className="text-app-muted text-xs block mb-1">
                      {ticket.autoResolved ? 'Auto-resolved' : 'Completed'}
                    </span>
                    <span className="text-app-primary text-sm">{formatDate(completedAt)}</span>
                  </div>
                ) : hasMeaningfulUpdate(ticket) ? (
                  <div>
                    <span className="text-app-muted text-xs block mb-1">Last Updated</span>
                    <span className="text-app text-sm">{formatDate(ticket.updatedAt)}</span>
                  </div>
                ) : null}
                {ticket.waitingSince && ticket.status === 'waiting-on-requester' && (
                  <div>
                    <span className="text-app-muted text-xs block mb-1">Waiting since</span>
                    <span className="text-violet-400 text-sm">{formatDate(ticket.waitingSince)}</span>
                  </div>
                )}
                {showAllTickets && ticket.creatorInfo && (
                  <div>
                    <span className="text-app-muted text-xs block mb-1.5">Created by</span>
                    <UserChip user={ticket.creatorInfo} />
                  </div>
                )}
                {adminMode && ticket.status !== 'closed' && (
                  <div>
                    <span className="text-app-muted text-xs block mb-1.5">Assign to</span>
                    <select
                      value={ticket.assignedTo || ''}
                      onChange={(e) => onAssign(e.target.value || null)}
                      disabled={assigning}
                      className="app-field w-full border rounded-xl px-3 py-2.5 text-sm focus:outline-none disabled:opacity-50"
                    >
                      <option value="">Unassigned</option>
                      {assignableUsers.map((user) => (
                        <option key={user.id} value={user.id}>
                          {user.name || user.email}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
              </div>
            </section>
          </div>

          {isStaff && ticket.sla && <SlaPanel sla={ticket.sla} now={now} />}

          {(ticket.category || department) && (
            <section className="app-card rounded-xl border p-4 sm:p-5">
              <SectionHeader
                title="Additional Details"
                tone="amber"
                iconPath="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z"
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {ticket.category && (
                  <div className="rounded-xl bg-app-surface-2/50 border border-app-subtle px-3 py-2.5">
                    <span className="text-app-muted text-xs block mb-0.5">Category</span>
                    <span className="text-app font-medium text-sm capitalize break-words">{ticket.category}</span>
                  </div>
                )}
                {department && (
                  <div className="rounded-xl bg-app-surface-2/50 border border-app-subtle px-3 py-2.5">
                    <span className="text-app-muted text-xs block mb-0.5">Requester department</span>
                    <span className="text-app font-medium text-sm break-words">{department}</span>
                  </div>
                )}
              </div>
            </section>
          )}

          <FeedbackRatingPanel ticket={ticket} />

          {/* Conversation: creator + staff only (enforced in TicketConversation + API) */}
          <TicketConversation
            ticketId={ticket.id}
            ticketStatus={ticket.status}
            createdBy={ticket.createdBy || ticket.creatorInfo?.id}
            currentUserId={currentUserId}
            currentUserRole={currentUserRole}
            onImageClick={onImageClick}
            scrollIntoViewOnMount={focusConversation}
          />
        </div>

        {/* Footer */}
        <div className="shrink-0 flex flex-col-reverse sm:flex-row gap-2 sm:justify-end p-4 sm:p-5 border-t border-app bg-app-surface-2/50">
          {canGiveFeedback(ticket, config) && (
            <button
              type="button"
              onClick={onGiveFeedback}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-sm font-semibold transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
              </svg>
              Give Feedback
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-app-primary hover:opacity-90 text-app-on-primary rounded-xl text-sm font-semibold transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
