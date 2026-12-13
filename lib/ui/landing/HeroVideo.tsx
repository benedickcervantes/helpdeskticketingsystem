'use client';

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '@/lib/hooks/useInView';

const SCENES = [
  {
    src: '/hero-it-support-scope-poster.jpg',
    label: 'Hardware & devices',
    alt: 'FPDC IT technician helping a real estate sales executive troubleshoot a desktop monitor and laptop',
  },
  {
    src: '/hero-scene-network.jpg',
    label: 'Network & Wi-Fi',
    alt: 'FPDC IT technician checking corporate Wi-Fi and network connectivity near a real estate conference room',
  },
  {
    src: '/hero-scene-printer.jpg',
    label: 'Printers & equipment',
    alt: 'FPDC IT technician supporting a corporate multifunction printer producing condominium brochures',
  },
  {
    src: '/hero-scene-email.jpg',
    label: 'Email & accounts',
    alt: 'FPDC real estate account executive using corporate email smoothly after IT assistance',
  },
] as const;

const SCENE_DURATION_MS = 4500;

interface NetworkInformationLike {
  saveData?: boolean;
  type?: string;
  effectiveType?: string;
}

type PlaybackMode = 'pending' | 'auto' | 'tap' | 'still';

/** Slow or metered connections wait for a tap before cycling extra scenes. */
function choosePlaybackMode(): PlaybackMode {
  if (prefersReducedMotion()) return 'still';
  const connection = (navigator as Navigator & { connection?: NetworkInformationLike }).connection;
  if (connection?.saveData) return 'still';
  if (connection?.type === 'cellular' || (connection?.effectiveType && connection.effectiveType !== '4g')) return 'tap';
  return 'auto';
}

/**
 * Photorealistic 4-scene hero reel showing FPDC real estate corporate IT support
 * across hardware, network, printers, and email — with smooth Ken Burns motion,
 * viewport-aware playback, and an accessible pause control.
 */
export function HeroVideo() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [mode, setMode] = useState<PlaybackMode>('pending');
  const [inView, setInView] = useState(true);
  const [userPaused, setUserPaused] = useState(false);
  const [started, setStarted] = useState(false);
  const [sceneIndex, setSceneIndex] = useState(0);

  useEffect(() => {
    setMode(choosePlaybackMode());
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.25 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const canPlay = mode === 'auto' || (mode === 'tap' && started);
  const isPlaying = canPlay && inView && !userPaused;

  useEffect(() => {
    if (!isPlaying) return undefined;
    const timer = window.setInterval(() => {
      setSceneIndex((prev) => (prev + 1) % SCENES.length);
    }, SCENE_DURATION_MS);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const activeScene = SCENES[sceneIndex];
  const caption =
    mode === 'still' || (mode === 'tap' && !started)
      ? 'Hardware · Network · Printers · Email'
      : activeScene.label;

  return (
    <div ref={containerRef} className="relative">
      <div className="relative aspect-video w-full overflow-hidden rounded-3xl border border-gray-800 bg-gray-950 shadow-2xl shadow-emerald-950/40">
        {SCENES.map((scene, idx) => {
          const isCurrent = idx === sceneIndex;
          const shouldLoad = idx === 0 || canPlay || isCurrent;
          if (!shouldLoad) return null;
          return (
            <div
              key={scene.src}
              aria-hidden={!isCurrent}
              className={`absolute inset-0 transition-opacity duration-1000 ease-in-out ${
                isCurrent ? 'opacity-100 z-0' : 'opacity-0 z-0 pointer-events-none'
              }`}
            >
              <Image
                src={scene.src}
                alt={scene.alt}
                fill
                priority={idx === 0}
                sizes="(min-width: 1024px) 560px, 100vw"
                className={`object-cover ${
                  isCurrent && mode !== 'still'
                    ? `hero-kenburns${isPlaying ? '' : ' hero-kenburns--paused'}`
                    : ''
                }`}
              />
            </div>
          );
        })}

        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-1/3 bg-gradient-to-t from-gray-950/85 to-transparent"
          aria-hidden
        />

        <div
          className="landing-float pointer-events-none absolute left-3 top-3 z-10 flex items-center gap-2 rounded-full border border-white/20 bg-gray-950/80 px-3 py-1.5 text-xs font-medium text-white shadow-lg sm:left-4 sm:top-4"
          aria-hidden
        >
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
          </span>
          IT support online
        </div>

        <div className="absolute bottom-3 left-3 z-10 flex max-w-[calc(100%-5rem)] items-center gap-2.5 sm:bottom-4 sm:left-4">
          <div
            key={caption}
            className="landing-caption pointer-events-none truncate rounded-2xl border border-white/20 bg-gray-950/80 px-3 py-2 text-xs font-medium text-white shadow-lg sm:text-sm"
            aria-live="off"
          >
            {caption}
          </div>
          {canPlay && (
            <div className="hidden min-[420px]:flex items-center gap-1 rounded-full border border-white/15 bg-gray-950/75 px-2 py-1.5" aria-label="Scene indicators">
              {SCENES.map((scene, idx) => (
                <button
                  key={scene.src}
                  type="button"
                  onClick={() => setSceneIndex(idx)}
                  aria-label={`Show ${scene.label}`}
                  aria-current={idx === sceneIndex ? 'true' : undefined}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    idx === sceneIndex
                      ? 'w-4 bg-emerald-400'
                      : 'w-1.5 bg-white/40 hover:bg-white/70'
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        {mode === 'tap' && !started && (
          <button
            type="button"
            onClick={() => setStarted(true)}
            aria-label="Play support scenes"
            className="absolute inset-0 z-20 flex items-center justify-center bg-gray-950/25 text-white transition-colors hover:bg-gray-950/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-full border border-white/40 bg-gray-950/80 shadow-xl">
              <svg className="ml-1 h-7 w-7" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <path d="M8 5v14l11-7z" />
              </svg>
            </span>
          </button>
        )}

        {canPlay && (
          <button
            type="button"
            onClick={() => setUserPaused((paused) => !paused)}
            aria-label={userPaused ? 'Play hero showcase' : 'Pause hero showcase'}
            className="absolute bottom-3 right-3 z-20 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-gray-950/80 text-white transition-colors hover:bg-gray-950 focus:outline-none focus:ring-2 focus:ring-emerald-400 sm:bottom-4 sm:right-4"
          >
            {userPaused ? (
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <path d="M8 5v14l11-7z" />
              </svg>
            ) : (
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                <path d="M6 5h4v14H6zM14 5h4v14h-4z" />
              </svg>
            )}
          </button>
        )}
      </div>
    </div>
  );
}
