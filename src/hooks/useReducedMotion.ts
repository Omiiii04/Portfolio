import { useEffect, useState } from 'react';
import { AccessibilityInfo, Platform } from 'react-native';

export function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    if (Platform.OS === 'web' && typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    }
    return false;
  });

  useEffect(() => {
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (active && enabled) setReduced(true);
      })
      .catch(() => {});

    const sub = AccessibilityInfo.addEventListener('reduceMotionChanged', (enabled) => {
      if (active) setReduced(enabled);
    });

    let mq: MediaQueryList | null = null;
    const onMqChange = (e: MediaQueryListEvent) => {
      if (active) setReduced(e.matches);
    };

    if (Platform.OS === 'web' && typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      mq = window.matchMedia('(prefers-reduced-motion: reduce)');
      setReduced(mq.matches);
      mq.addEventListener('change', onMqChange);
    }

    return () => {
      active = false;
      sub.remove();
      mq?.removeEventListener('change', onMqChange);
    };
  }, []);

  return reduced;
}
