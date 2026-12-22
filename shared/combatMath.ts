/**
 * Shared combat & utility math used by both client and server simulation.
 * Extracted cleanly to guarantee zero drift between single-player and co-op raids.
 */

export function clamp(n: number, min: number, max: number): number {
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, n));
}

export function sanitizeText(raw: unknown, maxLen: number, fallback = ''): string {
  if (typeof raw !== 'string') return fallback;
  const cleaned = raw.replace(/\s+/g, ' ').trim();
  return cleaned.length > 0 ? cleaned.slice(0, maxLen) : fallback;
}

/**
 * Shared elemental multiplier table.
 * Exact behavior preserved identically for both single-player and co-op combat.
 */
export function getElementMultiplier(
  skillElement: string,
  targetElement?: string | null
): number {
  if (!targetElement) return 1;
  if (skillElement === 'Light') {
    if (targetElement === 'Chaos') return 1.3;
    return targetElement === 'Blight' ||
      targetElement === 'Shadow' ||
      targetElement === 'Ash' ||
      targetElement === 'Void'
      ? 1.25
      : 1.1;
  }
  if (skillElement === 'Earth' && targetElement === 'Water') return 1.25;
  if (skillElement === 'Earth' && targetElement === 'Void') return 1.2;
  if (skillElement === 'Water' && (targetElement === 'Fire' || targetElement === 'Ash')) return 1.25;
  if (skillElement === 'Fire' && (targetElement === 'Air' || targetElement === 'Blight')) return 1.25;
  if (skillElement === 'Air' && (targetElement === 'Earth' || targetElement === 'Shadow')) return 1.25;
  if (skillElement === 'Fire' && targetElement === 'Water') return 0.9;
  return 1;
}

/**
 * Converts a Speed stat into an attack interval in seconds (bounded [0.85, 1.85]).
 */
export function getAttackIntervalSec(spd: number): number {
  const safeSpd = Math.max(20, spd);
  return Math.max(0.85, Math.min(1.85, 1.85 - (Math.log10(safeSpd) - 1.3) * 0.52));
}
