const BATTLE_TUTORIAL_KEY = 'pixel_realms_battle_tutorial_done';
const HINT_PREFIX = 'pixel_realms_hint_dismissed_';

export type FeatureHintId =
  | 'inventory_forge'
  | 'familiars'
  | 'relics'
  | 'coop_raids'
  | 'elements';

export function isBattleTutorialDone(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    return window.localStorage.getItem(BATTLE_TUTORIAL_KEY) === '1';
  } catch {
    return true;
  }
}

export function markBattleTutorialDone(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(BATTLE_TUTORIAL_KEY, '1');
  } catch {
    // Ignore storage quota / privacy errors
  }
}

export function resetAllTutorials(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(BATTLE_TUTORIAL_KEY);
    const ids: FeatureHintId[] = [
      'inventory_forge',
      'familiars',
      'relics',
      'coop_raids',
      'elements',
    ];
    ids.forEach((id) => window.localStorage.removeItem(`${HINT_PREFIX}${id}`));
  } catch {
    // Ignore storage errors
  }
}

export function isFeatureHintDismissed(id: FeatureHintId): boolean {
  if (typeof window === 'undefined') return true;
  try {
    return window.localStorage.getItem(`${HINT_PREFIX}${id}`) === '1';
  } catch {
    return true;
  }
}

export function dismissFeatureHint(id: FeatureHintId): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(`${HINT_PREFIX}${id}`, '1');
  } catch {
    // Ignore storage errors
  }
}
