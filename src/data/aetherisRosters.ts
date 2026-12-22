import { EnemyArchetype, EnemyTier, SkillElement } from '../types/game';

export interface AetherisMonsterDef {
  id: string;
  name: string;
  tier: 'regular' | 'elite' | 'miniboss' | 'boss';
  element: SkillElement;
  archetype: EnemyArchetype;
  recommendedCp: number;
  location: string;
}

export interface AetherisStoryRoster {
  wavePreset: 'standard' | 'settlement_end' | 'city_end';
  enemyName: string;
  enemyElement: SkillElement;
  enemyArchetype: EnemyArchetype;
  enemyAltName: string;
  enemyAltElement: SkillElement;
  enemyAltArchetype: EnemyArchetype;
  eliteName: string;
  eliteElement: SkillElement;
  eliteArchetype: EnemyArchetype;
  eliteAltName: string;
  eliteAltElement: SkillElement;
  eliteAltArchetype: EnemyArchetype;
  minibossName?: string;
  minibossElement?: SkillElement;
  minibossArchetype?: EnemyArchetype;
  bossName: string;
  bossElement: SkillElement;
  bossArchetype: EnemyArchetype;
  bossTier: EnemyTier;
}

export const AETHERIS_STORY_MONSTERS: AetherisMonsterDef[] = [
  // Regulars
  { id: 'air_reg_cloud_wisp', name: 'Mist-Wing Skirmisher', tier: 'regular', element: 'Air', archetype: 'beast', recommendedCp: 1600000, location: 'Cloudrest Isle (III-1)' },
  { id: 'air_reg_gale_raider', name: 'Gale-Cut Corsair', tier: 'regular', element: 'Air', archetype: 'corsair', recommendedCp: 1850000, location: 'Zephyr Haven (III-2–3)' },
  { id: 'air_reg_quay_pikeman', name: 'Updraft Deck-Guard', tier: 'regular', element: 'Air', archetype: 'sentinel', recommendedCp: 2150000, location: 'Azure Quay (III-4–5)' },
  { id: 'air_reg_coral_lancer', name: 'Pearl-Arch Marine', tier: 'regular', element: 'Air', archetype: 'sentinel', recommendedCp: 2300000, location: 'Pearl Arch Isle (III-6)' },
  { id: 'air_reg_atoll_gunner', name: 'Atoll Sky-Privateer', tier: 'regular', element: 'Air', archetype: 'corsair', recommendedCp: 2660000, location: 'Cerulean Atoll (III-7–8)' },
  { id: 'air_reg_nimbo_rigger', name: 'Cloud-Yard Saboteur', tier: 'regular', element: 'Shadow', archetype: 'corsair', recommendedCp: 3020000, location: 'Nimbo Sky-Port (III-9–10)' },
  { id: 'air_reg_talon_scout', name: 'Stormtalon Sky-Raider', tier: 'regular', element: 'Air', archetype: 'corsair', recommendedCp: 3200000, location: 'Stormtalon Rock (III-11)' },
  { id: 'air_reg_astrolabe_bot', name: 'Astrolabe Automaton', tier: 'regular', element: 'Light', archetype: 'sentinel', recommendedCp: 3800000, location: 'Halcyon Crown (III-12–14)' },
  { id: 'air_reg_dawn_acolyte', name: 'Dawn-Lance Acolyte', tier: 'regular', element: 'Light', archetype: 'sentinel', recommendedCp: 5720000, location: 'Solaris Sky-Citadel (III-21–24)' },
  { id: 'air_reg_squall_zealot', name: 'Squall-Wing Zealot', tier: 'regular', element: 'Void', archetype: 'beast', recommendedCp: 6700000, location: 'Tempest Eyrie (III-25–30)' },
  { id: 'air_reg_gale_wraith', name: 'Gale-Choir Wraith', tier: 'regular', element: 'Air', archetype: 'corsair', recommendedCp: 7000000, location: 'Crown of Zephyria (III-FIN)' },

  // Elites
  { id: 'air_eli_cloud_wraith', name: 'Cloud-Wraith Vanguard', tier: 'elite', element: 'Air', archetype: 'beast', recommendedCp: 1650000, location: 'Cloudrest Isle (III-1)' },
  { id: 'air_eli_sky_duelist', name: 'Slipstream Duelist', tier: 'elite', element: 'Air', archetype: 'corsair', recommendedCp: 1900000, location: 'Zephyr Haven (III-2–3)' },
  { id: 'air_eli_harbor_warden', name: 'Tide-Lift Enforcer', tier: 'elite', element: 'Air', archetype: 'sentinel', recommendedCp: 2200000, location: 'Azure Quay (III-4–5)' },
  { id: 'air_eli_star_ring', name: 'Star-Ring Sentinel', tier: 'elite', element: 'Light', archetype: 'sentinel', recommendedCp: 3850000, location: 'Halcyon Crown (III-12–14)' },
  { id: 'air_eli_sun_prism', name: 'Sun-Prism Templar', tier: 'elite', element: 'Light', archetype: 'sentinel', recommendedCp: 5750000, location: 'Solaris Sky-Citadel (III-21–24)' },
  { id: 'air_eli_vortex_herald', name: 'Vortex Herald', tier: 'elite', element: 'Void', archetype: 'general', recommendedCp: 6700000, location: 'Tempest Eyrie (III-25–30)' },
  { id: 'air_eli_storm_warden', name: 'Aetheris Storm-Warden', tier: 'elite', element: 'Air', archetype: 'sentinel', recommendedCp: 7000000, location: 'Crown of Zephyria (III-FIN)' },
  { id: 'air_eli_crimson_inq', name: 'Crimson Wind-Inquisitor', tier: 'elite', element: 'Shadow', archetype: 'general', recommendedCp: 6400000, location: 'Tempest Armada (Megacamp)' },

  // Mini-Bosses
  { id: 'air_mb_cloud_wraith', name: 'Cloud-Wraith', tier: 'miniboss', element: 'Air', archetype: 'beast', recommendedCp: 1600000, location: 'Cloudrest Isle (III-1)' },
  { id: 'air_mb_arch_gate', name: 'Arch-Gate Sentinel', tier: 'miniboss', element: 'Air', archetype: 'sentinel', recommendedCp: 2300000, location: 'Pearl Arch Isle (III-6)' },
  { id: 'air_mb_stormtalon', name: 'Stormtalon Raider', tier: 'miniboss', element: 'Air', archetype: 'corsair', recommendedCp: 3200000, location: 'Stormtalon Rock (III-11)' },
  { id: 'air_mb_galetalon', name: 'Galetalon Sky-Reaver', tier: 'miniboss', element: 'Air', archetype: 'corsair', recommendedCp: 3500000, location: 'Galetalon Perch' },
  { id: 'air_mb_cloudcorsair', name: 'Cloud-Corsair Quartermaster', tier: 'miniboss', element: 'Shadow', archetype: 'corsair', recommendedCp: 4300000, location: 'Cloud-Corsair Bastion' },
  { id: 'air_mb_squallfang', name: 'Squallfang Captain', tier: 'miniboss', element: 'Void', archetype: 'corsair', recommendedCp: 5100000, location: 'Squallfang Spire' },
  { id: 'air_mb_arch_praetor', name: 'Arch-Gale Praetor', tier: 'miniboss', element: 'Air', archetype: 'general', recommendedCp: 7000000, location: 'Crown of Zephyria (III-FIN)' },

  // Bosses
  { id: 'air_boss_gale_corsair', name: 'Gale-Corsair', tier: 'boss', element: 'Air', archetype: 'corsair', recommendedCp: 1850000, location: 'Zephyr Haven (III-2–3)' },
  { id: 'air_boss_tide_captain', name: 'Tide-Harbor Captain', tier: 'boss', element: 'Air', archetype: 'corsair', recommendedCp: 2150000, location: 'Azure Quay (III-4–5)' },
  { id: 'air_boss_atoll_comm', name: 'Atoll Commodore', tier: 'boss', element: 'Air', archetype: 'general', recommendedCp: 2660000, location: 'Cerulean Atoll (III-7–8)' },
  { id: 'air_boss_cloud_admiral', name: 'Cloud-Admiral', tier: 'boss', element: 'Shadow', archetype: 'general', recommendedCp: 3020000, location: 'Nimbo Sky-Port (III-9–10)' },
  { id: 'air_boss_gale_archon', name: 'Gale Archon', tier: 'boss', element: 'Light', archetype: 'general', recommendedCp: 3800000, location: 'Halcyon Crown (III-12–14)' },
  { id: 'air_boss_bastion_lord', name: 'Bastion Wind-Lord', tier: 'boss', element: 'Air', archetype: 'general', recommendedCp: 4200000, location: 'Aetherion Bastion (III-15–16)' },
  { id: 'air_boss_aether_cmd', name: 'Aether-Commander', tier: 'boss', element: 'Light', archetype: 'general', recommendedCp: 5000000, location: 'Cloudspire Citadel (III-17–20)' },
  { id: 'air_boss_solaris_praetor', name: 'Solaris Praetor', tier: 'boss', element: 'Light', archetype: 'general', recommendedCp: 5720000, location: 'Solaris Sky-Citadel (III-21–24)' },
  { id: 'air_boss_storm_seraph', name: 'Storm-Seraph', tier: 'boss', element: 'Void', archetype: 'general', recommendedCp: 6700000, location: 'Tempest Eyrie (III-25–30)' },
  { id: 'air_boss_armada_admiral', name: 'High Dread-Admiral Vael', tier: 'boss', element: 'Void', archetype: 'general', recommendedCp: 6400000, location: 'Tempest Armada (Megacamp)' },
  { id: 'air_boss_zephyria', name: 'Zephyria, Sovereign of the Gale', tier: 'boss', element: 'Air', archetype: 'harbinger', recommendedCp: 7000000, location: 'Crown of Zephyria (III-FIN)' },
];

