// Input cleaning shared by the property routes (kept out of route files, which may only export handlers).

export const PROPERTY_TYPES = ['villa', 'apartment', 'house', 'plot', 'commercial', 'builder_floor'];

export const cleanText = (v: unknown, max: number): string | null => {
  if (typeof v !== 'string') return null;
  const t = v.trim();
  return t ? t.slice(0, max) : null;
};

export const cleanNum = (v: unknown): number | null => {
  if (v === '' || v == null) return null;
  const n = Number(v);
  return Number.isFinite(n) && n >= 0 ? n : null;
};

/** http(s) image URLs only, at most 8. */
export const cleanImages = (v: unknown): string[] =>
  (Array.isArray(v) ? v : [])
    .filter((u): u is string => typeof u === 'string' && /^https?:\/\/\S{4,500}$/.test(u.trim()))
    .map((u) => u.trim())
    .slice(0, 8);

export const cleanFeatures = (v: unknown): string[] =>
  (Array.isArray(v) ? v : [])
    .filter((f): f is string => typeof f === 'string' && f.trim().length > 0)
    .map((f) => f.trim().slice(0, 60))
    .slice(0, 20);
