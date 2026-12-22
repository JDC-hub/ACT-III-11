export type PixelIconKind =
  | 'sword'
  | 'shield'
  | 'star'
  | 'users'
  | 'scroll'
  | 'coin'
  | 'skull'
  | 'crown'
  | 'gem'
  | 'clock'
  | 'book'
  | 'flag'
  | 'paw';

export type PixelGuideId =
  | 'gear_dungeons'
  | 'towers'
  | 'prayers'
  | 'tome'
  | 'resources'
  | 'mercenaries'
  | 'expeditions'
  | 'wars'
  | 'order'
  | 'codex'
  | 'auction'
  | 'familiars'
  | 'relics'
  | 'barracks'
  | 'coop'
  | 'chests'
  | 'traits'
  | 'boss_trials'
  | 'chaos_ascent'
  | 'realm_raids'
  | 'directory'
  | 'forge';

export interface PixelGuidePoint {
  icon: PixelIconKind;
  color: string;
  heading: string;
  text: string;
}

export interface PixelGuideDef {
  id: PixelGuideId;
  title: string;
  subtitle: string;
  accent: string;
  icon: PixelIconKind;
  summary: string;
  points: PixelGuidePoint[];
  tip: string;
}

export const PIXEL_GUIDES: Record<PixelGuideId, PixelGuideDef> = {
  gear_dungeons: {
    id: 'gear_dungeons',
    title: 'Gear Dungeons',
    subtitle: 'Set Gear & Multi-Difficulty Vaults',
    accent: '#fbbf24',
    icon: 'sword',
    summary:
      'Multi-room dungeon runs with relics, risk choices, and vault bosses. Clear them to forge stronger rarity gear and full Set bonuses.',
    points: [
      {
        icon: 'skull',
        color: '#f43f5e',
        heading: 'Own Difficulty Tiers',
        text: 'Dungeons run on Normal, Hard, or Insane tiers and do not depend on your World Level.',
      },
      {
        icon: 'gem',
        color: '#38bdf8',
        heading: 'Rooms & Set Shards',
        text: 'Pick safer vaults for guaranteed drops or high-risk fights for extra Set Shards and whole gear pieces.',
      },
      {
        icon: 'users',
        color: '#34d399',
        heading: 'Solo or 2–4P Co-op',
        text: 'Insane vaults are built to punish solo heroes—queue with 2–4 allies in Co-op for tanks, heals, and stuns.',
      },
    ],
    tip: 'Completing 3-piece and 5-piece Gear Sets is one of the fastest power jumps in every Act.',
  },
  towers: {
    id: 'towers',
    title: 'Solo Towers',
    subtitle: 'Cathedral · Mines · Sky Pagoda',
    accent: '#38bdf8',
    icon: 'crown',
    summary:
      'Ascending 100-floor gauntlet towers across Pelagos (Cathedral), Terravora (Mines), and Aetheris (Sky Pagoda).',
    points: [
      {
        icon: 'shield',
        color: '#38bdf8',
        heading: 'Strictly Solo Trials',
        text: 'Towers cannot be entered in Co-op. Every milestone floor tests your own gear, parry timing, and sustain.',
      },
      {
        icon: 'clock',
        color: '#fbbf24',
        heading: 'Unlimited Tries & Goals',
        text: 'No keys needed. Each floor is a single-clear milestone—claim all ready Goals together for materials, Star Shards, and Lockstones.',
      },
      {
        icon: 'sword',
        color: '#f43f5e',
        heading: 'Fixed Progression',
        text: 'Towers are single-clear trials with fixed floor power and do not depend on your World Level.',
      },
    ],
    tip: 'Use Guard/Parry on boss wind-ups to cut incoming damage and charge your Ultimate faster.',
  },
  prayers: {
    id: 'prayers',
    title: 'Prayers',
    subtitle: 'Skills, Relics & Banners',
    accent: '#a78bfa',
    icon: 'star',
    summary:
      'Spend Prayer Seals and Special Seals to summon active skills, Ultimates, and duplicate shards for star ascension.',
    points: [
      {
        icon: 'star',
        color: '#fbbf24',
        heading: 'Standard vs. Special',
        text: 'Standard pulls match your base class and unlocked Acts. Special Seals target one chosen class or Ascension.',
      },
      {
        icon: 'gem',
        color: '#a78bfa',
        heading: 'Duplicates & Star-Up',
        text: 'Duplicate pulls turn into Skill Shards used to promote skills up to 5★ for huge burst and utility gains.',
      },
      {
        icon: 'shield',
        color: '#34d399',
        heading: 'Pity Counter',
        text: 'Guaranteed higher-tier rewards trigger on pity—check the Odds panel anytime for exact drop tables.',
      },
    ],
    tip: 'Save Special Seals until you unlock your Act II or Act III Ascension class to focus its strongest skills.',
  },
  tome: {
    id: 'tome',
    title: 'Skill Tome',
    subtitle: 'Loadouts, Elements & Ultimates',
    accent: '#a78bfa',
    icon: 'book',
    summary:
      'Manage your 3 active elemental skills and 1 Ultimate. Level skills with Essence and ascend them with duplicate Shards.',
    points: [
      {
        icon: 'sword',
        color: '#f97316',
        heading: 'Elemental Synergy',
        text: 'Match skills to enemy shield elements and weaknesses to break shields faster and trigger bonus reactions.',
      },
      {
        icon: 'shield',
        color: '#38bdf8',
        heading: 'Offense + Sustain',
        text: 'Blend high-hit skills with shields, taunts, or heals—glass cannons melt fast without defensive slots.',
      },
      {
        icon: 'star',
        color: '#fbbf24',
        heading: 'Light Gauge & Ultimates',
        text: 'Basic hits and Parries charge your Light Gauge. Fire your Ultimate during stagger windows for max damage.',
      },
    ],
    tip: 'Skills make up a massive chunk of your combat power in Acts II and III—never leave Skill Essence unspent.',
  },
  resources: {
    id: 'resources',
    title: 'Resource Sources',
    subtitle: 'Gathering, Ore, Wood & Herbs',
    accent: '#34d399',
    icon: 'gem',
    summary:
      'Track where to farm every forging ore, timber, stone, potion herb, and Act-specific upgrade material.',
    points: [
      {
        icon: 'gem',
        color: '#34d399',
        heading: 'World Nodes & Dailies',
        text: 'Gather from map nodes, daily sweeps, and regional dungeons for Ore, Refined Ore, Wood, and Stone.',
      },
      {
        icon: 'coin',
        color: '#fbbf24',
        heading: 'Town Upgrades',
        text: 'Spend Wood, Stone, and Gold to upgrade liberated towns, unlocking stronger passive income and shop stock.',
      },
      {
        icon: 'clock',
        color: '#38bdf8',
        heading: 'Act Progression Mats',
        text: 'Pelagos, Terravora, and Aetheris each drop unique ascension herbs and relics needed for higher gear tiers.',
      },
    ],
    tip: 'Clear daily material dungeon sweeps first so you never stall waiting for upgrade materials.',
  },
  mercenaries: {
    id: 'mercenaries',
    title: 'Mercenaries',
    subtitle: 'Rival Hunts & Seal Perks',
    accent: '#fb923c',
    icon: 'skull',
    summary:
      'Track roaming mercenary captains across the world map. Defeat them to claim their Seals and permanent battle perks.',
    points: [
      {
        icon: 'skull',
        color: '#f43f5e',
        heading: 'Ambushes & Tracking',
        text: 'Active mercenaries roam regions and may ambush you while traveling—stay prepared with healed gear.',
      },
      {
        icon: 'crown',
        color: '#fbbf24',
        heading: 'World Level & Higher Seals',
        text: 'Mercenaries adapt to your World Level so hunts stay tense. Higher Seals (Iron & Bronze) are far tougher than Copper and grant richer bounties.',
      },
      {
        icon: 'sword',
        color: '#fb923c',
        heading: 'Boss Counterplay',
        text: 'Mercenaries fight like duelists with heavy wind-ups—time your Guard/Parry to stagger them early.',
      },
    ],
    tip: 'Check the World Map pins regularly to hunt discovered mercenaries before they slip away.',
  },
  expeditions: {
    id: 'expeditions',
    title: 'Expeditions',
    subtitle: 'Outpost Dispatches & Idle Runs',
    accent: '#2dd4bf',
    icon: 'flag',
    summary:
      'Send troops and squads out to cleared outposts and patrol routes to gather resources while you fight elsewhere.',
    points: [
      {
        icon: 'clock',
        color: '#2dd4bf',
        heading: 'Passive Farming',
        text: 'Dispatches run on real timers and collect Gold, Ore, herbs, and gear materials even while offline.',
      },
      {
        icon: 'shield',
        color: '#38bdf8',
        heading: 'Garrisons & Patrols',
        text: 'Assigning defenders protects liberated towns from raids and lowers siege pressure when wars break out.',
      },
      {
        icon: 'coin',
        color: '#fbbf24',
        heading: 'Claim & Redeploy',
        text: 'Collect finished expeditions right from the map drawer and immediately re-send them for steady income.',
      },
    ],
    tip: 'Keep every unlocked dispatch slot running before logging off to maximize overnight progress.',
  },
  wars: {
    id: 'wars',
    title: 'Faction Wars',
    subtitle: 'Multi-Wave Town Sieges',
    accent: '#f43f5e',
    icon: 'sword',
    summary:
      'Defend besieged settlements across multi-wave invasions using both your Hero and your 5 Army Corps.',
    points: [
      {
        icon: 'shield',
        color: '#fbbf24',
        heading: 'Army Outnumber Rule',
        text: 'Your Army Corps clash with the horde. Being heavily outnumbered makes enemies hit far harder—train higher-tier troops!',
      },
      {
        icon: 'scroll',
        color: '#38bdf8',
        heading: 'War Council Choices',
        text: 'Pick defense, doctrine, and mid-war council options carefully to weaken enemy waves or reinforce your walls.',
      },
      {
        icon: 'users',
        color: '#34d399',
        heading: 'Solo or 2–4P Co-op',
        text: 'Use Call Allies (2–4P) or Join War to defend besieged fronts together with a squad in live multiplayer.',
      },
    ],
    tip: 'Garrisoning a Corps inside the besieged town itself grants a huge Homeland Defense bonus.',
  },
  order: {
    id: 'order',
    title: 'The Order',
    subtitle: 'Syndicate Generals & Contracts',
    accent: '#f43f5e',
    icon: 'crown',
    summary:
      'Unravel and hunt the high-ranking commanders of The Order across Acts I, II, and III.',
    points: [
      {
        icon: 'scroll',
        color: '#fbbf24',
        heading: 'Intel & Reveals',
        text: 'Story progress and regional victories reveal hidden Order lieutenants, routes, and stronghold locations.',
      },
      {
        icon: 'skull',
        color: '#f43f5e',
        heading: 'Escape & Rematches',
        text: 'Some bosses escape mid-story and return stronger in later Acts—defeat them permanently for major rewards.',
      },
      {
        icon: 'gem',
        color: '#a78bfa',
        heading: 'Elite Drops',
        text: 'Order victories grant high reputation, Star Shards, rare relics, and lore entries across the Codex.',
      },
    ],
    tip: 'Study each commander’s element and bring a counter-element skill loadout before engaging.',
  },
  codex: {
    id: 'codex',
    title: 'Codex',
    subtitle: 'Bestiary, Gear Log & Power',
    accent: '#2dd4bf',
    icon: 'book',
    summary:
      'Your complete encyclopedia of discovered enemies, bosses, regions, and collected gear across the realm.',
    points: [
      {
        icon: 'star',
        color: '#2dd4bf',
        heading: 'Permanent Bonuses',
        text: 'Logging new gear and enemies feeds into your permanent Shrines, Codex & Reputation power share.',
      },
      {
        icon: 'skull',
        color: '#f43f5e',
        heading: 'Enemy Intel',
        text: 'Inspect enemy locations, factions, and weaknesses to plan where to farm materials and counters.',
      },
      {
        icon: 'gem',
        color: '#fbbf24',
        heading: 'Completionist Track',
        text: 'Every act expands the Codex with new factions, elites, and boss variants to uncover.',
      },
    ],
    tip: 'Equipping newly dropped gear rarities at least once records them in your Codex archive.',
  },
  auction: {
    id: 'auction',
    title: 'Auction House',
    subtitle: 'Player-to-Player Gear Trading',
    accent: '#fbbf24',
    icon: 'coin',
    summary:
      'Buy and sell eligible gear items with other travelers using Crystals once unlocked after the Act I Finale.',
    points: [
      {
        icon: 'coin',
        color: '#fbbf24',
        heading: 'List Surplus Drops',
        text: 'Sell well-rolled spare gear from dungeons and raids to fund upgrades or chase missing slots.',
      },
      {
        icon: 'shield',
        color: '#38bdf8',
        heading: 'Pending Proceeds',
        text: 'Check back after sales complete to collect your Crystal proceeds from finished listings.',
      },
      {
        icon: 'gem',
        color: '#34d399',
        heading: 'Trade Rules',
        text: 'Only eligible tradeable gear can be listed—inspect stats, tier, and rarity carefully before buying.',
      },
    ],
    tip: 'Act-transition weapons with strong offensive or DEF affixes usually sell fastest.',
  },
  familiars: {
    id: 'familiars',
    title: 'Spirit Familiars',
    subtitle: 'Companions, Levels & Bonds',
    accent: '#34d399',
    icon: 'paw',
    summary:
      'Hatch, level, and star-ascend loyal Spirit Familiars that fight beside you and boost your hero stats.',
    points: [
      {
        icon: 'star',
        color: '#34d399',
        heading: 'Active vs. Bond Power',
        text: 'Your active familiar provides combat skills and core buffs, while owned familiars add bond progress.',
      },
      {
        icon: 'gem',
        color: '#38bdf8',
        heading: 'Dew & Evolution',
        text: 'Feed Spirit Dew and ascend stars up to 5★ to dramatically raise ATK, HP, and passive bonuses.',
      },
      {
        icon: 'crown',
        color: '#fbbf24',
        heading: 'Massive Late-Game Share',
        text: 'By Act III, maxed Familiars represent nearly a quarter of your total combat power—do not skip them!',
      },
    ],
    tip: 'Unlocking Aetheris sky familiars in Act III gives a huge spike to late-game survivability and DPS.',
  },
  relics: {
    id: 'relics',
    title: 'Relic Vault',
    subtitle: 'Equipped Relics & Resonance',
    accent: '#f43f5e',
    icon: 'gem',
    summary:
      'Equip up to 5 Relics in active slots while every unlocked Relic contributes permanent passive stats.',
    points: [
      {
        icon: 'star',
        color: '#fbbf24',
        heading: 'Passive Collection',
        text: 'Even unequipped Relics grant permanent passive bonuses—unlocking and starring up all of them pays off.',
      },
      {
        icon: 'shield',
        color: '#f43f5e',
        heading: 'Slot Resonance',
        text: 'Level all 5 Relic slots evenly with Relic Dust to lift your Resonance Floor for extra stats.',
      },
      {
        icon: 'crown',
        color: '#a78bfa',
        heading: 'Rarity Priority',
        text: 'Put your highest-tier Mythic and Legendary relics into active slots for the strongest effects.',
      },
    ],
    tip: 'Keep all 5 Relic slots at the same upgrade tier to push your Resonance Floor cleanly.',
  },
  barracks: {
    id: 'barracks',
    title: 'Barracks & Corps',
    subtitle: 'Recruitment, Tiers & Garrisons',
    accent: '#fb923c',
    icon: 'shield',
    summary:
      'Recruit, train, and promote your 5 Army Corps to defend towns, sweep camps, and swing Faction Wars.',
    points: [
      {
        icon: 'sword',
        color: '#fb923c',
        heading: 'Promote Troop Tiers',
        text: 'Higher-tier troops hit much harder per soldier in Faction Wars than raw numbers of basic recruits.',
      },
      {
        icon: 'flag',
        color: '#38bdf8',
        heading: 'Deploy to Towns',
        text: 'Station Corps at key settlements to protect against raids and unlock Homeland Defense during sieges.',
      },
      {
        icon: 'clock',
        color: '#34d399',
        heading: 'Auto-Recruit',
        text: 'Enable Auto-Recruit to steadily replenish your reserves over time without constant micromanagement.',
      },
    ],
    tip: 'Balanced Corps with strong infantry and ranged tiers minimize casualties in multi-wave sieges.',
  },
  coop: {
    id: 'coop',
    title: 'Co-op & Chaos Ascent',
    subtitle: 'Live 2–4 Player Squad Raids',
    accent: '#38bdf8',
    icon: 'users',
    summary:
      'Team up live with up to 4 players for Gear Dungeons, Chaos Ascent bosses, and Allied Faction Wars.',
    points: [
      {
        icon: 'shield',
        color: '#38bdf8',
        heading: 'Role Synergies',
        text: 'Pairing Tanks (Taunt/Guard), Healers (Revive/Shield), and DPS unlocks team synergies and safer clears.',
      },
      {
        icon: 'skull',
        color: '#f43f5e',
        heading: 'Stun Checks & Telegraphs',
        text: 'Co-op bosses wind up lethal wipes—pool your team’s stagger and guard timing to interrupt them together.',
      },
      {
        icon: 'crown',
        color: '#fbbf24',
        heading: 'Independent Difficulties',
        text: 'Gear Dungeons and Chaos Ascent use their own selected difficulties (not World Level).',
      },
    ],
    tip: 'Share your room code with friends or browse open rooms for fast Faction War reinforcements.',
  },
  chests: {
    id: 'chests',
    title: 'Chests & Banners',
    subtitle: 'Fortune Vaults & Rotating Rate-Ups',
    accent: '#fbbf24',
    icon: 'gem',
    summary:
      'Open Act-themed Fortune Chests and rotating Limited Banners using Fortune Keys or Gold for weapons, rare relics, crafting ores, and jackpots.',
    points: [
      {
        icon: 'clock',
        color: '#f43f5e',
        heading: 'Rotating Limited Banner',
        text: 'A featured rate-up banner rotates on a timer with boosted odds for rare gear, relics, and Spirit rewards. Check the pity bar before pulling.',
      },
      {
        icon: 'gem',
        color: '#fbbf24',
        heading: 'Keys & Tiered Chests',
        text: 'Higher Act chests (Pelagos, Terravora, Aetheris) unlock stronger gear tiers and bonus crafting materials as you progress through the story.',
      },
      {
        icon: 'star',
        color: '#34d399',
        heading: 'Duplicates & Ore Refinery',
        text: 'Excess gear can be salvaged or sold in the Forge, while the Ore Refinery below lets you smelt Ore into Refined Ore for upgrades.',
      },
    ],
    tip: 'Save Fortune Keys for Limited Banners targeting relics or gear slots you are missing.',
  },
  traits: {
    id: 'traits',
    title: 'Hero & Familiar Traits',
    subtitle: 'Passive Bonuses, Tiers & Index',
    accent: '#e879f9',
    icon: 'star',
    summary:
      'Roll passive Traits for your Hero and each owned Spirit Familiar using Trait Tokens, Gold, or Spirit Dew.',
    points: [
      {
        icon: 'star',
        color: '#e879f9',
        heading: 'Tiered Pity & Upgrades',
        text: 'Rolling builds pity toward Legendary and Mythic Traits. Use the auto-roll stop tier so you never accidentally skip a high roll.',
      },
      {
        icon: 'paw',
        color: '#34d399',
        heading: 'Familiar Traits',
        text: 'Every hatched Familiar automatically rolls a starter trait, and you can reroll any owned companion individually for stronger synergies.',
      },
      {
        icon: 'book',
        color: '#38bdf8',
        heading: 'Trait Index Bonus',
        text: 'Every unique Trait you discover logs into your Trait Index and grants permanent ATK & HP bonuses.',
      },
    ],
    tip: 'Set the stop threshold to Legendary or Mythic before turning on auto-roll so you keep your best pulls.',
  },
  boss_trials: {
    id: 'boss_trials',
    title: 'Boss Trials',
    subtitle: 'Act Boss Rematches & Bounties',
    accent: '#fbbf24',
    icon: 'skull',
    summary:
      'Re-challenge major regional bosses across Pelagos, Terravora, and Aetheris to test builds and farm high-tier boss drops.',
    points: [
      {
        icon: 'skull',
        color: '#f43f5e',
        heading: 'Act Progression Unlocks',
        text: 'New Boss Trials unlock as you liberate regions and clear story milestones across each continent.',
      },
      {
        icon: 'sword',
        color: '#fbbf24',
        heading: 'Elemental Counterplay',
        text: 'Each boss fights with distinct telegraphs and weaknesses—match your skills and time Guard/Parry windows to break their posture.',
      },
      {
        icon: 'gem',
        color: '#38bdf8',
        heading: 'Materials & Power Checks',
        text: 'Boss rematches award reliable XP, gold, ascension materials, and rare gear drops to prepare for Towers and Raids.',
      },
    ],
    tip: 'Inspect enemy elements before entering and swap in a sustain or shield skill if a boss hits hard.',
  },
  chaos_ascent: {
    id: 'chaos_ascent',
    title: 'Chaos Ascent & Finales',
    subtitle: 'Harbingers & Surge Difficulties',
    accent: '#c084fc',
    icon: 'crown',
    summary:
      'Face the continental Harbingers (Thalassa, Bramok, Zephyria) and push deeper into Chaos Ascent Surge tiers once unlocked.',
    points: [
      {
        icon: 'skull',
        color: '#c084fc',
        heading: 'Own Surge Tiers',
        text: 'Chaos Ascent uses its own Surge difficulty tiers and does not depend on your World Level.',
      },
      {
        icon: 'users',
        color: '#34d399',
        heading: 'Solo or 2–4P Co-op',
        text: 'Confront the Harbingers solo or rally a 2–4 player Co-op party for shields, heals, and coordinated stagger interrupts.',
      },
      {
        icon: 'star',
        color: '#fbbf24',
        heading: 'Pinnacle Rewards',
        text: 'Higher Surge clears grant top-tier crafting mats, rare shards, and bragging-rights progression milestones.',
      },
    ],
    tip: 'Check the recommended power badge on each Surge tier before queueing into higher tiers.',
  },
  realm_raids: {
    id: 'realm_raids',
    title: 'Realm Raids',
    subtitle: 'Outposts, Sea-Cities & Strongholds',
    accent: '#fb7185',
    icon: 'flag',
    summary:
      'Launch coordinated strikes against enemy outposts, fortified cities, and continental strongholds across unlocked Acts.',
    points: [
      {
        icon: 'flag',
        color: '#fb7185',
        heading: 'Regional Liberation',
        text: 'Clearing strongholds weakens enemy control on the World Map and unlocks better local rewards and routes.',
      },
      {
        icon: 'shield',
        color: '#38bdf8',
        heading: 'Sustained Waves',
        text: 'Stronghold raids chain multiple encounters—keep potions, shields, and AoE skills ready.',
      },
      {
        icon: 'coin',
        color: '#fbbf24',
        heading: 'Bounties & Supplies',
        text: 'Victory drops wood, stone, ore, and reputation needed for town upgrades and army promotions.',
      },
    ],
    tip: 'Upgrade your Barracks troops and town stations before pushing later continent strongholds.',
  },
  directory: {
    id: 'directory',
    title: 'Realm Directory',
    subtitle: 'Dungeons, Towers, Trials & Raids',
    accent: '#38bdf8',
    icon: 'book',
    summary:
      'Your central hub for repeatable farming realms, solo 100-floor Towers, Boss Trials, Realm Raids, and Co-op Battles.',
    points: [
      {
        icon: 'sword',
        color: '#fbbf24',
        heading: 'Fixed-Tier Modes',
        text: 'Gear Dungeons, Solo Towers, and Chaos Ascent each use their own fixed power tiers and do not depend on World Level.',
      },
      {
        icon: 'users',
        color: '#34d399',
        heading: 'Solo vs. Co-op',
        text: 'Towers are strictly solo milestones. Gear Dungeons, Chaos Ascent, and Faction Wars support live 2–4 player Co-op.',
      },
      {
        icon: 'gem',
        color: '#38bdf8',
        heading: 'Daily Farming Order',
        text: 'Grab Material Realm sweeps first, climb any new Tower floors for Goals, then farm Set Gear dungeons.',
      },
    ],
    tip: 'Open each mode’s own ? guide button for tips specific to that activity.',
  },
  forge: {
    id: 'forge',
    title: 'Inventory & Shard Forge',
    subtitle: 'Materials, Relics & Set Crafting',
    accent: '#fbbf24',
    icon: 'gem',
    summary:
      'Review every currency, crafting material, rare item, and forge missing Set Gear directly using collected Set Shards.',
    points: [
      {
        icon: 'gem',
        color: '#fbbf24',
        heading: 'Set Gear Shard Crafting',
        text: 'Bad luck on dungeon drops? Combine matching Set Shards right here to forge the exact piece you need.',
      },
      {
        icon: 'book',
        color: '#38bdf8',
        heading: 'Material Tracking',
        text: 'Filter and search your inventory to check ore, timber, stone, herbs, Star Shards, and Spirit Dew balances.',
      },
      {
        icon: 'star',
        color: '#34d399',
        heading: 'Smart Upgrades',
        text: 'Prioritize forging pieces that complete 2-piece or 4-piece Set bonuses for the biggest power spike.',
      },
    ],
    tip: 'Wait to forge a final set piece until you finish your dungeon runs so you do not craft a duplicate.',
  },
};

