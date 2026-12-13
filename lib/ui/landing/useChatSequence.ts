'use client';

import { useEffect, useState } from 'react';
import { prefersReducedMotion, useInView } from '@/lib/hooks/useInView';

/**
 * Reveals chat messages one after another once the chat scrolls into view.
 * `step` is how many messages are visible; all of them show at once under reduced motion.
 */
export function useChatSequence(messageCount: number, intervalMs = 1500) {
  const { ref, inView } = useInView<HTMLDivElement>(0.35);
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!inView) return;
    if (prefersReducedMotion()) {
      setStep(messageCount);
      return;
    }
    const timers: ReturnType<typeof setTimeout>[] = [];
    for (let i = 0; i < messageCount; i += 1) {
      timers.push(setTimeout(() => setStep(i + 1), 300 + i * intervalMs));
    }
    return () => timers.forEach(clearTimeout);
  }, [inView, messageCount, intervalMs]);

  return { ref, step };
}
