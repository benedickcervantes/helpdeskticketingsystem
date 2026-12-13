'use client';

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useTheme } from '@/lib/contexts/ThemeContext';
import type { TicketStatus } from '@/types/ticket';
import { StatusIndicator } from './TicketIcons';
import { STATUS_CONFIRM_MESSAGES, statusLabel } from './ticketMeta';

interface StatusDropdownProps {
  currentStatus: TicketStatus;
  ticketId: string;
  ticketTitle?: string;
  assignedTo?: string | null;
  onStatusChange: (ticketId: string, status: TicketStatus) => void;
  compact?: boolean;
}

interface MenuPosition {
  top?: number;
  bottom?: number;
  left: number;
  width: number;
  maxHeight: number;
}

interface StatusColors {
  bg: string;
  hover: string;
  border: string;
  text: string;
}

interface StatusOption {
  value: TicketStatus;
  label: string;
}

const STATUS_OPTIONS: StatusOption[] = [
  { value: 'open', label: 'Open' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'waiting-on-requester', label: 'Waiting on requester' },
  { value: 'resolved', label: 'Mark Resolved' },
];

const LIGHT_COLORS: Record<TicketStatus, StatusColors> = {
  open: { bg: 'bg-cyan-100', hover: 'hover:bg-cyan-200/90', border: 'border-cyan-300', text: 'text-cyan-950' },
  'in-progress': { bg: 'bg-amber-100', hover: 'hover:bg-amber-200/90', border: 'border-amber-300', text: 'text-amber-950' },
  'waiting-on-requester': { bg: 'bg-violet-100', hover: 'hover:bg-violet-200/90', border: 'border-violet-300', text: 'text-violet-950' },
  resolved: { bg: 'bg-app-primary', hover: 'hover:opacity-90', border: 'border-app-primary', text: 'text-app-on-primary' },
  closed: { bg: 'bg-app-surface-3', hover: 'hover:bg-app-surface-2', border: 'border-app', text: 'text-app' },
};

const DARK_COLORS: Record<TicketStatus, StatusColors> = {
  open: { bg: 'bg-cyan-600', hover: 'hover:bg-cyan-500', border: 'border-cyan-500', text: 'text-white' },
  'in-progress': { bg: 'bg-amber-600', hover: 'hover:bg-amber-500', border: 'border-amber-500', text: 'text-white' },
  'waiting-on-requester': { bg: 'bg-violet-600', hover: 'hover:bg-violet-500', border: 'border-violet-500', text: 'text-white' },
  resolved: { bg: 'bg-app-primary', hover: 'hover:opacity-90', border: 'border-app-primary', text: 'text-app-on-primary' },
  closed: { bg: 'bg-app-surface-3', hover: 'hover:opacity-90', border: 'border-app', text: 'text-app' },
};

/**
 * Why a status can't be picked right now (mirrors `assertValidStatusTransition` on the API), or
 * null when it is allowed.
 */
export function getStatusDisabledReason(
  current: TicketStatus,
  target: TicketStatus,
  hasAssignee: boolean,
): string | null {
  if (current === target) return null;

  if (target === 'open' && current === 'waiting-on-requester') {
    return 'Move the ticket back to In Progress instead of Open';
  }
  if (target === 'in-progress' && current === 'open' && !hasAssignee) {
    return 'Assign a staff member before moving to In Progress';
  }
  if (target === 'waiting-on-requester' && current !== 'in-progress') {
    return 'Move the ticket to In Progress before waiting on the requester';
  }
  if (target === 'resolved') {
    if (current === 'open') return 'Move the ticket to In Progress before marking as Resolved';
    if (!hasAssignee) return 'Assign a staff member before marking as Resolved';
  }
  return null;
}

