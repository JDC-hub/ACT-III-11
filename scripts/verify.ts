import assert from 'node:assert/strict';
import {
  clamp,
  getAttackIntervalSec,
  getElementMultiplier,
  sanitizeText,
} from '../shared/combatMath.ts';
import {
  ACT1_MAX_ACHIEVABLE_POWER,
  ACT2_UNLOCK_REQUIRED_POWER,
  ACT2_UNLOCK_REQUIRED_LEVEL,
  MAX_CH1_LEVEL,
  MAX_CH2_LEVEL,
  MAX_CH2_MAX_ENEMY_CP,
  MAX_CH2_MAX_GAINABLE_CP,
  MAX_CH3_LEVEL,
  MAX_CH3_MAX_ENEMY_CP,
  MAX_CH3_MAX_GAINABLE_CP,
  MAX_PROLOGUE_LEVEL,
  getActCapForContinent,
} from '../src/data/game/balanceConstants.ts';
import {
  ACT2_DAILY_BOUNTIES,
  ACT3_DAILY_BOUNTIES,
  ALL_DAILY_BOUNTIES,
  CAULDRON_BREWS,
  DAILY_BOUNTIES,
  POST_ACT2_DAILY_BOUNTIES,
  PROLOGUE_DAILY_BOUNTIES,
} from '../src/data/game/bountiesAndOverflow.ts';
import {
  getEffectiveDailyKey,
  getMsUntilNextDailyReset,
  hashDailyString,
} from '../src/data/game/dailyTime.ts';
import {
  SETTLEMENT_RANK_BY_ID,
  getHubWagonRates,
  getSettlementRank,
} from '../src/data/game/settlementRanks.ts';
import {
  getBaselinePowerForLevel,
  getElementMultiplier as getGameDataElementMultiplier,
  getEnemyStatsForLevel,
} from '../src/data/gameData.ts';
import {
  LEGACY_SAVE_KEY,
  SAVE_KEY,
  migrateRarity,
  parseSavedState,
} from '../src/utils/saveMigration.ts';
import { PIXEL_GUIDES, getPixelGuide } from '../src/data/pixelGuideData.ts';

function check(name: string, fn: () => void): void {
  fn();
  console.log(`PASS  ${name}`);
}

console.log('=== Pixel Realms Headless Verification ===');

// 1. Shared Combat Math
check('shared/combatMath: clamp handles NaN, Infinity, and bounds', () => {
  assert.equal(clamp(NaN, 5, 10), 5);
  assert.equal(clamp(Infinity, 5, 10), 5);
  assert.equal(clamp(-2, 0, 10), 0);
  assert.equal(clamp(25, 0, 10), 10);
  assert.equal(clamp(7, 0, 10), 7);
});

check('shared/combatMath: sanitizeText trims, collapses whitespace, and caps length', () => {
  assert.equal(sanitizeText('   hello   world  ', 20), 'hello world');
  assert.equal(sanitizeText('abcdefghij', 5), 'abcde');
  assert.equal(sanitizeText('   ', 10, 'fallback'), 'fallback');
  assert.equal(sanitizeText(null, 10, 'fallback'), 'fallback');
});

check('shared/combatMath: getAttackIntervalSec is bounded and monotonically non-increasing', () => {
  let prev = getAttackIntervalSec(1);
  assert.ok(Math.abs(prev - 1.85) < 0.001, `expected ~1.85, got ${prev}`);
  for (let spd = 20; spd <= 5000; spd += 25) {
    const cur = getAttackIntervalSec(spd);
    assert.ok(Number.isFinite(cur), `non-finite interval for spd=${spd}`);
    assert.ok(cur >= 0.85 && cur <= 1.85, `out of range interval ${cur} for spd=${spd}`);
    assert.ok(cur <= prev + 1e-9, `interval increased from ${prev} to ${cur} at spd=${spd}`);
    prev = cur;
  }
});

