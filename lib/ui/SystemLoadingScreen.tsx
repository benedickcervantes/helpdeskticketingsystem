'use client';

import { useEffect, useMemo, useState } from 'react';
import { FpdcLogo } from '@/lib/ui/FpdcLogo';

export type AuthLoadingAction = 'idle' | 'session' | 'login' | 'signup' | 'logout';
export type LoaderRole = 'user' | 'admin' | 'manager' | 'guest';

interface SystemLoadingScreenProps {
  action?: AuthLoadingAction;
  role?: string | null;
  department?: string | null;
  userName?: string | null;
  message?: string;
  subtitle?: string;
  /** loading | error (failed auth) | success (secure logout complete) */
  variant?: 'loading' | 'error' | 'success';
  errorMessage?: string | null;
  leaving?: boolean;
}

interface ActionCopy {
  title: string;
  subtitle: string;
  stages: string[];
}

const WORD = 'FPDC';
const TAGLINE_WORDS = ['Federal Pioneer.', 'IT Helpdesk.'];

function normalizeRole(role?: string | null): LoaderRole {
  const value = String(role || '').toLowerCase();
  if (value === 'admin') return 'admin';
  if (value === 'manager') return 'manager';
  if (value === 'user') return 'user';
  return 'guest';
}

const ROLE_LABEL: Record<LoaderRole, string> = {
  user: 'Support Hub',
  admin: 'Admin Console',
  manager: 'Management Suite',
  guest: 'Helpdesk Platform',
};

function buildCopy(
  action: Exclude<AuthLoadingAction, 'idle'>,
  role: LoaderRole,
  department?: string | null,
): ActionCopy {
  const workspace = ROLE_LABEL[role];
  const deptLine = department ? ` · ${department}` : '';

  const byAction: Record<Exclude<AuthLoadingAction, 'idle'>, ActionCopy> = {
    session: {
      title:
        role === 'admin'
          ? 'Restoring Admin Console'
          : role === 'manager'
            ? 'Restoring Management Suite'
            : role === 'user'
              ? 'Restoring Support Hub'
              : 'Restoring Helpdesk Session',
      subtitle: `Reconnecting your ${workspace} services${deptLine}`,
      stages:
        role === 'admin'
          ? [
              'Validate secure session',
              'Load ticket queue',
              'Sync user directory',
              'Reconnect notifications',
            ]
          : role === 'manager'
            ? [
                'Validate secure session',
                'Load analytics workspace',
                'Sync SLA metrics',
                'Reconnect notifications',
              ]
            : role === 'user'
              ? [
                  'Validate secure session',
                  'Load my tickets',
                  'Reconnect messages',
                  'Sync notifications',
                ]
              : [
                  'Validate secure session',
                  'Connect helpdesk services',
                  'Load workspace modules',
                  'Prepare dashboard',
                ],
    },
    login: {
      title:
        role === 'admin'
          ? 'Loading Ticket Queue & Users'
          : role === 'manager'
            ? 'Preparing Analytics & SLA'
            : role === 'user'
              ? 'Opening Support Hub'
              : 'Signing You In',
      subtitle: `Routing access to ${workspace}${deptLine}`,
      stages:
        role === 'admin'
          ? ['Verify credentials', 'Load profile', 'Open ticket queue', 'Sync notifications']
          : role === 'manager'
            ? ['Verify credentials', 'Load profile', 'Open analytics', 'Sync department data']
            : ['Verify credentials', 'Load profile', 'Open tickets', 'Sync notifications'],
    },
    signup: {
      title: 'Provisioning Support Account',
      subtitle: `Registering access to ${workspace}${deptLine}`,
      stages: [
        'Create account',
        'Assign department access',
        'Enable tickets & messages',
        'Open Support Hub',
      ],
    },
    logout: {
      title:
        role === 'admin'
          ? 'Signing Out of Admin Console'
          : role === 'manager'
            ? 'Signing Out of Management Suite'
            : 'Signing Out of Support Hub',
      subtitle: `Safely closing your ${workspace} session${deptLine}`,
      stages:
        role === 'admin'
          ? [
              'Close ticket queue',
              'Lock user management',
              'Stop live notifications',
              'Revoke secure session',
            ]
          : role === 'manager'
            ? [
                'Close analytics views',
                'Clear SLA workspace',
                'Stop live notifications',
                'Revoke secure session',
              ]
            : [
                'Close my tickets',
                'Disconnect messages',
                'Stop notifications',
                'Revoke secure session',
              ],
    },
  };

  return byAction[action];
}

