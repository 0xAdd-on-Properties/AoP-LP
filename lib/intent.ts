// Remembers what a visitor was interested in (for example "sell sustainable materials") across the
// sign-up step, so onboarding can preselect the right role and land them somewhere useful.
// Browser-only, per-viewer, and expires after a week.

export type Intent = { role: string; topic: string; from?: string };

const KEY = 'aop_intent';
const WEEK = 7 * 24 * 60 * 60 * 1000;

export function setIntent(intent: Intent): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify({ ...intent, at: Date.now() }));
  } catch {
    // storage unavailable: onboarding just won't be pre-filled
  }
}

export function getIntent(): Intent | null {
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const v = JSON.parse(raw);
    if (!v?.role || Date.now() - (v.at ?? 0) > WEEK) return null;
    return { role: v.role, topic: v.topic, from: v.from };
  } catch {
    return null;
  }
}

export function clearIntent(): void {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    // ignore
  }
}
