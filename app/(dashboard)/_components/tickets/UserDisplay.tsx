import type { TicketUserInfo } from '@/types/ticket';

type AvatarSize = 'xs' | 'sm' | 'md';

const SIZE_CLASSES: Record<AvatarSize, string> = {
  xs: 'w-5 h-5 text-[10px]',
  sm: 'w-7 h-7 text-xs',
  md: 'w-9 h-9 text-sm',
};

export function UserAvatar({
  user,
  size = 'sm',
  className = '',
}: {
  user: TicketUserInfo | null | undefined;
  size?: AvatarSize;
  className?: string;
}) {
  const photoURL = user?.photoURL || user?.photo_url;
  const displayName = user?.name || user?.email || 'User';
  const sizeClass = SIZE_CLASSES[size];

  if (photoURL) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={photoURL}
        alt={displayName}
        className={`${sizeClass} rounded-full object-cover border border-app-subtle flex-shrink-0 ${className}`}
      />
    );
  }

  return (
    <div
      className={`${sizeClass} rounded-full bg-app-primary flex items-center justify-center text-app-on-primary font-semibold border border-app-subtle flex-shrink-0 ${className}`}
      aria-hidden="true"
    >
      {displayName.charAt(0).toUpperCase()}
    </div>
  );
}

export function UserChip({
  user,
  label,
  size = 'sm',
}: {
  user: TicketUserInfo | null | undefined;
  label?: string;
  size?: AvatarSize;
}) {
  if (!user) return null;

  return (
    <div className="flex items-center gap-2 min-w-0">
      <UserAvatar user={user} size={size} />
      <div className="min-w-0 text-left">
        {label && (
          <p className="text-[10px] uppercase tracking-wide text-app-muted leading-none mb-0.5">{label}</p>
        )}
        <p className="text-xs sm:text-sm text-app-soft truncate">{user.name || user.email}</p>
      </div>
    </div>
  );
}

export function UserChipInline({
  user,
  fallback = '—',
}: {
  user: TicketUserInfo | null | undefined;
  fallback?: string;
}) {
  if (!user) {
    return <span className="text-app-muted">{fallback}</span>;
  }

  return (
    <span className="inline-flex items-center gap-1.5 min-w-0 max-w-full">
      <UserAvatar user={user} size="xs" />
      <span className="truncate">{user.name || user.email}</span>
    </span>
  );
}

/** Placeholder shown where a ticket has no assignee yet. */
export function UnassignedChip() {
  return (
    <div className="flex items-center gap-2 min-w-0">
      <div className="w-7 h-7 rounded-full border border-dashed border-app flex items-center justify-center text-app-muted flex-shrink-0">
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
        </svg>
      </div>
      <div className="min-w-0 text-left">
        <p className="text-[10px] uppercase tracking-wide text-app-muted leading-none mb-0.5">Assigned to</p>
        <p className="text-xs sm:text-sm text-app-muted">Unassigned</p>
      </div>
    </div>
  );
}