function Floor({
  x,
  y,
  w,
  h,
  delay,
  windows = 3,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  delay: number;
  windows?: number;
}) {
  const gap = 3;
  const winW = (w - gap * (windows + 1)) / windows;

  return (
    <g className="fdc-intro-floor" style={{ animationDelay: `${delay}ms` }}>
      <rect x={x} y={y} width={w} height={h} />
      {Array.from({ length: windows }, (_, i) => (
        <rect
          key={i}
          className="fdc-intro-win"
          x={x + gap + i * (winW + gap)}
          y={y + 3}
          width={winW}
          height={h - 6}
          style={{ animationDelay: `${delay + 110}ms` }}
        />
      ))}
    </g>
  );
}

function FpdcIntroTower() {
  const mid = Array.from({ length: 7 }, (_, i) => i);
  const high = Array.from({ length: 11 }, (_, i) => i);

  return (
    <svg className="fdc-intro-tower" viewBox="0 0 200 360" aria-hidden="true">
      <line className="fdc-intro-ground" x1="6" y1="348" x2="194" y2="348" />
      <rect
        className="fdc-intro-found"
        x="18"
        y="336"
        width="164"
        height="12"
        style={{ animationDelay: '50ms' }}
      />

      <g className="fdc-intro-podium" style={{ animationDelay: '110ms' }}>
        <rect x="28" y="292" width="144" height="44" />
        <rect
          className="fdc-intro-win"
          x="36"
          y="304"
          width="22"
          height="22"
          style={{ animationDelay: '200ms' }}
        />
        <rect
          className="fdc-intro-win"
          x="66"
          y="304"
          width="22"
          height="22"
          style={{ animationDelay: '230ms' }}
        />
        <rect
          className="fdc-intro-win"
          x="112"
          y="304"
          width="22"
          height="22"
          style={{ animationDelay: '260ms' }}
        />
        <rect
          className="fdc-intro-win"
          x="142"
          y="304"
          width="22"
          height="22"
          style={{ animationDelay: '290ms' }}
        />
      </g>

      {mid.map((i) => (
        <Floor
          key={`m-${i}`}
          x={40}
          y={292 - (i + 1) * 16}
          w={52}
          h={16}
          delay={220 + i * 50}
          windows={2}
        />
      ))}

      {high.map((i) => (
        <Floor
          key={`h-${i}`}
          x={102}
          y={292 - (i + 1) * 16}
          w={58}
          h={16}
          delay={260 + i * 48}
          windows={3}
        />
      ))}

      <rect
        className="fdc-intro-crown"
        x={110}
        y={292 - 11 * 16 - 10}
        width={42}
        height={10}
        style={{ animationDelay: `${260 + 11 * 48 + 40}ms` }}
      />
    </svg>
  );
}

