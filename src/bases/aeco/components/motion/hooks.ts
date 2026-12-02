'use client';

import { useEffect, useRef, useState } from 'react';

/** True when the viewport matches the query. Starts false on the server and first paint. */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const update = () => setMatches(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [query]);
  return matches;
}

/** Tracks an element's width and height. */
export function useElementSize<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ width, height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, size] as const;
}

/** True when the visitor asked the OS for less motion. */
export function usePrefersReducedMotion(): boolean {
  return useMediaQuery('(prefers-reduced-motion: reduce)');
}

/** Scrolls the page to a given fraction (0-1) of a tall, scroll-linked section. */
export function scrollToProgress(section: HTMLElement | null, fraction: number) {
  if (!section) return;
  const top = section.getBoundingClientRect().top + window.scrollY;
  const range = section.offsetHeight - window.innerHeight;
  window.scrollTo({ top: top + Math.max(0, Math.min(1, fraction)) * range, behavior: 'smooth' });
}

/** null until mounted (so server and first paint agree), then whether the viewport is wide enough for the scroll-driven layouts. */
export function useIsDesktop(minWidth = 1024): boolean | null {
  const [state, setState] = useState<boolean | null>(null);
  useEffect(() => {
    const mq = window.matchMedia(`(min-width: ${minWidth}px)`);
    const update = () => setState(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [minWidth]);
  return state;
}