export default function StatusDropdown({
  currentStatus,
  ticketId,
  ticketTitle,
  assignedTo,
  onStatusChange,
  compact = false,
}: StatusDropdownProps) {
  const { theme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [pendingStatus, setPendingStatus] = useState<TicketStatus | null>(null);
  const [menuPos, setMenuPos] = useState<MenuPosition | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const hasAssignee = !!assignedTo;

  const colors = (theme === 'light' ? LIGHT_COLORS : DARK_COLORS)[currentStatus] ?? DARK_COLORS.open;

  const handleStatusSelect = (status: TicketStatus) => {
    if (status === currentStatus || getStatusDisabledReason(currentStatus, status, hasAssignee)) {
      return;
    }
    setIsOpen(false);
    if (STATUS_CONFIRM_MESSAGES[status]) {
      setPendingStatus(status);
      return;
    }
    onStatusChange(ticketId, status);
  };

  const confirmPending = () => {
    if (!pendingStatus) return;
    onStatusChange(ticketId, pendingStatus);
    setPendingStatus(null);
  };

  const pendingConfirm = pendingStatus ? STATUS_CONFIRM_MESSAGES[pendingStatus] : null;

  const updateMenuPosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const viewportPad = 8;
    const preferredWidth = Math.max(rect.width, 220);
    const maxWidth = Math.min(preferredWidth, window.innerWidth - viewportPad * 2);
    let left = rect.left;
    if (left + maxWidth > window.innerWidth - viewportPad) {
      left = Math.max(viewportPad, window.innerWidth - viewportPad - maxWidth);
    }
    const spaceBelow = window.innerHeight - rect.bottom - viewportPad;
    const spaceAbove = rect.top - viewportPad;
    const openUp = spaceBelow < 200 && spaceAbove > spaceBelow;
    setMenuPos({
      top: openUp ? undefined : rect.bottom + 6,
      bottom: openUp ? window.innerHeight - rect.top + 6 : undefined,
      left,
      width: maxWidth,
      maxHeight: Math.max(140, Math.min(300, openUp ? spaceAbove - 6 : spaceBelow - 6)),
    });
  }, []);

  useLayoutEffect(() => {
    if (!isOpen) return;
    updateMenuPosition();
    window.addEventListener('resize', updateMenuPosition);
    window.addEventListener('scroll', updateMenuPosition, true);
    return () => {
      window.removeEventListener('resize', updateMenuPosition);
      window.removeEventListener('scroll', updateMenuPosition, true);
    };
  }, [isOpen, updateMenuPosition]);

  useEffect(() => {
    if (!isOpen) return;
    const onMouseDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (triggerRef.current?.contains(target) || menuRef.current?.contains(target)) return;
      setIsOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setIsOpen(false);
    };
    document.addEventListener('mousedown', onMouseDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen]);

  const menu =
    isOpen && menuPos && typeof document !== 'undefined'
      ? createPortal(
          <div
            ref={menuRef}
            role="listbox"
            aria-label="Ticket status options"
            className="fixed z-[80] rounded-xl border border-app bg-app-panel shadow-xl overflow-y-auto"
            style={{
              top: menuPos.top,
              bottom: menuPos.bottom,
              left: menuPos.left,
              width: menuPos.width,
              maxHeight: menuPos.maxHeight,
            }}
          >
            {STATUS_OPTIONS.map((option) => {
              const disabledReason = getStatusDisabledReason(currentStatus, option.value, hasAssignee);
              const isCurrent = currentStatus === option.value;
              const blocked = !!disabledReason;

              return (
                <button
                  key={option.value}
                  type="button"
                  role="option"
                  aria-selected={isCurrent}
                  onClick={() => handleStatusSelect(option.value)}
                  title={disabledReason || (isCurrent ? 'Current status' : undefined)}
                  disabled={isCurrent || blocked}
                  className={`w-full px-3 py-2.5 text-left text-xs sm:text-sm font-medium transition-colors flex flex-col gap-0.5 border-b border-app-subtle last:border-b-0 ${
                    isCurrent
                      ? 'bg-app-primary-soft text-app-primary cursor-default'
                      : blocked
                        ? 'bg-app-surface-2/40 text-app-muted cursor-not-allowed'
                        : 'text-app hover:bg-app-surface-2'
                  }`}
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <StatusIndicator status={option.value} />
                    <span className="font-semibold truncate flex-1">{option.label}</span>
                    {isCurrent ? (
                      <svg className="w-4 h-4 shrink-0 text-app-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                      </svg>
                    ) : null}
                  </span>
                  {blocked && (
                    <span className="text-[10px] sm:text-xs text-app-muted leading-snug pl-7">
                      {disabledReason}
                    </span>
                  )}
                </button>
              );
            })}
          </div>,
          document.body,
        )
      : null;

  return (
    <>
      <div className="relative status-dropdown w-full min-w-0">
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setIsOpen((open) => !open)}
          aria-haspopup="listbox"
          aria-expanded={isOpen}
          className={`w-full min-w-0 ${compact ? 'px-2 py-1.5 text-[11px]' : 'px-2.5 sm:px-3 py-2 text-xs sm:text-sm'} ${colors.bg} ${colors.hover} ${colors.text} rounded-lg font-semibold transition-all duration-200 flex items-center justify-between gap-1.5 border ${colors.border} shadow-sm hover:shadow-md`}
        >
          <span className="flex items-center gap-1.5 min-w-0 flex-1">
            <StatusIndicator status={currentStatus} onSolid />
            <span className="truncate text-left">{statusLabel(currentStatus) || 'Update Status'}</span>
          </span>
          <svg
            className={`${compact ? 'w-3 h-3' : 'w-3.5 h-3.5 sm:w-4 sm:h-4'} shrink-0 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
        {menu}
      </div>

      {pendingConfirm && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-[90] flex items-center justify-center p-4">
          <div className="bg-app-panel rounded-xl border border-app w-full max-w-md shadow-2xl">
            <div className="p-5 sm:p-6 border-b border-app-subtle">
              <h3 className="text-lg font-semibold text-app">{pendingConfirm.title}</h3>
              {ticketTitle && (
                <p className="text-sm text-app-primary mt-1 truncate">&quot;{ticketTitle}&quot;</p>
              )}
            </div>
            <div className="p-5 sm:p-6">
              <p className="text-sm text-app-soft leading-relaxed">{pendingConfirm.message}</p>
            </div>
            <div className="flex flex-col-reverse sm:flex-row gap-2 sm:gap-3 p-5 sm:p-6 pt-0">
              <button
                type="button"
                onClick={() => setPendingStatus(null)}
                className="flex-1 px-4 py-2.5 bg-app-surface-2 hover:bg-app-surface-3 text-app rounded-lg text-sm font-medium transition-colors border border-app"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmPending}
                className={`flex-1 px-4 py-2.5 text-white rounded-lg text-sm font-medium transition-colors ${pendingConfirm.confirmClass}`}
              >
                {pendingConfirm.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
