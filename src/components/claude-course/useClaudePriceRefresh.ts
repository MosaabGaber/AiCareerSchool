'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { CLAUDE_PRICING, type ClaudePricing } from '../../data/claudeCoursePricing';

/**
 * For tabs left open across the launch deadline: asks the server for fresh
 * prices when it passes. The server decides the price; this only times the ask
 * (and asks again each minute if this device's clock runs ahead).
 */
export function useClaudePriceRefresh({ isLaunch }: ClaudePricing) {
  const router = useRouter();
  useEffect(() => {
    if (!isLaunch) return;
    let timer = 0;
    const check = () => {
      const left = Date.parse(CLAUDE_PRICING.launchDeadline) + 1000 - Date.now();
      if (left <= 0) router.refresh();
      timer = window.setTimeout(check, left > 0 ? Math.min(left, 86_400_000) : 60_000);
    };
    check();
    return () => window.clearTimeout(timer);
  }, [isLaunch, router]);
}