check('shared/combatMath: client and shared getElementMultiplier match identically', () => {
  const skills = ['Light', 'Fire', 'Water', 'Earth', 'Air'] as const;
  const targets = ['Light', 'Fire', 'Water', 'Earth', 'Air', 'Shadow', 'Blight', 'Ash', 'Void', 'Chaos'] as const;
  for (const s of skills) {
    for (const t of targets) {
      const a = getElementMultiplier(s, t);
      const b = getGameDataElementMultiplier(s, t);
      assert.equal(a, b, `mismatch for ${s} -> ${t}: shared=${a} gameData=${b}`);
    }
  }
  assert.equal(getElementMultiplier('Light', 'Chaos'), 1.3);
  assert.equal(getElementMultiplier('Light', 'Void'), 1.25);
  assert.equal(getElementMultiplier('Earth', 'Void'), 1.2);
  assert.equal(getElementMultiplier('Fire', 'Water'), 0.9);
  assert.equal(getElementMultiplier('Fire', 'Fire'), 1.0);
});

// 2. Balance & Progression Invariants
check('balance: act level caps and unlock ratios are strictly ordered', () => {
  assert.ok(MAX_PROLOGUE_LEVEL < MAX_CH1_LEVEL);
  assert.ok(MAX_CH1_LEVEL < MAX_CH2_LEVEL);
  assert.ok(MAX_CH2_LEVEL < MAX_CH3_LEVEL);
  assert.equal(ACT2_UNLOCK_REQUIRED_LEVEL, MAX_CH1_LEVEL);
  assert.ok(ACT2_UNLOCK_REQUIRED_POWER <= ACT1_MAX_ACHIEVABLE_POWER);
  assert.ok(ACT2_UNLOCK_REQUIRED_POWER / ACT1_MAX_ACHIEVABLE_POWER === 0.75);
  assert.ok(MAX_CH2_MAX_ENEMY_CP < MAX_CH2_MAX_GAINABLE_CP);
  assert.ok(MAX_CH3_MAX_ENEMY_CP < MAX_CH3_MAX_GAINABLE_CP);
  assert.equal(getActCapForContinent('water'), MAX_CH1_LEVEL);
  assert.equal(getActCapForContinent('earth'), MAX_CH2_LEVEL);
  assert.equal(getActCapForContinent('air'), 105);
});

check('balance: CP baseline and enemy stats are monotonic and finite (Lv 1..105)', () => {
  let prevPower = 0;
  for (let lv = 1; lv <= MAX_CH3_LEVEL; lv++) {
    const power = getBaselinePowerForLevel(lv);
    assert.ok(Number.isFinite(power) && power > 0, `bad power at Lv ${lv}: ${power}`);
    assert.ok(power >= prevPower, `power regressed at Lv ${lv}: ${prevPower} -> ${power}`);
    prevPower = power;

    const stats = getEnemyStatsForLevel(lv);
    assert.ok(Number.isFinite(stats.hp) && stats.hp > 0, `bad HP at Lv ${lv}`);
    assert.ok(Number.isFinite(stats.atk) && stats.atk > 0, `bad ATK at Lv ${lv}`);
    assert.ok(Number.isFinite(stats.def) && stats.def >= 0, `bad DEF at Lv ${lv}`);
  }
});

check('data: daily bounties, cauldron brews, and settlement ranks are valid', () => {
  assert.ok(PROLOGUE_DAILY_BOUNTIES.length >= 3);
  assert.ok(DAILY_BOUNTIES.length >= 5);
  assert.ok(ACT2_DAILY_BOUNTIES.length >= 5);
  assert.ok(POST_ACT2_DAILY_BOUNTIES.length >= 5);
  assert.ok(ACT3_DAILY_BOUNTIES.length >= 5);
  assert.equal(
    ALL_DAILY_BOUNTIES.length,
    PROLOGUE_DAILY_BOUNTIES.length +
      DAILY_BOUNTIES.length +
      ACT2_DAILY_BOUNTIES.length +
      POST_ACT2_DAILY_BOUNTIES.length +
      ACT3_DAILY_BOUNTIES.length
  );
  assert.ok(CAULDRON_BREWS.length > 0);
  assert.ok(getMsUntilNextDailyReset(null) >= 0);
  assert.ok(getEffectiveDailyKey({ dailyRefreshSeed: 2 }).endsWith('#2'));
  assert.equal(hashDailyString('pixel-realms'), hashDailyString('pixel-realms'));

  for (const id of Object.keys(SETTLEMENT_RANK_BY_ID)) {
    const rank = getSettlementRank(id);
    const rates = getHubWagonRates(id);
    assert.equal(rates.rank, rank);
    assert.ok(rates.goldPerMin >= 0 && rates.expPerMin >= 0);
  }
});

