import type { GameState } from '../../types/game';

export function getTodayDayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function getEffectiveDailyKey(
  state?: Pick<GameState, 'dailyRefreshSeed'> | null
): string {
  const seed = Math.max(0, Math.floor(state?.dailyRefreshSeed ?? 0));
  const day = getTodayDayKey();
  return seed > 0 ? `${day}#${seed}` : day;
}

export function getMsUntilNextDailyReset(
  state?: Pick<GameState, 'dailyCustomResetAt'> | null,
  nowMs = Date.now()
): number {
  const custom = state?.dailyCustomResetAt;
  if (typeof custom === 'number' && custom > 0) {
    return Math.max(0, custom - nowMs);
  }
  const now = new Date(nowMs);
  const nextUtcMidnight = Date.UTC(
    now.getUTCFullYear(),
    now.getUTCMonth(),
    now.getUTCDate() + 1,
    0,
    0,
    0,
    0
  );
  return Math.max(0, nextUtcMidnight - nowMs);
}

export function hashDailyString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function seededPickUnique<T>(pool: T[], count: number, seedStr: string): T[] {
  if (pool.length <= count) return pool;
  let s = hashDailyString(seedStr);
  const nextRand = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
  const copy = [...pool];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy.slice(0, count);
}
