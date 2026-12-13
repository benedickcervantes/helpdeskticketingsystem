// @ts-nocheck
'use client';

import { useAuth } from '@/contexts/AuthContext';
import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { TechNewsSkeleton } from '@/lib/ui/DashboardSkeletons';
import AppShell from '@/shell/layout/AppShell';
import Footer from '@/shell/layout/Footer';
import Link from 'next/link';
import { getDashboardPath } from '@/lib/utils/roles';
import { FpdcLogo } from '@/lib/ui/FpdcLogo';
import { HeroVideo } from '@/lib/ui/landing/HeroVideo';
import { Reveal } from '@/lib/ui/landing/Reveal';
import { useChatSequence } from '@/lib/ui/landing/useChatSequence';

const TechNewsSection = dynamic(() => import('@/lib/ui/TechNewsSection'), {
  loading: () => (
    <div className="relative w-full overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-b from-emerald-950/40 via-gray-900 to-gray-900 pointer-events-none" />
      <div className="relative w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-6 space-y-8">
        <div className="space-y-4 max-w-2xl">
          <div className="h-10 w-10 rounded-xl bg-gray-800 skeleton-shimmer" />
          <div className="h-10 w-72 max-w-full rounded-lg bg-gray-800 skeleton-shimmer" />
          <div className="h-4 w-96 max-w-full rounded bg-gray-800/70 skeleton-shimmer" />
          <div className="h-11 w-36 rounded-lg bg-gray-800 skeleton-shimmer" />
        </div>
        <TechNewsSkeleton count={3} />
      </div>
    </div>
  ),
});

function LandingSkeleton() {
  return (
    <>
      <AppShell>
        <div className="w-full max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-6 space-y-8 sm:space-y-10 overflow-x-hidden">
          <div className="space-y-3">
            <div className="h-8 w-8 sm:h-10 sm:w-10 rounded-xl bg-gray-800 skeleton-shimmer" />
            <div className="h-8 sm:h-10 w-48 sm:w-72 max-w-full rounded-lg bg-gray-800 skeleton-shimmer" />
            <div className="h-4 w-full max-w-sm rounded bg-gray-800/70 skeleton-shimmer" />
            <div className="h-11 w-full max-w-[10rem] rounded-lg bg-gray-800 skeleton-shimmer" />
          </div>
          <TechNewsSkeleton count={2} className="sm:hidden" />
          <TechNewsSkeleton count={3} className="hidden sm:flex" />
          <div className="grid grid-cols-1 gap-4 pt-2">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-28 sm:h-36 rounded-xl border border-gray-700/50 bg-gray-800/50 skeleton-shimmer"
              />
            ))}
          </div>
        </div>
      </AppShell>
      <Footer />
    </>
  );
}

const HOW_IT_WORKS = [
  {
    step: '01',
    title: 'Ask IT, if you want',
    description:
      'Optional. Ask IT guides a basic fix. If it still cannot be fixed, describe the issue in full and Ask IT creates the ticket, including the category and priority.',
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M8 10h.01M12 10h.01M16 10h.01M21 12c0 4.418-4.03 8-9 8a9.86 9.86 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
      />
    ),
  },
  {
    step: '02',
    title: 'Open a ticket',
    description:
      'Send the request straight to the FPDC IT team and choose the category and priority yourself. You do not have to use Ask IT first.',
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M12 4v16m8-8H4"
      />
    ),
  },
  {
    step: '03',
    title: 'Follow it through',
    description:
      'Track status and replies until the FPDC IT team closes the request. You can leave feedback when it is done.',
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
      />
    ),
  },
];

const FEATURES = [
  {
    title: 'Smart Ticketing',
    description:
      'Create, prioritize, and route requests so the right IT staff can act quickly.',
    accent: 'emerald',
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
      />
    ),
  },
  {
    title: 'Real-time Updates',
    description:
      'Stay informed with live notifications when your ticket status or replies change.',
    accent: 'cyan',
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M13 10V3L4 14h7v7l9-11h-7z"
      />
    ),
  },
  {
    title: 'Role-based Access',
    description:
      'Users, admins, and management each see the tools and views that match their role.',
    accent: 'emerald',
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"
      />
    ),
  },
];