/**
 * Returns a strictly spoiler-gated version of a guide for the player's current Act tier.
 * - actTier 1 (Prologue / Act I): hides Act II (Terravora, Mines, Mythic, Iron Seals, Bramok) & Act III.
 * - actTier 2 (Act II): hides Act III (Aetheris, Sky Pagoda, Ancient, Bronze Seals, Zephyria).
 * - actTier 3 (Act III): shows complete Acts I–III content.
 */
export function getPixelGuide(id: PixelGuideId, actTier: 1 | 2 | 3 = 3): PixelGuideDef {
  const base = PIXEL_GUIDES[id];
  if (actTier >= 3) return base;

  const isAct1 = actTier === 1;
  const clone: PixelGuideDef = {
    ...base,
    points: base.points.map((p) => ({ ...p })),
  };

  switch (id) {
    case 'towers':
      clone.subtitle = isAct1 ? 'Glass-Tide Cathedral' : 'Cathedral · Deep Mines';
      clone.summary = isAct1
        ? 'Ascend the 100-floor Glass-Tide Cathedral gauntlet in Pelagos to prove your build and earn milestone rewards.'
        : 'Ascending 100-floor gauntlet towers across Pelagos (Cathedral) and Terravora (Deep Mines).';
      break;
    case 'prayers':
      clone.tip = isAct1
        ? 'Save Special Seals until you want to target specific skills for your strongest class build.'
        : 'Save Special Seals to focus the strongest skills of your Act II Ascension class.';
      break;
    case 'tome':
      clone.tip = isAct1
        ? 'Skills make up a massive chunk of your combat power—never leave Skill Essence unspent.'
        : 'Skills make up a massive chunk of your combat power in Act II—never leave Skill Essence unspent.';
      break;
    case 'resources':
      clone.points[2] = {
        ...clone.points[2],
        text: isAct1
          ? 'Pelagos drops unique regional herbs, ores, and relics needed to strengthen your gear and potions.'
          : 'Pelagos and Terravora each drop unique ascension herbs and ores needed for higher gear tiers.',
      };
      break;
    case 'mercenaries':
      clone.points[1] = {
        ...clone.points[1],
        heading: isAct1 ? 'World Level & Bounties' : 'World Level & Iron Seals',
        text: isAct1
          ? 'Mercenaries adapt to your World Level so hunts stay tense. Copper Seal captains drop richer bounties as your power climbs.'
          : 'Mercenaries adapt to your World Level so hunts stay tense. Iron Seal captains are tougher than Copper and grant richer bounties.',
      };
      break;
    case 'order':
      clone.summary = isAct1
        ? 'Unravel and hunt the high-ranking commanders of The Order across Pelagos.'
        : 'Unravel and hunt the high-ranking commanders of The Order across Pelagos and Terravora.';
      break;
    case 'familiars':
      clone.points[2] = {
        ...clone.points[2],
        heading: 'Major Power Share',
        text: 'Leveling and evolving your Familiars contributes a major share of your total combat power—do not skip them!',
      };
      clone.tip = isAct1
        ? 'Feed Spirit Dew regularly and evolve your companions to boost both survivability and DPS.'
        : 'Bonding with new frontier companions and leveling their skill trees spikes survivability and DPS.';
      break;
    case 'relics':
      if (isAct1) {
        clone.points[2] = {
          ...clone.points[2],
          text: 'Put your highest-tier Legendary and Epic relics into active slots for the strongest effects.',
        };
      }
      break;
    case 'chests':
      clone.points[1] = {
        ...clone.points[1],
        text: isAct1
          ? 'Fortune Chests award strong Pelagos gear tiers and bonus crafting materials as you progress through the story.'
          : 'Higher Act chests (Pelagos and Terravora) unlock stronger gear tiers and bonus crafting materials as you progress.',
      };
      break;
    case 'traits':
      if (isAct1) {
        clone.points[0] = {
          ...clone.points[0],
          text: 'Rolling builds pity toward rare and Legendary Traits. Use the auto-roll stop tier so you never accidentally skip a high roll.',
        };
        clone.tip = 'Set the stop threshold to Legendary before turning on auto-roll so you keep your best pulls.';
      }
      break;
    case 'boss_trials':
      clone.summary = isAct1
        ? 'Re-challenge major regional bosses across Pelagos to test builds and farm high-tier boss drops.'
        : 'Re-challenge major regional bosses across Pelagos and Terravora to test builds and farm high-tier boss drops.';
      break;
    case 'chaos_ascent':
      clone.summary = isAct1
        ? 'Face the continental Harbinger of Pelagos and push deeper challenges once unlocked.'
        : 'Face the continental Harbingers (Thalassa and Bramok) and push deeper into Chaos Ascent Surge tiers once unlocked.';
      break;
    default:
      break;
  }

  return clone;
}

