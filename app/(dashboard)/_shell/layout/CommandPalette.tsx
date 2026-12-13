'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { fetchTicketPage } from '@/lib/api/tickets';
import { useDebouncedValue } from '@/lib/hooks/useTiming';
import type { ApiTicket } from '@/types/ticket';
import { buildTicketDashboardUrl } from '@/lib/utils/ticketNavigation';
import { useFocusTrap } from '@/lib/hooks/useFocusTrap';

interface CommandAction {
  id: string;
  label: string;
  hint: string;
  group: string;
  keywords: string;
  run: () => void;
}

/** Ticket matches shown while typing. */
const TICKET_SEARCH_MIN_CHARS = 2;
const TICKET_SEARCH_LIMIT = 5;

export default function CommandPalette({
  isOpen,
  onOpenChange,
}: {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { currentUser, userProfile } = useAuth();
  const { theme, setTheme } = useTheme();
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const [ticketItems, setTicketItems] = useState<ApiTicket[]>([]);
  const [loadingTickets, setLoadingTickets] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useFocusTrap(dialogRef, isOpen && !!currentUser);

  useEffect(() => {
    if (!currentUser) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        onOpenChange(!isOpen);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentUser, isOpen, onOpenChange]);

  useEffect(() => {
    if (!isOpen) return;
    setQuery('');
    setActiveIndex(0);
    setTicketItems([]);
    const frame = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [isOpen]);

  // Ticket matches come from the API (server-side search), not from a downloaded copy of every ticket.
  const ticketSearch = useDebouncedValue(query.trim(), 250);
  useEffect(() => {
    if (!isOpen || !currentUser || ticketSearch.length < TICKET_SEARCH_MIN_CHARS) {
      setTicketItems([]);
      setLoadingTickets(false);
      return;
    }

    const controller = new AbortController();
    setLoadingTickets(true);
    fetchTicketPage(
      { page: 1, limit: TICKET_SEARCH_LIMIT, search: ticketSearch, sort: 'updated' },
      { signal: controller.signal },
    )
      .then((result) => {
        // Other users' security tickets are masked: there is nothing to open.
        setTicketItems(result.items.filter((ticket) => !ticket.confidential));
      })
      .catch(() => {
        if (!controller.signal.aborted) setTicketItems([]);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoadingTickets(false);
      });

    return () => controller.abort();
  }, [isOpen, currentUser, ticketSearch]);

  const actions = useMemo<CommandAction[]>(() => {
    const role = String(userProfile?.role || 'user').toLowerCase();
    const list: CommandAction[] = [];

    const navigate = (href: string) => {
      onOpenChange(false);
      router.push(href);
    };

    if (role === 'admin') {
      list.push(
        { id: 'admin-overview', label: 'Admin Overview', hint: 'Queue summary & metrics', group: 'Workspace', keywords: 'dashboard home stats', run: () => navigate('/admin?tab=overview') },
        { id: 'admin-tickets', label: 'All Tickets', hint: 'Manage, assign, and resolve tickets', group: 'Workspace', keywords: 'support queue issues', run: () => navigate('/admin?tab=tickets') },
        { id: 'admin-users', label: 'User Management', hint: 'Manage accounts & roles', group: 'Workspace', keywords: 'accounts staff roles', run: () => navigate('/admin?tab=users') },
        { id: 'admin-departments', label: 'Departments', hint: 'Manage company departments', group: 'Workspace', keywords: 'company teams', run: () => navigate('/admin?tab=departments') },
        { id: 'admin-designations', label: 'Designations', hint: 'Manage job titles', group: 'Workspace', keywords: 'titles positions', run: () => navigate('/admin?tab=designations') },
        { id: 'admin-feedback', label: 'Feedback Analytics', hint: 'Review user satisfaction scores', group: 'Insights', keywords: 'ratings csat reviews', run: () => navigate('/admin?tab=feedback') },
        { id: 'admin-logs', label: 'Admin Audit Logs', hint: 'Inspect administrative actions', group: 'Insights', keywords: 'audit history trail', run: () => navigate('/admin?tab=logs') },
        { id: 'exec-dashboard', label: 'Executive Dashboard', hint: 'Open executive analytics & reports', group: 'Insights', keywords: 'management charts reports', run: () => navigate('/management') },
      );
    } else if (role === 'manager') {
      list.push({
        id: 'exec-dashboard',
        label: 'Executive Dashboard',
        hint: 'Analytics, service quality, and reports',
        group: 'Workspace',
        keywords: 'management charts reports feedback',
        run: () => navigate('/management'),
      });
    } else {
      list.push(
        { id: 'user-overview', label: 'Support Hub Overview', hint: 'Your ticket status & summary', group: 'Workspace', keywords: 'home dashboard stats', run: () => navigate('/user') },
        { id: 'user-tickets', label: 'All Tickets', hint: 'Track and reply to tickets', group: 'Workspace', keywords: 'my requests issues', run: () => navigate('/user?tab=tickets') },
        { id: 'user-create', label: 'Create Ticket', hint: 'Submit a new IT request', group: 'Workspace', keywords: 'new report issue bug', run: () => navigate('/user?tab=create') },
        { id: 'user-ask', label: 'Ask IT Assistant', hint: 'Troubleshoot or create a ticket via chat', group: 'Workspace', keywords: 'ai help chat bot', run: () => navigate('/user?tab=ask') },
      );
    }

    list.push(
      { id: 'profile', label: 'Profile Settings', hint: 'Update info, avatar, or password', group: 'Account', keywords: 'account password photo', run: () => navigate('/profile') },
      {
        id: 'toggle-theme',
        label: theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode',
        hint: 'Toggle appearance theme',
        group: 'Preferences',
        keywords: 'theme appearance dark light mode',
        run: () => {
          setTheme(theme === 'dark' ? 'light' : 'dark');
          onOpenChange(false);
        },
      },
    );

    return list;
  }, [onOpenChange, router, setTheme, theme, userProfile?.role]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return actions;

    const matchingActions = actions.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.hint.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        item.keywords.toLowerCase().includes(q),
    );

    const matchingTickets: CommandAction[] = (ticketSearch.length >= TICKET_SEARCH_MIN_CHARS ? ticketItems : [])
      .map((ticket) => ({
        id: `ticket-${ticket.id}`,
        label: `${ticket.ticketNumber ? `${ticket.ticketNumber} · ` : ''}${ticket.title || 'Untitled ticket'}`,
        hint: `${(ticket.status || 'open').replace(/-/g, ' ')} · ${ticket.priority || 'medium'} priority`,
        group: 'Tickets',
        keywords: '',
        run: () => {
          onOpenChange(false);
          router.push(
            buildTicketDashboardUrl(userProfile?.role, ticket.id, {
              openKey: Date.now(),
            }),
          );
        },
      }));

    return [...matchingActions, ...matchingTickets];
  }, [actions, onOpenChange, query, router, ticketItems, ticketSearch, userProfile?.role]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!isOpen || !currentUser || typeof document === 'undefined') return null;

  const safeIndex = Math.min(activeIndex, Math.max(0, filtered.length - 1));

  return createPortal(
    <div className="fixed inset-0 z-[110] flex items-start justify-center px-3 pt-16 sm:pt-24">
      <button
        type="button"
        className="absolute inset-0 bg-black/55 backdrop-blur-xs"
        aria-label="Close quick jump"
        onClick={() => onOpenChange(false)}
      />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Quick navigation"
        className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-app bg-app-surface shadow-2xl"
      >
        <div className="flex items-center gap-3 border-b border-app-subtle px-4 py-3">
          <svg className="h-4 w-4 shrink-0 text-app-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35m1.85-5.15a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.preventDefault();
                onOpenChange(false);
              } else if (e.key === 'ArrowDown') {
                e.preventDefault();
                setActiveIndex((i) => (filtered.length ? (i + 1) % filtered.length : 0));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setActiveIndex((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0));
              } else if (e.key === 'Enter' && filtered[safeIndex]) {
                e.preventDefault();
                filtered[safeIndex].run();
              }
            }}
            placeholder="Jump to page, action, or search ticket # / title…"
            className="min-w-0 flex-1 bg-transparent text-sm text-app placeholder:text-app-muted focus:outline-none"
          />
          {loadingTickets && (
            <span className="text-[11px] text-app-muted">Searching…</span>
          )}
          <kbd className="rounded border border-app bg-app-surface-2 px-1.5 py-0.5 text-[10px] font-semibold text-app-muted">
            ESC
          </kbd>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <p className="px-3 py-6 text-center text-sm text-app-muted">
              No matching pages or actions.
            </p>
          ) : (
            filtered.map((item, index) => {
              const selected = index === safeIndex;
              return (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => item.run()}
                  className={`flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                    selected
                      ? 'bg-app-primary-soft text-app-primary'
                      : 'text-app hover:bg-app-surface-2'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{item.label}</p>
                    <p className="truncate text-xs text-app-muted">{item.hint}</p>
                  </div>
                  <span className="shrink-0 rounded-md border border-app-subtle bg-app-surface-2 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-app-muted">
                    {item.group}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