export default function HomePage() {
  const { currentUser, userProfile, loading } = useAuth();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || loading) {
    return <LandingSkeleton />;
  }

  const dashboardPath = currentUser ? getDashboardPath(userProfile?.role) : '/auth';
  const ctaLabel = currentUser ? 'Go to Dashboard' : 'Get Started';
  const canOpenAsk = !currentUser || !['admin', 'manager'].includes(userProfile?.role);
  const askHref = !currentUser ? '/auth' : canOpenAsk ? '/user?tab=ask' : dashboardPath;
  const askLabel = !currentUser ? 'Sign in to use Ask IT' : canOpenAsk ? 'Open Ask IT' : 'Go to Dashboard';

  return (
    <>
      <AppShell>
        {/* Hero — FPDC IT Helpdesk */}
        <section
          className="relative overflow-hidden bg-gray-950"
          aria-label="FPDC IT Helpdesk hero"
        >
          <div className="pointer-events-none absolute inset-0" aria-hidden>
            <div className="absolute inset-0 bg-gradient-to-b from-emerald-950/45 via-gray-950 to-gray-900" />
            <div
              className="absolute inset-0 opacity-[0.38]"
              style={{
                backgroundImage:
                  'radial-gradient(ellipse 80% 55% at 50% -10%, rgba(16, 185, 129, 0.25), transparent 60%)',
              }}
            />
            <div className="landing-glow max-lg:hidden absolute -right-24 top-10 h-72 w-72 rounded-full bg-emerald-500/20 blur-3xl" />
            <div className="landing-glow max-lg:hidden absolute -left-24 bottom-0 h-64 w-64 rounded-full bg-cyan-500/10 blur-3xl [animation-delay:-3s]" />
            <div
              className="absolute inset-0 opacity-[0.1]"
              style={{
                backgroundImage:
                  'linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)',
                backgroundSize: '48px 48px',
                maskImage: 'linear-gradient(to bottom, black 0%, transparent 80%)',
              }}
            />
          </div>

          <div className="relative mx-auto max-w-7xl px-3 sm:px-6 lg:px-8 pt-8 sm:pt-12 lg:pt-16 pb-10 sm:pb-14">
            <div className="grid items-center gap-8 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-12">
              <div className="max-w-3xl space-y-4 sm:space-y-5">
                <div className="flex items-center gap-3 min-w-0">
                  <FpdcLogo size="lg" className="shrink-0" priority />
                  <div className="min-w-0">
                    <p className="text-emerald-400/90 text-xs sm:text-sm font-medium tracking-wide uppercase truncate">
                      Federal Pioneer Development Corp.
                    </p>
                  </div>
                </div>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight leading-tight">
                  IT Helpdesk &amp; Support Hub
                </h1>
                <p className="text-sm sm:text-lg text-gray-300 leading-relaxed max-w-2xl">
                  Submit IT tickets, get instant troubleshooting guidance from Ask IT, and track resolution updates in real time across FPDC departments.
                </p>

                <div className="flex flex-col min-[420px]:flex-row flex-wrap gap-3 pt-1">
                  <Link
                    href={dashboardPath}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-emerald-600 px-6 py-3 text-sm sm:text-base font-semibold text-white shadow-lg shadow-emerald-900/30 transition-colors hover:bg-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 focus:ring-offset-gray-950"
                  >
                    <span>{ctaLabel}</span>
                    <svg className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </Link>
                  <Link
                    href={askHref}
                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-emerald-500/40 bg-gray-900/70 px-6 py-3 text-sm sm:text-base font-medium text-emerald-200 transition-colors hover:border-emerald-400 hover:bg-emerald-500/10 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 focus:ring-offset-gray-950"
                  >
                    <span>{askLabel}</span>
                  </Link>
                  <a
                    href="#tech-news"
                    className="inline-flex min-h-11 items-center justify-center px-3 py-2 text-sm font-medium text-gray-400 transition-colors hover:text-emerald-300"
                  >
                    Browse tech news
                  </a>
                </div>
              </div>

              <HeroVideo />
            </div>

            <div className="mt-8 sm:mt-10 grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
              {[
                { label: 'Smart Triage', detail: 'AI-assisted category, priority & similar ticket matching' },
                { label: 'Live Ticket Updates', detail: 'Real-time status notifications and staff messaging' },
                { label: 'Role-Based Access', detail: 'Dedicated workspaces for staff, IT admins & executives' },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-2xl border border-gray-800 bg-gray-900/80 px-4 py-3.5 shadow-xs"
                >
                  <p className="text-sm font-semibold text-white">{item.label}</p>
                  <p className="mt-0.5 text-xs text-gray-400 leading-relaxed">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <SupportScope />

        <AskItPreview href={askHref} label={askLabel} />

        {/* How it works */}
        <section id="how-it-works" className="py-10 sm:py-14 md:py-20 bg-gradient-to-b from-gray-900 to-gray-800 relative scroll-mt-16 sm:scroll-mt-20">
          <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8">
            <Reveal className="text-center mb-8 sm:mb-10 md:mb-14">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-2 sm:mb-3 break-words px-1">
                How the helpdesk works
              </h2>
              <p className="text-sm sm:text-base md:text-lg text-gray-400 max-w-2xl mx-auto px-1">
                Open a ticket directly, or use Ask IT for a basic fix. If you create the ticket from the chat, Ask IT sets the category and priority from the full details.
              </p>
            </Reveal>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 sm:gap-6 md:gap-8">
              {HOW_IT_WORKS.map((item, index) => (
                <Reveal key={item.step} delay={index * 120} className="relative text-center md:text-left px-1">
                  <div className="inline-flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-emerald-500/15 border border-emerald-500/25 mb-3 sm:mb-4">
                    <svg
                      className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-400"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      {item.icon}
                    </svg>
                  </div>
                  <div className="text-[11px] sm:text-xs font-semibold tracking-wider text-emerald-400/80 mb-1.5 sm:mb-2">
                    STEP {item.step}
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold text-white mb-1.5 sm:mb-2">{item.title}</h3>
                  <p className="text-sm text-gray-400 leading-relaxed">{item.description}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Features — 3 honest capabilities */}
        <section id="features" className="py-10 sm:py-14 md:py-20 bg-gradient-to-br from-gray-800 via-gray-900 to-gray-800 relative overflow-hidden scroll-mt-16 sm:scroll-mt-20">
          <div
            className="absolute inset-0 opacity-5 pointer-events-none"
            style={{
              backgroundImage:
                'radial-gradient(circle, rgba(255, 255, 255, 0.08) 2px, transparent 2px)',
              backgroundSize: '60px 60px',
            }}
          />
          <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 relative z-10">
            <Reveal className="text-center mb-8 sm:mb-10 md:mb-14">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white mb-2 sm:mb-3 break-words px-1">
                Built for FPDC IT support
              </h2>
              <p className="text-sm sm:text-base md:text-lg text-gray-400 max-w-2xl mx-auto px-1">
                Practical tools to submit requests, stay updated, and work with the right access for your role.
              </p>
            </Reveal>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
              {FEATURES.map((feature, index) => {
                const isCyan = feature.accent === 'cyan';
                return (
                  <Reveal key={feature.title} delay={index * 120}>
                    <div
                      className={`h-full rounded-2xl border p-4 sm:p-6 md:p-7 bg-gray-900/60 border-gray-700/60 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg ${
                        isCyan
                          ? 'hover:border-cyan-500/40'
                          : 'hover:border-emerald-500/40'
                      }`}
                    >
                      <div
                        className={`w-11 h-11 sm:w-12 sm:h-12 rounded-xl flex items-center justify-center mb-4 sm:mb-5 ${
                          isCyan ? 'bg-cyan-500/20' : 'bg-emerald-500/20'
                        }`}
                      >
                        <svg
                          className={`w-5 h-5 sm:w-6 sm:h-6 ${isCyan ? 'text-cyan-400' : 'text-emerald-400'}`}
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          {feature.icon}
                        </svg>
                      </div>
                      <h3 className="text-base sm:text-lg font-semibold text-white mb-1.5 sm:mb-2">{feature.title}</h3>
                      <p className="text-sm text-gray-400 leading-relaxed">{feature.description}</p>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* IT Basics — compact tutorial */}
        <section id="it-basics" className="py-10 sm:py-12 md:py-16 bg-gradient-to-r from-gray-800 to-gray-900 relative overflow-hidden scroll-mt-16 sm:scroll-mt-20">
          <div
            className="absolute inset-0 opacity-30 pointer-events-none"
            style={{
              backgroundImage:
                'radial-gradient(circle, rgba(22, 54, 90, 0.35) 2px, transparent 2px)',
              backgroundSize: '60px 60px',
            }}
          />
          <Reveal className="max-w-3xl mx-auto text-center px-3 sm:px-6 lg:px-8 relative z-10">
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-white mb-2 sm:mb-3 break-words">
              Brush up on IT basics
            </h2>
            <p className="text-sm sm:text-base text-gray-400 mb-6 sm:mb-8 max-w-xl mx-auto">
              Short video lessons on hardware, software, networking, and security — useful whether you
              are reporting an issue or supporting one.
            </p>

            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center">
              <a
                href="https://www.youtube.com/playlist?list=PL4316FC411AD077AA"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex w-full sm:w-auto min-h-11 items-center justify-center gap-2 sm:gap-3 bg-red-600 hover:bg-red-700 text-white px-4 sm:px-6 py-3 rounded-lg text-sm sm:text-base font-semibold shadow-lg transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-red-500 focus:ring-offset-2 focus:ring-offset-gray-900"
              >
                <svg className="w-5 h-5 shrink-0" fill="currentColor" viewBox="0 0 24 24" aria-hidden>
                  <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
                </svg>
                <span className="truncate">Watch Tutorial Series</span>
                <svg
                  className="w-4 h-4 shrink-0 group-hover:translate-x-0.5 transition-transform duration-200"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </a>

              <Link
                href={dashboardPath}
                className="group inline-flex w-full sm:w-auto min-h-11 items-center justify-center gap-2 sm:gap-3 border-2 border-gray-600 hover:border-emerald-500 hover:bg-emerald-500/10 text-white px-4 sm:px-6 py-3 rounded-lg text-sm sm:text-base font-semibold transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 focus:ring-offset-gray-900"
              >
                <span>{ctaLabel}</span>
                <svg
                  className="w-4 h-4 shrink-0 group-hover:translate-x-0.5 transition-transform duration-200"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
          </Reveal>
        </section>

        {/* Tech News */}
        <div className="relative overflow-x-hidden">
          <TechNewsSection ctaHref={dashboardPath} ctaLabel={ctaLabel} showHero={false} />
        </div>

        {/* Final CTA */}
        <section className="py-10 sm:py-14 md:py-16 bg-gray-950">
          <div className="max-w-3xl mx-auto text-center px-3 sm:px-6 lg:px-8">
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-white mb-2 sm:mb-3 break-words">
              {currentUser ? 'Ready to continue?' : 'Need IT help?'}
            </h2>
            <p className="text-sm sm:text-base text-gray-400 mb-6 sm:mb-8 px-1">
              {currentUser
                ? 'Open your dashboard to ask IT, check a ticket, or manage requests.'
                : 'Sign in to ask IT, submit a ticket, and track your request with the FPDC IT team.'}
            </p>
            <Link
              href={dashboardPath}
              className="inline-flex w-full sm:w-auto min-h-11 items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white px-6 sm:px-8 py-3 sm:py-3.5 rounded-lg text-sm sm:text-base font-semibold shadow-lg shadow-emerald-900/30 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 focus:ring-offset-gray-900"
            >
              <span>{ctaLabel}</span>
              <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
        </section>
      </AppShell>
      <Footer />
    </>
  );
}

/** Same six categories as the ticket form, so what the landing page promises is what a ticket offers. */
const SUPPORT_AREAS = [
  {
    title: 'Hardware',
    summary: 'Devices & equipment',
    examples: ['Desktop & laptop', 'Monitor, keyboard & mouse', 'Printer & scanner'],
    path: 'M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z',
  },
  {
    title: 'Software',
    summary: 'Apps & systems',
    examples: ['Excel & Office', 'SAP & other apps', 'Installs & updates'],
    path: 'M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4',
  },
  {
    title: 'Network',
    summary: 'WiFi & connectivity',
    examples: ['Wi-Fi & internet', 'VPN access', 'Slow or dropped connection'],
    path: 'M8.111 16.404a5.5 5.5 0 017.778 0M12 20h.01m-7.08-7.071c3.904-3.905 10.236-3.905 14.141 0M1.394 9.393c5.857-5.857 15.355-5.857 21.213 0',
  },
  {
    title: 'Email',
    summary: 'Accounts & messaging',
    examples: ['Sign-in problems', 'Sending & receiving', 'Mailbox & account setup'],
    path: 'M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z',
  },
  {
    title: 'Security',
    summary: 'Access & passwords',
    examples: ['Password resets', 'Account access', 'Report a phishing email'],
    path: 'M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z',
  },
  {
    title: 'Other',
    summary: 'Anything else',
    examples: ['Not sure which category', 'Requests that do not fit above'],
    path: 'M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
  },
];

const TICKET_JOURNEY = [
  { label: 'Open', hint: 'You send the request' },
  { label: 'In progress', hint: 'IT is working on it' },
  { label: 'Waiting on you', hint: 'IT needs your reply' },
  { label: 'Resolved', hint: 'IT marked it as fixed' },
  { label: 'Closed', hint: 'Done, leave feedback' },
];

function SupportScope() {
  return (
    <section id="support-scope" className="relative scroll-mt-16 sm:scroll-mt-20 bg-gray-950 py-10 sm:py-14 md:py-20">
      <div className="mx-auto max-w-6xl px-3 sm:px-6 lg:px-8">
        <Reveal className="mx-auto mb-8 max-w-2xl text-center sm:mb-10">
          <p className="text-[11px] font-semibold tracking-[0.16em] text-emerald-400 uppercase">What we support</p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl md:text-4xl">
            If it plugs in, signs in, or prints, send a ticket
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-gray-400 sm:text-base">
            Every ticket goes under one of these categories so the FPDC IT team can route it quickly.
          </p>
        </Reveal>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {SUPPORT_AREAS.map((area, index) => (
            <Reveal key={area.title} delay={(index % 3) * 100}>
              <div className="h-full rounded-2xl border border-gray-800 bg-gray-900/70 p-4 shadow-sm transition-all duration-200 hover:-translate-y-1 hover:border-emerald-500/40 hover:shadow-lg sm:p-5">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-emerald-500/25 bg-emerald-500/15 text-emerald-400">
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={area.path} />
                    </svg>
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-base font-semibold text-white sm:text-lg">{area.title}</h3>
                    <p className="text-xs text-gray-400">{area.summary}</p>
                  </div>
                </div>
                <ul className="mt-4 space-y-1.5">
                  {area.examples.map((example) => (
                    <li key={example} className="flex items-start gap-2 text-sm text-gray-300">
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400" aria-hidden />
                      <span>{example}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-8 rounded-2xl border border-gray-800 bg-gray-900/70 p-4 sm:mt-10 sm:p-6">
          <p className="text-sm font-semibold text-white">Follow your ticket from start to finish</p>
          <ol className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-5">
            {TICKET_JOURNEY.map((step, index) => (
              <li key={step.label} className="flex items-start gap-3 sm:flex-col sm:gap-2">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-xs font-bold text-emerald-400">
                  {index + 1}
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-white">{step.label}</span>
                  <span className="block text-xs leading-relaxed text-gray-400">{step.hint}</span>
                </span>
              </li>
            ))}
          </ol>
        </Reveal>
      </div>
    </section>
  );
}

function AskItPreview({ href, label }) {
  const { ref: chatRef, step } = useChatSequence(4);
  const bubble = (n) => `landing-bubble ${step >= n ? 'landing-bubble--in' : ''}`;

  return (
    <section id="ask-it" className="relative scroll-mt-16 sm:scroll-mt-20 overflow-hidden bg-gray-950 py-10 sm:py-14 md:py-20">
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div
          className="absolute inset-0 opacity-80"
          style={{
            backgroundImage:
              'radial-gradient(ellipse 70% 55% at 80% 20%, rgba(16, 185, 129, 0.16), transparent 60%)',
          }}
        />
      </div>
      <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-3 sm:gap-10 sm:px-6 lg:grid-cols-2 lg:gap-14 lg:px-8">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold tracking-[0.16em] text-emerald-400 uppercase">Ask IT</p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl md:text-4xl">
            A guide for basic problems
          </h2>
          <p className="mt-3 max-w-xl text-sm leading-relaxed text-gray-400 sm:text-base">
            Ask IT is optional. It walks you through a simple fix. If the problem remains, describe it in full and Ask IT creates the ticket, then sets the category and priority from those details.
          </p>
          <ul className="mt-6 space-y-3">
            {[
              'Optional guidance for Wi-Fi, email, printers, computers, and software.',
              'The reply follows the language of your message.',
              'A ticket from the chat needs the full details. Ask IT sets the category and priority.',
            ].map((item) => (
              <li key={item} className="flex items-start gap-3 text-sm leading-relaxed text-gray-300">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
                  <svg className="h-3 w-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                  </svg>
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
          <Link
            href={href}
            className="mt-7 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-900/30 transition-colors hover:bg-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 focus:ring-offset-gray-950 sm:w-auto sm:text-base"
          >
            <span>{label}</span>
            <svg className="h-4 w-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden>
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </Link>
        </div>

        <div className="overflow-hidden rounded-3xl border border-white/10 bg-gray-900 shadow-2xl shadow-black/40">
          <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5 sm:px-5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400">
              <svg className="h-6 w-6" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <path d="M12 2.2l1.15 4.55c.22.86.9 1.54 1.76 1.76L19.5 9.7l-4.59 1.19a2.4 2.4 0 00-1.76 1.76L12 17.2l-1.15-4.55a2.4 2.4 0 00-1.76-1.76L4.5 9.7l4.59-1.19a2.4 2.4 0 001.76-1.76L12 2.2z" />
                <path d="M18.2 14.1l.55 2.15c.1.4.42.72.82.82l2.13.55-2.13.55a1.1 1.1 0 00-.82.82l-.55 2.15-.55-2.15a1.1 1.1 0 00-.82-.82l-2.13-.55 2.13-.55c.4-.1.72-.42.82-.82l.55-2.15z" />
              </svg>
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white">Hello, IT</p>
              <p className="text-xs text-gray-400">Guides a basic fix. After you confirm, it sets the category and priority from the full details.</p>
            </div>
          </div>
          <div ref={chatRef} className="space-y-3 px-4 py-4 sm:px-5">
            <div className={`flex justify-end ${bubble(1)}`}>
              <p className="max-w-[85%] rounded-2xl rounded-br-md bg-emerald-600 px-3.5 py-2.5 text-sm leading-relaxed text-white">
                My desktop computer will not turn on.
              </p>
            </div>
            <div className={`flex justify-start ${bubble(2)}`}>
              <p className="max-w-[90%] rounded-2xl rounded-bl-md border border-white/10 bg-gray-800 px-3.5 py-2.5 text-sm leading-relaxed text-gray-100">
                Start with the power cable and the wall outlet. If it still stays off, describe the issue in full and I can create the ticket after you confirm.
              </p>
            </div>
            <div className={`flex justify-end ${bubble(3)}`}>
              <p className="max-w-[85%] rounded-2xl rounded-br-md bg-emerald-600 px-3.5 py-2.5 text-sm leading-relaxed text-white">
                Yes, create the ticket. It is in the Accounting office, it started at 8:00 this morning, and I cannot work.
              </p>
            </div>
            <div className={`flex justify-start ${bubble(4)}`}>
              <p className="max-w-[90%] rounded-2xl rounded-bl-md border border-white/10 bg-gray-800 px-3.5 py-2.5 text-sm leading-relaxed text-gray-100">
                Done. I created the ticket as Hardware with high priority from those details.
              </p>
            </div>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {['Desktop', 'Email', 'Printer', 'Laptop'].map((topic) => (
                <span key={topic} className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-gray-300">
                  {topic}
                </span>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2 border-t border-white/10 px-4 py-3 sm:px-5">
            <div className="flex h-10 min-w-0 flex-1 items-center rounded-xl border border-white/10 bg-black/20 px-3 text-sm text-gray-500">
              Ask a question
            </div>
            <span className="inline-flex h-10 items-center gap-1.5 rounded-full bg-emerald-600 px-3 text-xs font-semibold text-white">
              <span className="flex h-3.5 items-end gap-0.5" aria-hidden>
                <span className="ask-it-blink h-1 w-1 rounded-full bg-white" />
                <span className="ask-it-blink ask-it-type-2 h-1 w-1 rounded-full bg-white" />
                <span className="ask-it-blink ask-it-type-3 h-1 w-1 rounded-full bg-white" />
              </span>
              Ask IT
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