export function SystemLoadingScreen({
  action = 'session',
  role,
  department,
  userName,
  message,
  subtitle,
  variant = 'loading',
  errorMessage,
  leaving = false,
}: SystemLoadingScreenProps) {
  const isError = variant === 'error';
  const isSuccess = variant === 'success';
  const resolvedAction = action === 'idle' ? 'session' : action;
  const resolvedRole = normalizeRole(role);
  const copy = useMemo(
    () => buildCopy(resolvedAction, resolvedRole, department),
    [resolvedAction, resolvedRole, department],
  );
  const firstName = userName?.trim()?.split(/\s+/)[0] || null;

  const [stageIndex, setStageIndex] = useState(0);
  const [progress, setProgress] = useState(10);

  useEffect(() => {
    if (isError) {
      setStageIndex(0);
      setProgress(28);
      return;
    }

    if (isSuccess) {
      setStageIndex(copy.stages.length);
      setProgress(100);
      return;
    }

    const isSequenced = resolvedAction === 'logout' || resolvedAction === 'session';

    setStageIndex(0);
    setProgress(isSequenced ? 18 : 10);

    const stageTimer = setInterval(() => {
      setStageIndex((prev) => {
        if (isSequenced) {
          return Math.min(prev + 1, copy.stages.length - 1);
        }
        return (prev + 1) % copy.stages.length;
      });
    }, isSequenced ? 520 : 1400);

    const progressTimer = setInterval(() => {
      setProgress((prev) => {
        if (isSequenced) {
          return Math.min(90, prev + 8 + Math.random() * 6);
        }
        if (prev >= 92) return 22 + Math.random() * 10;
        return Math.min(92, prev + 3 + Math.random() * 9);
      });
    }, isSequenced ? 220 : 300);

    return () => {
      clearInterval(stageTimer);
      clearInterval(progressTimer);
    };
  }, [copy.stages.length, isError, isSuccess, resolvedAction, resolvedRole]);

  const statusLine = useMemo(() => {
    if (isError) return 'Authentication blocked';
    if (isSuccess) {
      return resolvedAction === 'logout' ? 'Session secured' : 'Workspace ready';
    }
    return copy.stages[stageIndex] || copy.stages[0];
  }, [copy.stages, isError, isSuccess, resolvedAction, stageIndex]);

  const title = isError
    ? resolvedAction === 'signup'
      ? 'Provisioning Failed'
      : 'Access Denied'
    : isSuccess
      ? resolvedAction === 'logout'
        ? 'Signed Out Securely'
        : 'Welcome Back'
      : message || copy.title;

  const description = isError
    ? errorMessage ||
      (resolvedAction === 'signup'
        ? 'We could not create your account. Returning to the form…'
        : 'Invalid credentials. Returning to the sign-in form…')
    : isSuccess
      ? resolvedAction === 'logout'
        ? firstName
          ? `Goodbye, ${firstName}. Your helpdesk session is now closed.`
          : 'Your helpdesk session is now closed. See you next time.'
        : firstName
          ? `Welcome back, ${firstName}. Your ${ROLE_LABEL[resolvedRole]} is ready.`
          : `Your ${ROLE_LABEL[resolvedRole]} is ready.`
      : subtitle || copy.subtitle;

  const eyebrow = isError
    ? 'Security check failed'
    : isSuccess
      ? resolvedAction === 'logout'
        ? 'Session closed'
        : 'Session restored'
      : `${ROLE_LABEL[resolvedRole]}${department ? ` · ${department}` : ''}`;

  return (
    <div
      className={`fdc-loader-screen ${isError ? 'fdc-loader-screen--error' : ''} ${leaving ? 'fdc-loader-screen--leaving' : ''} fixed inset-0 z-[9999] overflow-x-hidden overflow-y-auto overscroll-none bg-[#070d0c]`}
      role="status"
      aria-live="polite"
      aria-busy={!isError && !isSuccess}
      aria-label={title}
    >
      {/* Subtle architectural ambient glow */}
      <div className="pointer-events-none absolute inset-0 min-h-full">
        <div
          className={`absolute inset-0 ${
            isError
              ? 'bg-[radial-gradient(ellipse_at_center,_rgba(244,63,94,0.14),_transparent_62%)]'
              : isSuccess
                ? 'bg-[radial-gradient(ellipse_at_center,_rgba(16,185,129,0.2),_transparent_62%)]'
                : 'bg-[radial-gradient(ellipse_at_center,_rgba(16,185,129,0.12),_transparent_62%)]'
          }`}
        />
      </div>

      {/* Rising architectural condominium skyline */}
      <FpdcIntroTower />

      <div className="relative z-10 flex min-h-[100dvh] w-full flex-col items-center justify-center px-5 py-8 text-center sm:px-8">
        {/* Hairline-framed FPDC emblem */}
        <div className="relative mb-5 flex h-20 w-20 items-center justify-center sm:mb-7 sm:h-24 sm:w-24">
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full"
            viewBox="0 0 72 72"
            aria-hidden="true"
          >
            <rect
              x="2"
              y="2"
              width="68"
              height="68"
              rx="18"
              fill="none"
              strokeWidth="1"
              className="fdc-intro-frame-rect opacity-70"
            />
            <line
              x1="60"
              y1="2"
              x2="70"
              y2="12"
              strokeWidth="1"
              className="fdc-intro-frame-rect opacity-45"
            />
          </svg>
          <div
            className={`absolute inset-2 rounded-2xl blur-md ${
              isError
                ? 'bg-rose-500/15'
                : isSuccess
                  ? 'bg-emerald-400/20'
                  : 'bg-emerald-500/10'
            }`}
          />
          <FpdcLogo size="lg" priority className="relative z-10 sm:hidden" />
          <FpdcLogo size="xl" priority className="relative z-10 hidden sm:flex" />
        </div>

        {/* Stepped architectural serif wordmark */}
        <h2
          className="font-editorial fdc-intro-word text-5xl leading-none tracking-[0.16em] text-white uppercase sm:text-7xl md:text-8xl md:tracking-[0.2em]"
          aria-hidden="true"
        >
          {WORD.split('').map((ch, i) => (
            <span key={ch + i} className="fdc-intro-glyph">
              <span
                className="fdc-intro-glyph-rise"
                style={{ animationDelay: `${140 + i * 110}ms` }}
              >
                {ch}
              </span>
            </span>
          ))}
        </h2>

        {/* Architectural mono tagline */}
        <p
          className={`fdc-intro-tagline mt-4 font-mono text-[10px] tracking-[0.22em] uppercase sm:mt-6 sm:text-[11px] sm:tracking-[0.3em] ${
            isError ? 'text-rose-300' : 'text-emerald-400'
          }`}
          aria-hidden="true"
        >
          {TAGLINE_WORDS.map((word, i) => (
            <span key={word} className="fdc-intro-glyph">
              <span
                className="fdc-intro-glyph-rise"
                style={{ animationDelay: `${500 + i * 140}ms` }}
              >
                {word}
              </span>
            </span>
          ))}
        </p>

        {/* Minimal status block */}
        <div className="mt-7 w-full max-w-xs sm:mt-9 sm:max-w-sm">
          <p
            className={`mb-1.5 font-mono text-[9px] font-medium uppercase tracking-[0.22em] sm:text-[10px] ${
              isError
                ? 'text-rose-300/85'
                : isSuccess
                  ? 'text-emerald-300/90'
                  : 'text-emerald-300/75'
            }`}
          >
            {eyebrow}
          </p>
          <h1 className="text-lg font-semibold tracking-tight text-white sm:text-xl">
            {title}
          </h1>
          <p
            className={`mt-1 text-xs leading-relaxed sm:text-sm ${
              isError
                ? 'text-rose-200/85'
                : isSuccess
                  ? 'text-emerald-100/85'
                  : 'text-slate-400'
            }`}
          >
            {description}
          </p>

          <div className="mt-5">
            <div className="relative h-[2px] w-full overflow-hidden rounded-full bg-white/10">
              <div
                className={`absolute inset-y-0 left-0 rounded-full transition-all duration-500 ease-out ${
                  isError
                    ? 'bg-gradient-to-r from-rose-600 via-rose-400 to-rose-500'
                    : 'bg-gradient-to-r from-emerald-500 via-teal-300 to-emerald-400'
                }`}
                style={{ width: `${isError ? 28 : isSuccess ? 100 : progress}%` }}
              >
                {!isError && !isSuccess && (
                  <div className="absolute inset-0 animate-shimmer bg-white/25" />
                )}
              </div>
            </div>
            <div className="mt-2.5 flex items-center justify-between gap-3 font-mono text-[10px] tracking-wide sm:text-[11px]">
              <span
                className={`min-w-0 truncate text-left ${
                  isError
                    ? 'text-rose-300/90'
                    : isSuccess
                      ? 'text-emerald-300/90'
                      : 'text-slate-300/90'
                }`}
              >
                {statusLine}
              </span>
              <span className="shrink-0 tabular-nums text-slate-400">
                {isError ? 'FAILED' : isSuccess ? 'DONE' : `${Math.round(progress)}%`}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