const AIR_BY_NAME = new Map<string, AetherisMonsterDef>(
  AETHERIS_STORY_MONSTERS.map((m) => [m.name, m])
);

function makeAirRoster(cfg: {
  wavePreset: 'standard' | 'settlement_end' | 'city_end';
  reg1: string;
  reg2: string;
  elite1: string;
  elite2: string;
  mini?: string;
  boss: string;
  bossTier?: EnemyTier;
}): AetherisStoryRoster {
  const r1 = AIR_BY_NAME.get(cfg.reg1) ?? AETHERIS_STORY_MONSTERS[0];
  const r2 = AIR_BY_NAME.get(cfg.reg2) ?? AETHERIS_STORY_MONSTERS[1];
  const e1 = AIR_BY_NAME.get(cfg.elite1) ?? AIR_BY_NAME.get('Cloud-Wraith Vanguard')!;
  const e2 = AIR_BY_NAME.get(cfg.elite2) ?? AIR_BY_NAME.get('Slipstream Duelist')!;
  const mb = cfg.mini ? AIR_BY_NAME.get(cfg.mini) : undefined;
  const b = AIR_BY_NAME.get(cfg.boss) ?? AIR_BY_NAME.get('Gale-Corsair')!;
  return {
    wavePreset: cfg.wavePreset,
    enemyName: r1.name,
    enemyElement: r1.element,
    enemyArchetype: r1.archetype,
    enemyAltName: r2.name,
    enemyAltElement: r2.element,
    enemyAltArchetype: r2.archetype,
    eliteName: e1.name,
    eliteElement: e1.element,
    eliteArchetype: e1.archetype,
    eliteAltName: e2.name,
    eliteAltElement: e2.element,
    eliteAltArchetype: e2.archetype,
    minibossName: mb?.name,
    minibossElement: mb?.element,
    minibossArchetype: mb?.archetype,
    bossName: b.name,
    bossElement: b.element,
    bossArchetype: b.archetype,
    bossTier: cfg.bossTier ?? (b.tier === 'boss' ? 'boss' : 'miniboss'),
  };
}