// 3. Save Migration Safety
check('saveMigration: keys and rarity migration preserve backward compatibility', () => {
  assert.equal(SAVE_KEY, 'pixel_realms_save_v3');
  assert.equal(LEGACY_SAVE_KEY, 'sword_x_staff_save_v3');
  assert.equal(migrateRarity('unknown'), 'immortal');
  assert.equal(migrateRarity('legendary'), 'legendary');
  assert.equal(migrateRarity('not_a_rarity'), 'common');
});

check('saveMigration: rejects corrupt and non-object payloads cleanly', () => {
  assert.equal(parseSavedState('{broken json'), null);
  assert.equal(parseSavedState('null'), null);
  assert.equal(parseSavedState('"string"'), null);
  assert.equal(parseSavedState('42'), null);
});

check('saveMigration: migrates legacy classes, drops invalid ascension, preserves currency', () => {
  const migratedSwordsman = parseSavedState(
    JSON.stringify({
      heroClass: 'bladewarden',
      ascendedClass: 'sorcerer', // mismatched class ascension should be cleared safely
      level: 12,
      gold: 777,
      gems: 15,
    })
  );
  assert.ok(migratedSwordsman !== null);
  assert.equal(migratedSwordsman.heroClass, 'swordsman');
  assert.equal(migratedSwordsman.ascendedClass, null);
  assert.equal(migratedSwordsman.level, 12);
  assert.equal(migratedSwordsman.gold, 777);

  const migratedMagePrologue = parseSavedState(
    JSON.stringify({
      heroClass: 'spellblade',
      ascendedClass: 'sorcerer',
      level: 25,
    })
  );
  assert.ok(migratedMagePrologue !== null);
  assert.equal(migratedMagePrologue.heroClass, 'mage');
  assert.equal(migratedMagePrologue.ascendedClass, 'sorcerer');
  assert.equal(migratedMagePrologue.level, MAX_PROLOGUE_LEVEL);

  const migratedMageAct1 = parseSavedState(
    JSON.stringify({
      heroClass: 'spellblade',
      ascendedClass: 'sorcerer',
      highestStage: 18,
      level: 25,
    })
  );
  assert.ok(migratedMageAct1 !== null);
  assert.equal(migratedMageAct1.heroClass, 'mage');
  assert.equal(migratedMageAct1.ascendedClass, 'sorcerer');
  assert.equal(migratedMageAct1.level, 25);
});

// 4. Spoiler-Gating Regression Check on Pixel Guides
check('pixelGuideData: Act I and II guides leak zero future-Act spoilers', () => {
  const ids = Object.keys(PIXEL_GUIDES) as Array<keyof typeof PIXEL_GUIDES>;
  const act1Forbidden = /\b(Aetheris|Terravora|Sky Pagoda|Deep Mines|Act II|Act III|Bramok|Zephyria|Bronze Seal|Iron Seal)\b/i;
  const act2Forbidden = /\b(Aetheris|Sky Pagoda|Act III|Zephyria|Bronze Seal)\b/i;

  for (const id of ids) {
    const g1 = getPixelGuide(id, 1);
    const t1 = [g1.title, g1.subtitle, g1.summary, g1.tip, ...g1.points.flatMap((p) => [p.heading, p.text])].join(' | ');
    const m1 = t1.match(act1Forbidden);
    assert.equal(m1, null, `Act I leak in guide "${id}": matched "${m1?.[0]}"`);

    const g2 = getPixelGuide(id, 2);
    const t2 = [g2.title, g2.subtitle, g2.summary, g2.tip, ...g2.points.flatMap((p) => [p.heading, p.text])].join(' | ');
    const m2 = t2.match(act2Forbidden);
    assert.equal(m2, null, `Act II leak in guide "${id}": matched "${m2?.[0]}"`);
  }
});

console.log('All verification checks passed!');
