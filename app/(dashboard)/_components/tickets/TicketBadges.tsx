import type { ApiTicket } from '@/types/ticket';
import { PriorityIcon, StatusIcon } from './TicketIcons';
import {
  PRIORITY_BADGE_CLASS,
  STATUS_BADGE_CLASS,
  formatDate,
  getSlaBadge,
  getTicketAgeBadge,
  statusLabel,
} from './ticketMeta';

type BadgeSize = 'sm' | 'md';

const SIZE_CLASS: Record<BadgeSize, string> = {
  sm: 'px-2 py-1 text-xs rounded-lg',
  md: 'px-2.5 py-1 text-xs rounded-lg',
};

export function StatusBadge({
  status,
  size = 'sm',
  className = '',
}: {
  status: ApiTicket['status'];
  size?: BadgeSize;
  className?: string;
}) {
  return (
    <span
      className={`${SIZE_CLASS[size]} font-medium border inline-flex items-center gap-1 ${STATUS_BADGE_CLASS[status] ?? ''} ${className}`}
    >
      <StatusIcon status={status} />
      <span>{statusLabel(status)}</span>
    </span>
  );
}

export function PriorityBadge({
  priority,
  size = 'sm',
  className = '',
}: {
  priority: ApiTicket['priority'];
  size?: BadgeSize;
  className?: string;
}) {
  return (
    <span
      className={`${SIZE_CLASS[size]} font-medium border inline-flex items-center gap-1 ${PRIORITY_BADGE_CLASS[priority] ?? ''} ${className}`}
    >
      <PriorityIcon priority={priority} />
      <span className="capitalize">{priority}</span>
    </span>
  );
}

export function AgeBadge({ ticket, now }: { ticket: ApiTicket; now: number }) {
  const age = getTicketAgeBadge(ticket, now);
  if (!age) return null;
  return (
    <span className={`px-2 py-1 rounded-lg text-xs font-medium border ${age.className}`}>
      {age.label}
    </span>
  );
}

export function SlaPill({ ticket, now }: { ticket: ApiTicket; now: number }) {
  const badge = getSlaBadge(ticket, now);
  if (!badge) return null;
  return (
    <span
      title={badge.title}
      className={`px-2 py-1 rounded-lg text-xs font-medium border inline-flex items-center gap-1 ${badge.className}`}
    >
      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      {badge.label}
    </span>
  );
}

export function AttachmentBadge({ count }: { count: number }) {
  if (count <= 0) return null;
  return (
    <span className="px-2 py-1 rounded-lg text-xs font-medium border flex items-center gap-1 bg-app-surface-3 text-status-critical border-purple-500/40">
      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
      {count} photo{count > 1 ? 's' : ''}
    </span>
  );
}

function Stars({ rating }: { rating: number }) {
  return (
    <>
      {[1, 2, 3, 4, 5].map((star) => (
        <span key={star} className={star <= rating ? 'text-yellow-400' : 'text-app-muted'}>
          ★
        </span>
      ))}
    </>
  );
}

export function FeedbackRatingBadge({
  ticket,
  showSubmitter = false,
}: {
  ticket: ApiTicket;
  showSubmitter?: boolean;
}) {
  const feedback = ticket.feedback;
  if (!feedback?.rating) return null;
  const submitter = feedback.submittedBy;

  return (
    <span className="px-2 py-1 rounded-lg text-xs font-medium border flex items-center gap-1 bg-app-surface-3 text-yellow-400 border-yellow-500/40">
      <span className="flex items-center">
        <Stars rating={feedback.rating} />
      </span>
      <span>{feedback.rating}/5</span>
      {showSubmitter && submitter && (
        <span className="text-yellow-300/80 truncate max-w-[120px]">
          · {submitter.name || submitter.email}
        </span>
      )}
    </span>
  );
}

export function FeedbackRatingPanel({ ticket }: { ticket: ApiTicket }) {
  const feedback = ticket.feedback;
  if (!feedback?.rating) return null;
  const submitter = feedback.submittedBy;

  return (
    <div className="bg-yellow-500/10 rounded-lg sm:rounded-xl p-3 sm:p-4 md:p-6 border border-yellow-500/30">
      <div className="flex items-center gap-2 mb-3">
        <svg className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
        </svg>
        <h4 className="text-base sm:text-lg font-semibold text-app">User Feedback</h4>
      </div>
      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
        <div className="flex items-center gap-2 text-lg">
          <Stars rating={feedback.rating} />
          <span className="text-app font-semibold">{feedback.rating}/5</span>
        </div>
        {submitter && (
          <span className="text-sm text-app-soft">
            Rated by {submitter.name || submitter.email}
          </span>
        )}
        {feedback.createdAt && (
          <span className="text-sm text-app-muted">{formatDate(feedback.createdAt)}</span>
        )}
      </div>
    </div>
  );
}