const AETHERIS_NODE_ROSTERS: Record<string, AetherisStoryRoster> = {
  cloudrest_isle: makeAirRoster({
    wavePreset: 'settlement_end',
    reg1: 'Mist-Wing Skirmisher',
    reg2: 'Gale-Cut Corsair',
    elite1: 'Cloud-Wraith Vanguard',
    elite2: 'Slipstream Duelist',
    mini: 'Cloud-Wraith',
    boss: 'Cloud-Wraith',
    bossTier: 'miniboss',
  }),
  zephyr_haven: makeAirRoster({
    wavePreset: 'city_end',
    reg1: 'Gale-Cut Corsair',
    reg2: 'Mist-Wing Skirmisher',
    elite1: 'Slipstream Duelist',
    elite2: 'Cloud-Wraith Vanguard',
    mini: 'Stormtalon Raider',
    boss: 'Gale-Corsair',
  }),
  azure_quay_city: makeAirRoster({
    wavePreset: 'city_end',
    reg1: 'Updraft Deck-Guard',
    reg2: 'Gale-Cut Corsair',
    elite1: 'Tide-Lift Enforcer',
    elite2: 'Slipstream Duelist',
    mini: 'Cloud-Wraith',
    boss: 'Tide-Harbor Captain',
  }),
  pearl_arch_isle: makeAirRoster({
    wavePreset: 'settlement_end',
    reg1: 'Pearl-Arch Marine',
    reg2: 'Updraft Deck-Guard',
    elite1: 'Tide-Lift Enforcer',
    elite2: 'Cloud-Wraith Vanguard',
    mini: 'Arch-Gate Sentinel',
    boss: 'Arch-Gate Sentinel',
    bossTier: 'miniboss',
  }),
  cerulean_atoll_city: makeAirRoster({
    wavePreset: 'city_end',
    reg1: 'Atoll Sky-Privateer',
    reg2: 'Pearl-Arch Marine',
    elite1: 'Tide-Lift Enforcer',
    elite2: 'Slipstream Duelist',
    mini: 'Arch-Gate Sentinel',
    boss: 'Atoll Commodore',
  }),
  nimbo_port: makeAirRoster({
    wavePreset: 'city_end',
    reg1: 'Cloud-Yard Saboteur',
    reg2: 'Atoll Sky-Privateer',
    elite1: 'Crimson Wind-Inquisitor',
    elite2: 'Slipstream Duelist',
    mini: 'Cloud-Corsair Quartermaster',
    boss: 'Cloud-Admiral',
  }),
  outpost_stormtalon: makeAirRoster({
    wavePreset: 'standard',
    reg1: 'Stormtalon Sky-Raider',
    reg2: 'Gale-Cut Corsair',
    elite1: 'Slipstream Duelist',
    elite2: 'Cloud-Wraith Vanguard',
    mini: 'Stormtalon Raider',
    boss: 'Stormtalon Raider',
    bossTier: 'miniboss',
  }),
  outpost_galetalon: makeAirRoster({
    wavePreset: 'standard',
    reg1: 'Stormtalon Sky-Raider',
    reg2: 'Pearl-Arch Marine',
    elite1: 'Tide-Lift Enforcer',
    elite2: 'Slipstream Duelist',
    mini: 'Galetalon Sky-Reaver',
    boss: 'Galetalon Sky-Reaver',
    bossTier: 'miniboss',
  }),
  outpost_cloudcorsair: makeAirRoster({
    wavePreset: 'standard',
    reg1: 'Cloud-Yard Saboteur',
    reg2: 'Stormtalon Sky-Raider',
    elite1: 'Crimson Wind-Inquisitor',
    elite2: 'Tide-Lift Enforcer',
    mini: 'Cloud-Corsair Quartermaster',
    boss: 'Cloud-Corsair Quartermaster',
    bossTier: 'miniboss',
  }),
  outpost_squallfang: makeAirRoster({
    wavePreset: 'standard',
    reg1: 'Squall-Wing Zealot',
    reg2: 'Cloud-Yard Saboteur',
    elite1: 'Vortex Herald',
    elite2: 'Crimson Wind-Inquisitor',
    mini: 'Squallfang Captain',
    boss: 'Squallfang Captain',
    bossTier: 'miniboss',
  }),
  megacamp_tempest_armada: makeAirRoster({
    wavePreset: 'city_end',
    reg1: 'Squall-Wing Zealot',
    reg2: 'Gale-Choir Wraith',
    elite1: 'Crimson Wind-Inquisitor',
    elite2: 'Vortex Herald',
    mini: 'Squallfang Captain',
    boss: 'High Dread-Admiral Vael',
    bossTier: 'boss',
  }),
  halcyon_crown: makeAirRoster({
    wavePreset: 'city_end',
    reg1: 'Astrolabe Automaton',
    reg2: 'Dawn-Lance Acolyte',
    elite1: 'Star-Ring Sentinel',
    elite2: 'Sun-Prism Templar',
    mini: 'Galetalon Sky-Reaver',
    boss: 'Gale Archon',
  }),
  aetherion_bastion: makeAirRoster({
    wavePreset: 'city_end',
    reg1: 'Updraft Deck-Guard',
    reg2: 'Astrolabe Automaton',
    elite1: 'Aetheris Storm-Warden',
    elite2: 'Star-Ring Sentinel',
    mini: 'Squallfang Captain',
    boss: 'Bastion Wind-Lord',
  }),
  cloudspire_citadel: makeAirRoster({
    wavePreset: 'city_end',
    reg1: 'Astrolabe Automaton',
    reg2: 'Dawn-Lance Acolyte',
    elite1: 'Star-Ring Sentinel',
    elite2: 'Aetheris Storm-Warden',
    mini: 'Arch-Gale Praetor',
    boss: 'Aether-Commander',
  }),
  solaris_citadel: makeAirRoster({
    wavePreset: 'city_end',
    reg1: 'Dawn-Lance Acolyte',
    reg2: 'Astrolabe Automaton',
    elite1: 'Sun-Prism Templar',
    elite2: 'Star-Ring Sentinel',
    mini: 'Arch-Gale Praetor',
    boss: 'Solaris Praetor',
  }),
  tempest_eyrie: makeAirRoster({
    wavePreset: 'city_end',
    reg1: 'Squall-Wing Zealot',
    reg2: 'Gale-Choir Wraith',
    elite1: 'Vortex Herald',
    elite2: 'Aetheris Storm-Warden',
    mini: 'Squallfang Captain',
    boss: 'Storm-Seraph',
  }),
  fallen_aether_crown: makeAirRoster({
    wavePreset: 'city_end',
    reg1: 'Gale-Choir Wraith',
    reg2: 'Squall-Wing Zealot',
    elite1: 'Aetheris Storm-Warden',
    elite2: 'Vortex Herald',
    mini: 'Arch-Gale Praetor',
    boss: 'Zephyria, Sovereign of the Gale',
    bossTier: 'continent_boss',
  }),
};

export function getAetherisStoryRoster(nodeId: string): AetherisStoryRoster | undefined {
  return AETHERIS_NODE_ROSTERS[nodeId];
}
