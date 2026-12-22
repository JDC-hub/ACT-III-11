import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { NavTab } from '../types/game';
import { COMPANION_NAME } from '../data/storyData';
import { CompanionSprite } from './GameArt';
import { MercenaryLogo } from './MercenaryLogo';
import {
  ContinentCrestLogo,
  GuideFeatureLogo,
  PixelArrowRight,
  PixelBrochureCompass,
  PixelWaxSeal,
} from './PixelGuideLogos';
import { SanctuaryTab } from './SanctuaryView';

interface Act1UnlockGuideModalProps {
  isTerravora?: boolean;
  isAetheris?: boolean;
  onClose: () => void;
  onNavigateTab: (tab: NavTab) => void;
  onOpenSanctuaryTab?: (tab: SanctuaryTab) => void;
  onOpenClass?: () => void;
  onOpenMines?: () => void;
  onOpenSkyPagoda?: () => void;
}

interface UnlockFeatureCard {
  id: string;
  stopNo: string;
  sectionTag: string;
  title: string;
  badge: string;
  desc: string;
  accentBorder: string;
  accentText: string;
  stampBg: string;
  ctaLabel: string;
  onSelect: () => void;
  icon: React.ReactNode;
}

export const Act1UnlockGuideModal: React.FC<Act1UnlockGuideModalProps> = ({
  isTerravora = false,
  isAetheris = false,
  onClose,
  onNavigateTab,
  onOpenSanctuaryTab,
  onOpenClass,
  onOpenMines,
  onOpenSkyPagoda,
}) => {
  const [edition, setEdition] = useState<'pelagos' | 'terravora' | 'aetheris'>(
    isAetheris ? 'aetheris' : isTerravora ? 'terravora' : 'pelagos'
  );

  useEffect(() => {
    setEdition(isAetheris ? 'aetheris' : isTerravora ? 'terravora' : 'pelagos');
  }, [isAetheris, isTerravora]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const safeEdition: 'pelagos' | 'terravora' | 'aetheris' =
    edition === 'aetheris' && isAetheris
      ? 'aetheris'
      : edition === 'terravora' && isTerravora
      ? 'terravora'
      : 'pelagos';
  const showAetheris = safeEdition === 'aetheris';
  const showTerravora = safeEdition === 'terravora';

  const pelagosFeatures: UnlockFeatureCard[] = [
    {
      id: 'world_map',
      stopNo: '01',
      sectionTag: 'SEA LANES & PORTS',
      title: 'The Pelagos Archipelago',
      badge: 'WORLD MAP',
      desc: 'Chart the sea lanes beyond Valenport. Reclaim fallen ports, fortify coastal towns, and rally garrisons against incoming raids.',
      accentBorder: 'border-[#0E7490]/55',
      accentText: 'text-[#0E5A6F]',
      stampBg: 'bg-[#0E7490]/10',
      ctaLabel: 'Open Map',
      onSelect: () => {
        onClose();
        onNavigateTab('map');
      },
      icon: <GuideFeatureLogo featureId="world_map" size={24} />,
    },
    {
      id: 'directory',
      stopNo: '02',
      sectionTag: 'EXCURSIONS & TRIALS',
      title: 'Dungeons & Spire Trials',
      badge: 'TRIALS & REALMS',
      desc: 'Gather timber and stone in the Material Realms, test your build in regional trials, and ascend the Glass-Tide Cathedral.',
      accentBorder: 'border-[#B45309]/55',
      accentText: 'text-[#92400E]',
      stampBg: 'bg-[#B45309]/10',
      ctaLabel: 'Open Directory',
      onSelect: () => {
        onClose();
        onNavigateTab('arena');
      },
      icon: <GuideFeatureLogo featureId="directory" size={24} />,
    },
    {
      id: 'mercenaries',
      stopNo: '03',
      sectionTag: 'ROAD ADVISORY',
      title: 'Copper Seal Mercenaries',
      badge: 'BOUNTIES & AMBUSHES',
      desc: 'Rival bounty hunters prowl the Pelagos roads. Track them down for guild rewards and warband crests, or buy them off before they strike.',
      accentBorder: 'border-[#BE123C]/55',
      accentText: 'text-[#9F1239]',
      stampBg: 'bg-[#BE123C]/10',
      ctaLabel: 'View Bounties',
      onSelect: () => {
        onClose();
        onNavigateTab('mercenaries');
      },
      icon: (
        <MercenaryLogo
          sealId="copper_1"
          weaponStyle="halberd"
          crestPrimary="#E11D48"
          crestAccent="#FBBF24"
          discovered
          size={24}
        />
      ),
    },
    {
      id: 'familiars',
      stopNo: '04',
      sectionTag: 'SANCTUARY GROVE',
      title: 'Companion Spirit Grove',
      badge: 'SANCTUARY · GROVE',
      desc: 'Hatch wild Spirit Eggs in the Sanctuary, deepen your bond with loyal companions, and awaken passive combat talents.',
      accentBorder: 'border-[#047857]/55',
      accentText: 'text-[#065F46]',
      stampBg: 'bg-[#047857]/10',
      ctaLabel: 'Hatch Eggs',
      onSelect: () => {
        onClose();
        if (onOpenSanctuaryTab) onOpenSanctuaryTab('familiar');
        else onNavigateTab('sanctuary');
      },
      icon: <GuideFeatureLogo featureId="familiars" size={24} />,
    },
    {
      id: 'fortune_chest',
      stopNo: '05',
      sectionTag: 'HARBOR TREASURY',
      title: 'Valenport Fortune Vault',
      badge: 'HARBOR TREASURE',
      desc: 'Unlock Guild Chests with Fortune Keys or harbor gold for Pelagos arms, crafting ores, and rare Relics.',
      accentBorder: 'border-[#A16207]/60',
      accentText: 'text-[#854D0E]',
      stampBg: 'bg-[#CA8A04]/12',
      ctaLabel: 'Open Chests',
      onSelect: () => {
        onClose();
        if (onOpenSanctuaryTab) onOpenSanctuaryTab('camp');
        else onNavigateTab('sanctuary');
      },
      icon: <GuideFeatureLogo featureId="fortune_chest" size={24} />,
    },
    {
      id: 'order',
      stopNo: '06',
      sectionTag: 'CIPHER DOSSIER',
      title: 'The Abyssal Order',
      badge: 'SHADOW NETWORK',
      desc: 'Stolen sea charts point to commanders orchestrating the siege from the shadows. Follow their trail across the islands to unmask them.',
      accentBorder: 'border-[#7E22CE]/55',
      accentText: 'text-[#6B21A8]',
      stampBg: 'bg-[#7E22CE]/10',
      ctaLabel: 'Inspect Order',
      onSelect: () => {
        onClose();
        onNavigateTab('order');
      },
      icon: <GuideFeatureLogo featureId="order" size={24} />,
    },
    {
      id: 'faction_wars',
      stopNo: '07',
      sectionTag: 'GARRISON DEFENSE',
      title: 'Faction Wars (Cities & Capitals)',
      badge: 'WORLD MAP · WAR',
      desc: 'After capturing 2 settlements, rival factions can declare war on your cities. Enact balancing War Decrees, rally your Regiments, and fight 5 live multi-wave engagements.',
      accentBorder: 'border-[#B91C1C]/55',
      accentText: 'text-[#991B1B]',
      stampBg: 'bg-[#B91C1C]/10',
      ctaLabel: 'Open War Map',
      onSelect: () => {
        onClose();
        onNavigateTab('map');
      },
      icon: <GuideFeatureLogo featureId="faction_wars" size={24} />,
    },
    {
      id: 'reputation_harbour',
      stopNo: '08',
      sectionTag: 'EXCHANGE PRIVILEGES',
      title: 'Reputation & Crystal Auction',
      badge: 'REPUTATION · AUCTION',
      desc: 'Build standing across liberated Pelagos towns for milestone rewards and vendor discounts in Reputation. Clear the Act I Finale to unlock the Crystal Auction House for player-to-player gear trading.',
      accentBorder: 'border-[#0369A1]/55',
      accentText: 'text-[#075985]',
      stampBg: 'bg-[#0369A1]/10',
      ctaLabel: 'View Reputation',
      onSelect: () => {
        onClose();
        onNavigateTab('reputation');
      },
      icon: <GuideFeatureLogo featureId="reputation_harbour" size={24} />,
    },
    {
      id: 'outposts_dispatches',
      stopNo: '09',
      sectionTag: 'FRONTIER PATROLS',
      title: 'Outposts, Convoys & Town Sieges',
      badge: 'WORLD MAP · OUTPOSTS',
      desc: 'Open Outposts on the World Map to claim roving corsair or shipwreck encounters, send idle troops on timed dispatches, and repel town raids for permanent regional bonuses.',
      accentBorder: 'border-[#B45309]/55',
      accentText: 'text-[#92400E]',
      stampBg: 'bg-[#D97706]/12',
      ctaLabel: 'Go to Outposts',
      onSelect: () => {
        onClose();
        onNavigateTab('map');
      },
      icon: <GuideFeatureLogo featureId="outposts_dispatches" size={24} />,
    },
    {
      id: 'combat_and_sanctuary',
      stopNo: '10',
      sectionTag: 'COMBAT ETIQUETTE',
      title: 'Stagger, Parry, Traits & Sanctuary',
      badge: 'COMBAT · PRAYERS & TRAITS',
      desc: 'Exploit boss elemental weaknesses to fill the Stagger bar, guard telegraphed hits to Parry counter, roll passive Hero & Familiar Traits, and visit Sanctuary for Prayer Odds and Relics.',
      accentBorder: 'border-[#3F6212]/55',
      accentText: 'text-[#365314]',
      stampBg: 'bg-[#4D7C0F]/10',
      ctaLabel: 'Open Sanctuary',
      onSelect: () => {
        onClose();
        if (onOpenSanctuaryTab) onOpenSanctuaryTab('prayer');
        else onNavigateTab('sanctuary');
      },
      icon: <GuideFeatureLogo featureId="combat_and_sanctuary" size={24} />,
    },
  ];

  const terravoraFeatures: UnlockFeatureCard[] = [
    {
      id: 'terra_world_map',
      stopNo: '01',
      sectionTag: 'MESA OVERLAND ROUTE',
      title: 'Terravora Canyons, Bridges & Outposts',
      badge: 'WORLD MAP · ACT II',
      desc: 'Sail across Amberfin Strait to Terracotta Landing and march to Split Mesa Crag. Repair collapsed gorge bridges, claim Earth shrines, and repel Earth Faction Wars.',
      accentBorder: 'border-[#B45309]/60',
      accentText: 'text-[#9A3412]',
      stampBg: 'bg-[#D97706]/12',
      ctaLabel: 'Open Map',
      onSelect: () => {
        onClose();
        onNavigateTab('map');
      },
      icon: <GuideFeatureLogo featureId="terra_world_map" size={24} />,
    },
    {
      id: 'terra_ascension',
      stopNo: '02',
      sectionTag: 'CALLING SHRINES',
      title: 'Class Ascension (Knight · Assassin · Cleric · Sorcerer)',
      badge: 'HERO · ASCENSION',
      desc: 'Awaken your Act II specialization at Lv.30+! Unlock Knight Guard-Parry Aegis, Assassin REND! amplification, Sorcerer elemental Resonance, or Cleric Sanctuary cleansing.',
      accentBorder: 'border-[#C2410C]/60',
      accentText: 'text-[#9A3412]',
      stampBg: 'bg-[#EA580C]/10',
      ctaLabel: 'Open Class',
      onSelect: () => {
        onClose();
        if (onOpenClass) onOpenClass();
        else onNavigateTab('character');
      },
      icon: <GuideFeatureLogo featureId="terra_ascension" size={24} />,
    },
    {
      id: 'terra_ranks',
      stopNo: '03',
      sectionTag: 'GUILD STANDING',
      title: 'Rank Promotions (Lv.35–75) & Earth Minerals',
      badge: 'PROGRESSION · RANKS',
      desc: 'Break past the Lv.30 Act I cap using Ochre Shards, Ironroot Amber, Slag-Quartz, and Basalt Cores harvested across Terravora stages and Deep Mines to promote up to Lv.75.',
      accentBorder: 'border-[#3F6212]/60',
      accentText: 'text-[#365314]',
      stampBg: 'bg-[#4D7C0F]/10',
      ctaLabel: 'View Hero',
      onSelect: () => {
        onClose();
        onNavigateTab('character');
      },
      icon: <GuideFeatureLogo featureId="terra_ranks" size={24} />,
    },
    {
      id: 'terra_deep_mines',
      stopNo: '04',
      sectionTag: 'SUBTERRANEAN TOUR',
      title: 'Terravora Deep Mines (100 Sub-Floors)',
      badge: 'ENDURANCE · MINES',
      desc: 'Descend 100 endless sub-floors beneath Iron Bastion for Ochre Shards, Ironroot Amber, Slag-Quartz, Basalt Cores, Lockstones, Reroll Crystals, and stacked Floor Blessings.',
      accentBorder: 'border-[#A16207]/60',
      accentText: 'text-[#854D0E]',
      stampBg: 'bg-[#CA8A04]/12',
      ctaLabel: 'Open Mines',
      onSelect: () => {
        onClose();
        if (onOpenMines) onOpenMines();
        else onNavigateTab('arena');
      },
      icon: <GuideFeatureLogo featureId="terra_deep_mines" size={24} />,
    },
    {
      id: 'terra_gear_gems',
      stopNo: '05',
      sectionTag: 'SUNFORGE ARTISANS',
      title: 'Tier 2/3 Forging, Mythic 4pc Sets & Rerolls',
      badge: 'GEAR · SETS & REROLL',
      desc: 'Forge Tier 2 Ironvein and Tier 3 Mythic sets (Helion Eclipse, Solkar Colossus), awaken Mythic 4pc set bonuses, and customize substats using Lockstones & Reroll Crystals.',
      accentBorder: 'border-[#BE123C]/55',
      accentText: 'text-[#9F1239]',
      stampBg: 'bg-[#BE123C]/10',
      ctaLabel: 'Inspect Gear',
      onSelect: () => {
        onClose();
        onNavigateTab('character');
      },
      icon: <GuideFeatureLogo featureId="terra_gear_gems" size={24} />,
    },
    {
      id: 'terra_cauldron_troops',
      stopNo: '06',
      sectionTag: 'TOWN PROVISIONS',
      title: 'Earthhearth Cauldron & T2 War Barracks',
      badge: 'TOWN · BREW & BARRACKS',
      desc: 'Collect Amberleaf and Emberroot herbs across Terravora to brew Cauldron Potions & Feast Blessings in Town, and promote your Regiments to Tier 2 for garrisons, patrols, and Faction Wars.',
      accentBorder: 'border-[#0F766E]/55',
      accentText: 'text-[#115E59]',
      stampBg: 'bg-[#0F766E]/10',
      ctaLabel: 'Open Town',
      onSelect: () => {
        onClose();
        onNavigateTab('settlement');
      },
      icon: <GuideFeatureLogo featureId="terra_cauldron_troops" size={24} />,
    },
    {
      id: 'terra_combat_mastery',
      stopNo: '07',
      sectionTag: 'ARENA TACTICS',
      title: 'Elemental Combos, Stagger Breaks & Guard Parry',
      badge: 'COMBAT · MASTERY',
      desc: 'Trigger MELT, OVERLOAD, SHATTER, VAPORIZE, and REND! reactions for massive burst & Stagger gauges, exploit Earth/Void boss weaknesses, and time Guard-Parry counters.',
      accentBorder: 'border-[#0E7490]/55',
      accentText: 'text-[#0E5A6F]',
      stampBg: 'bg-[#0E7490]/10',
      ctaLabel: 'Enter Battle',
      onSelect: () => {
        onClose();
        onNavigateTab('portal');
      },
      icon: <GuideFeatureLogo featureId="terra_combat_mastery" size={24} />,
    },
    {
      id: 'terra_sanctuary',
      stopNo: '08',
      sectionTag: 'SANCTUARY PILGRIMAGE',
      title: 'Special Prayer Altar & Terravora Relic Vault',
      badge: 'SANCTUARY · ALTAR & VAULT',
      desc: 'Channel Special Prayer Seals for targeted Ascension skills and rarity evolutions, unlock Relic Slots 4–5 (up to Lv.5 Resonance), set Wishlist priorities, and awaken 5★ Terravora Relics.',
      accentBorder: 'border-[#047857]/55',
      accentText: 'text-[#065F46]',
      stampBg: 'bg-[#047857]/10',
      ctaLabel: 'Open Sanctuary',
      onSelect: () => {
        onClose();
        if (onOpenSanctuaryTab) onOpenSanctuaryTab('prayer');
        else onNavigateTab('sanctuary');
      },
      icon: <GuideFeatureLogo featureId="terra_sanctuary" size={24} />,
    },
    {
      id: 'terra_rep_trade',
      stopNo: '09',
      sectionTag: 'CARAVAN & AUCTION',
      title: 'Terravora Standing & Auction Exchange',
      badge: 'REPUTATION · AUCTION',
      desc: 'Raise Terravora continent reputation for regional vendor discounts and milestone caches, and trade Act II Late Legendary+ gear with other players for Crystals in the Auction House.',
      accentBorder: 'border-[#0369A1]/55',
      accentText: 'text-[#075985]',
      stampBg: 'bg-[#0369A1]/10',
      ctaLabel: 'View Standing',
      onSelect: () => {
        onClose();
        onNavigateTab('reputation');
      },
      icon: <GuideFeatureLogo featureId="terra_rep_trade" size={24} />,
    },
    {
      id: 'terra_bounties_order',
      stopNo: '10',
      sectionTag: 'WANTED & CIPHERS',
      title: 'Iron Seal Mercenaries & Abyssal Order',
      badge: 'BOUNTIES · CIPHER',
      desc: 'Confront Iron Seal Mercenaries prowling Terravora caravan trails, claim high-rank bounty rewards, and decode Order ciphers leading straight to General Bramok.',
      accentBorder: 'border-[#7E22CE]/55',
      accentText: 'text-[#6B21A8]',
      stampBg: 'bg-[#7E22CE]/10',
      ctaLabel: 'Inspect Order',
      onSelect: () => {
        onClose();
        onNavigateTab('order');
      },
      icon: (
        <MercenaryLogo
          sealId="iron_2"
          weaponStyle="blade"
          crestPrimary="#D97706"
          crestAccent="#38BDF8"
          discovered
          size={24}
        />
      ),
    },
    {
      id: 'terra_coop_dungeons',
      stopNo: '11',
      sectionTag: 'RAID EXPEDITIONS',
      title: 'Solo & Co-op Terravora Dungeons',
      badge: 'DIRECTORY · CO-OP',
      desc: 'Challenge Solo or 4-Player Co-op Terravora Dungeons (Sun-Stone Pyramid, Jade Fault Sanctum, Obsidian Sunforge Core on Normal/Hard/Insane) to farm Set Shards, Weapon Gems, and Legendary/Mythic gear sets.',
      accentBorder: 'border-[#6D28D9]/55',
      accentText: 'text-[#5B21B6]',
      stampBg: 'bg-[#6D28D9]/10',
      ctaLabel: 'Open Directory',
      onSelect: () => {
        onClose();
        onNavigateTab('arena');
      },
      icon: <GuideFeatureLogo featureId="terra_coop_dungeons" size={24} />,
    },
    {
      id: 'terra_traits_chaos',
      stopNo: '12',
      sectionTag: 'TRAITS & ENDGAME',
      title: 'Traits Index & Chaos Descent',
      badge: 'TRAITS · UMBRAL MAELSTROM',
      desc: 'Roll passive Hero & Familiar Traits up to Mythic with auto-roll pity stops to boost permanent Trait Index bonuses. Clear the Terravora Finale to unlock Chaos Descent & live 2–4P Nyxor raids.',
      accentBorder: 'border-[#A21CAF]/55',
      accentText: 'text-[#86198F]',
      stampBg: 'bg-[#A21CAF]/10',
      ctaLabel: 'Open Directory',
      onSelect: () => {
        onClose();
        onNavigateTab('arena');
      },
      icon: <GuideFeatureLogo featureId="directory" size={24} />,
    },
  ];

  const aetherisFeatures: UnlockFeatureCard[] = [
    {
      id: 'air_world_map',
      stopNo: '01',
      sectionTag: 'FLOATING ARCHIPELAGO',
      title: 'Aetheris Sky Islands (1.5M–7.5M CP)',
      badge: 'WORLD MAP · ACT III',
      desc: 'Chart all 27 sky-islands & sea-cities above the Fallen Crown—from Zephyr Haven and Cloudrest Isle up to Halcyon Crown and Tempest Eyrie—and liberate 7 major citadels.',
      accentBorder: 'border-[#0284C7]/60',
      accentText: 'text-[#0369A1]',
      stampBg: 'bg-[#0284C7]/10',
      ctaLabel: 'Open Sky Map',
      onSelect: () => {
        onClose();
        onNavigateTab('map');
      },
      icon: <ContinentCrestLogo continent="aetheris" size={24} framed={false} />,
    },
    {
      id: 'air_ascensions',
      stopNo: '02',
      sectionTag: 'ACT III CALLINGS',
      title: 'Ascension Classes (Paladin · Slayer · Priest · Archmage)',
      badge: 'HERO · ACT III ASCENSION',
      desc: 'Advance beyond your Act II sub-class into Paladin (Sustain/Tank), Slayer (DPS/Debuff), Priest (Sustain/Heal), or Archmage (DPS/Burst) with dedicated Act III skill trees.',
      accentBorder: 'border-[#2563EB]/60',
      accentText: 'text-[#1D4ED8]',
      stampBg: 'bg-[#2563EB]/10',
      ctaLabel: 'Open Class',
      onSelect: () => {
        onClose();
        if (onOpenClass) onOpenClass();
        else onNavigateTab('character');
      },
      icon: <GuideFeatureLogo featureId="terra_ascension" size={24} />,
    },
    {
      id: 'air_ranks',
      stopNo: '03',
      sectionTag: 'SKY PROGRESSION',
      title: 'Rank Promotions (Lv.76–105) & Skill Cap 55',
      badge: 'RANKS · UP TO 9.5M CP',
      desc: 'Break past Lv.75 and push up to Lv.105, Rank 20, Slot Lv.105, and Skill Lv.55 using Aetheris materials, Spirit Dew, and refined sky ores.',
      accentBorder: 'border-[#0F766E]/60',
      accentText: 'text-[#115E59]',
      stampBg: 'bg-[#0F766E]/10',
      ctaLabel: 'View Hero',
      onSelect: () => {
        onClose();
        onNavigateTab('character');
      },
      icon: <GuideFeatureLogo featureId="terra_ranks" size={24} />,
    },
    {
      id: 'air_sky_pagoda',
      stopNo: '04',
      sectionTag: 'DIRECTORY · TOWERS',
      title: 'The Sky Pagoda (100 Tiers)',
      badge: 'UNLIMITED TRIES · AUTO',
      desc: 'Climb the 100-tier floating pagoda inside the Realm Directory. Earn Ancient red gear, Spirit Dew, Star Shards, Lockstones, Special Seals, and Wind-Core caches up to 7.5M power.',
      accentBorder: 'border-[#0369A1]/60',
      accentText: 'text-[#075985]',
      stampBg: 'bg-[#0369A1]/10',
      ctaLabel: 'Enter Pagoda',
      onSelect: () => {
        onClose();
        if (onOpenSkyPagoda) onOpenSkyPagoda();
        else onNavigateTab('arena');
      },
      icon: <GuideFeatureLogo featureId="directory" size={24} />,
    },
    {
      id: 'air_dungeons',
      stopNo: '05',
      sectionTag: 'SKY VAULT RUNS',
      title: '4 Aetheris Gear Dungeons (Lv.82–105)',
      badge: 'NORMAL · HARD · INSANE',
      desc: 'Clear Cloudspire Astrolabe, Solaris Sky-Sanctum, Tempest Spire Vault, and Crown of Zephyria Citadel to collect Mythic & Ancient Set Shards and forge exact slots in Inventory.',
      accentBorder: 'border-[#6D28D9]/60',
      accentText: 'text-[#5B21B6]',
      stampBg: 'bg-[#6D28D9]/10',
      ctaLabel: 'Open Directory',
      onSelect: () => {
        onClose();
        onNavigateTab('arena');
      },
      icon: <GuideFeatureLogo featureId="terra_coop_dungeons" size={24} />,
    },
    {
      id: 'air_ancient_gear',
      stopNo: '06',
      sectionTag: 'PINNACLE RARITY',
      title: 'Ancient Gear (Crimson Red Tier)',
      badge: 'ANCIENT · 2 GEM SOCKETS',
      desc: 'Act III crowns your arsenal with crimson Ancient gear (Skysworn & Belfry-Choir Lv.105 sets) and 2-socket Ancient weapons. Divine gear stays sealed for higher Acts.',
      accentBorder: 'border-[#DC2626]/65',
      accentText: 'text-[#B91C1C]',
      stampBg: 'bg-[#DC2626]/10',
      ctaLabel: 'Inspect Tome',
      onSelect: () => {
        onClose();
        onNavigateTab('codex');
      },
      icon: <GuideFeatureLogo featureId="terra_combat_mastery" size={24} />,
    },
    {
      id: 'air_familiars',
      stopNo: '07',
      sectionTag: 'SANCTUARY · SKY GROVE',
      title: '8 Unique Aetheris Sky Familiars',
      badge: 'CUSTOM SPRITES · 16 NODES',
      desc: 'Hatch eight distinct Aetheris companions—each with custom pixel silhouettes, unique assist skills, debuffs, buffs, and full 16-node skill trees that rival hero power.',
      accentBorder: 'border-[#047857]/55',
      accentText: 'text-[#065F46]',
      stampBg: 'bg-[#047857]/10',
      ctaLabel: 'Open Grove',
      onSelect: () => {
        onClose();
        if (onOpenSanctuaryTab) onOpenSanctuaryTab('familiar');
        else onNavigateTab('sanctuary');
      },
      icon: <GuideFeatureLogo featureId="familiars" size={24} />,
    },
    {
      id: 'air_sky_vault',
      stopNo: '08',
      sectionTag: 'SANCTUARY · RELICS',
      title: 'Aetheris Sky-Vault & 3 Relic Sets',
      badge: '15 RELICS · 5 MYTHIC',
      desc: 'Summon from the newly opened Aetheris Sky-Vault to collect 15 new relics including the Mythic Crimson Diadem and Sigil of Sovereign Gale, plus 5★ upgrades and slot Resonance.',
      accentBorder: 'border-[#0E7490]/60',
      accentText: 'text-[#0E5A6F]',
      stampBg: 'bg-[#0E7490]/10',
      ctaLabel: 'Open Sky-Vault',
      onSelect: () => {
        onClose();
        if (onOpenSanctuaryTab) onOpenSanctuaryTab('relics');
        else onNavigateTab('sanctuary');
      },
      icon: <GuideFeatureLogo featureId="terra_sanctuary" size={24} />,
    },
    {
      id: 'air_prayers_traits',
      stopNo: '09',
      sectionTag: 'SANCTUARY · ALTAR',
      title: 'Special Prayer Act III & Mythic Traits',
      badge: 'TARGETED PULLS · INDEX',
      desc: 'Channel Special Prayer Seals directly on Paladin, Slayer, Priest, or Archmage banners, and roll Mythic Hero & Familiar Traits with auto-stop pity protection.',
      accentBorder: 'border-[#9333EA]/55',
      accentText: 'text-[#7E22CE]',
      stampBg: 'bg-[#9333EA]/10',
      ctaLabel: 'Open Sanctuary',
      onSelect: () => {
        onClose();
        if (onOpenSanctuaryTab) onOpenSanctuaryTab('prayer');
        else onNavigateTab('sanctuary');
      },
      icon: <GuideFeatureLogo featureId="fortune_chest" size={24} />,
    },
    {
      id: 'air_bounties_order',
      stopNo: '10',
      sectionTag: 'WANTED & CIPHERS',
      title: 'Bronze Seal Mercenaries & Zephyria Order',
      badge: 'T3 BOUNTIES · ORDER',
      desc: 'Track Act III Bronze Seal bounty hunters across floating docks and unmask Harbinger Zephyria’s aerial cells inside the Abyssal Order dossier.',
      accentBorder: 'border-[#7E22CE]/55',
      accentText: 'text-[#6B21A8]',
      stampBg: 'bg-[#7E22CE]/10',
      ctaLabel: 'View Order',
      onSelect: () => {
        onClose();
        onNavigateTab('order');
      },
      icon: (
        <MercenaryLogo
          sealId="bronze_1"
          weaponStyle="blade"
          crestPrimary="#0284C7"
          crestAccent="#EF4444"
          discovered
          size={24}
        />
      ),
    },
    {
      id: 'air_wars_corps',
      stopNo: '11',
      sectionTag: 'SKY DEFENSE',
      title: 'Aetheris Allied Faction Wars (2–4P)',
      badge: 'ARMY CORPS · CO-OP',
      desc: 'Defend besieged sky citadels with your Hero, garrisoned Army Corps, War Decrees, or live 2–4 player Co-op squads through multi-wave aerial sieges.',
      accentBorder: 'border-[#B91C1C]/55',
      accentText: 'text-[#991B1B]',
      stampBg: 'bg-[#B91C1C]/10',
      ctaLabel: 'Open War Map',
      onSelect: () => {
        onClose();
        onNavigateTab('map');
      },
      icon: <GuideFeatureLogo featureId="faction_wars" size={24} />,
    },
    {
      id: 'air_chaos_ascent',
      stopNo: '12',
      sectionTag: 'ENDGAME HORIZON',
      title: 'Chaos Ascent & Harbinger Rematches',
      badge: 'SURGE TIERS · CO-OP',
      desc: 'Re-challenge Thalassa, Bramok, and Zephyria or rally a 2–4P squad into Chaos Ascent Surge tiers against the fractured Umbral Maelstrom threats.',
      accentBorder: 'border-[#4338CA]/60',
      accentText: 'text-[#3730A3]',
      stampBg: 'bg-[#4338CA]/10',
      ctaLabel: 'Enter Directory',
      onSelect: () => {
        onClose();
        onNavigateTab('arena');
      },
      icon: <GuideFeatureLogo featureId="world_map" size={24} />,
    },
  ];

  const features = showAetheris
    ? aetherisFeatures
    : showTerravora
    ? terravoraFeatures
    : pelagosFeatures;
  const leftColumn = features.filter((_, i) => i % 2 === 0);
  const rightColumn = features.filter((_, i) => i % 2 === 1);

  const renderBrochureStop = (feat: UnlockFeatureCard) => (
    <div
      key={feat.id}
      className={`rounded-xl border-2 ${feat.accentBorder} p-2.5 sm:p-3 flex flex-col justify-between gap-2 ${
        showAetheris
          ? 'bg-[#F0F7FF] shadow-[0_2px_0_rgba(30,58,138,0.18)]'
          : 'bg-[#FAF1DA] shadow-[0_2px_0_rgba(43,29,18,0.18)]'
      }`}
    >
      <div>
        <div
          className={`flex items-start justify-between gap-2 mb-1.5 pb-1.5 border-b border-dashed ${
            showAetheris ? 'border-[#2563EB]/30' : 'border-[#8C6D46]/40'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={`w-9 h-9 rounded-lg border-2 flex items-center justify-center shrink-0 shadow-sm ${
                showAetheris
                  ? 'bg-[#0F1E3A] border-[#1E3A8A]'
                  : 'bg-[#161B26] border-[#2B1D12]'
              }`}
            >
              {feat.icon}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span
                  className={`text-[8px] font-extrabold font-pixel px-1.5 py-0.5 rounded border border-current/25 ${feat.stampBg} ${feat.accentText}`}
                >
                  STOP {feat.stopNo} · {feat.sectionTag}
                </span>
              </div>
              <h3
                className={`text-xs font-extrabold leading-snug break-words mt-0.5 ${
                  showAetheris ? 'text-[#0C1E38]' : 'text-[#1E130B]'
                }`}
              >
                {feat.title}
              </h3>
            </div>
          </div>
        </div>
        <p
          className={`text-[11px] leading-relaxed ${
            showAetheris ? 'text-[#1E3A5F]' : 'text-[#3F2A1A]'
          }`}
        >
          {feat.desc}
        </p>
      </div>

      <div className="flex items-center justify-between gap-2 pt-1">
        <span className={`text-[9px] font-extrabold font-pixel uppercase ${feat.accentText}`}>
          {feat.badge}
        </span>
        <button
          type="button"
          onClick={feat.onSelect}
          className={`pixel-btn px-2.5 py-1 rounded-lg border text-[10px] font-extrabold inline-flex items-center gap-1.5 shrink-0 ${
            showAetheris
              ? 'bg-[#1E3A8A] hover:bg-[#1D4ED8] border-[#0B1633] text-[#E0F2FE]'
              : 'bg-[#2B1D12] hover:bg-[#3F2B1B] border-[#0B0E14] text-[#FCEFC7]'
          }`}
        >
          <span>{feat.ctaLabel}</span>
          <PixelArrowRight color={showAetheris ? '#7DD3FC' : '#FBBF24'} size={8} />
        </button>
      </div>
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-[85] bg-black/80 flex items-center justify-center p-2.5 sm:p-4"
      onClick={onClose}
    >
      <div
        className={`w-full max-w-3xl max-h-[92vh] flex flex-col rounded-2xl border-2 border-[#0B0E14] pixel-panel overflow-hidden shadow-2xl ${
          showAetheris
            ? 'bg-[#DCEBF8] text-[#0F1E33]'
            : showTerravora
            ? 'bg-[#EBD3AF] text-[#1E130B]'
            : 'bg-[#EFE0BE] text-[#1E130B]'
        }`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Travel Brochure Masthead Ribbon */}
        <div
          className={`px-3 sm:px-4 py-1.5 border-b-2 border-[#0B0E14] flex items-center justify-between gap-2 text-[9px] sm:text-[10px] font-extrabold font-pixel tracking-wider uppercase ${
            showAetheris
              ? 'bg-gradient-to-r from-[#1E3A8A] via-[#3730A3] to-[#0284C7] text-[#E0F2FE]'
              : showTerravora
              ? 'bg-[#7C2D12] text-[#FDE68A]'
              : 'bg-[#0E4D64] text-[#E0F2FE]'
          }`}
        >
          <span className="inline-flex items-center gap-1.5 truncate">
            <PixelBrochureCompass size={14} />
            <span className="truncate">
              Royal Astralis Cartography Guild · Illustrated Travel Brochure
            </span>
          </span>
          <span className="shrink-0 opacity-90">
            {showAetheris
              ? 'EDITION III · SKY CHARTS'
              : showTerravora
              ? 'EDITION II · CANYON PASS'
              : 'EDITION I · SEA CHARTS'}
          </span>
        </div>

        {/* Folded Brochure Cover Header */}
        <div
          className={`px-4 py-3 border-b-2 flex items-center justify-between gap-3 ${
            showAetheris
              ? 'bg-gradient-to-r from-[#B8DCFA] via-[#F0F8FF] to-[#D4CEFB] border-[#1E3A5F]'
              : showTerravora
              ? 'bg-gradient-to-r from-[#E8CFA1] via-[#F4E6C8] to-[#E6C594] border-[#2B1D12]'
              : 'bg-gradient-to-r from-[#DFDFC7] via-[#F4ECD6] to-[#D4E4E2] border-[#2B1D12]'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <ContinentCrestLogo
              continent={showAetheris ? 'aetheris' : showTerravora ? 'terravora' : 'pelagos'}
              size={44}
            />
            <div className="min-w-0">
              <div
                className={`text-[9px] sm:text-[10px] font-extrabold font-pixel uppercase tracking-wider ${
                  showAetheris
                    ? 'text-[#0369A1]'
                    : showTerravora
                    ? 'text-[#9A3412]'
                    : 'text-[#0E5A6F]'
                }`}
              >
                {showAetheris
                  ? 'Sky Visitor’s Pamphlet · Aetheris Unlocked'
                  : showTerravora
                  ? 'Frontier Visitor’s Pamphlet · Terravora Unlocked'
                  : 'Archipelago Visitor’s Pamphlet · Valenport Saved'}
              </div>
              <h2
                className={`text-sm sm:text-lg font-extrabold font-pixel leading-tight ${
                  showAetheris ? 'text-[#0C1E38]' : 'text-[#1B110A]'
                }`}
              >
                {showAetheris
                  ? 'Ascend Aetheris · Sky Travel Guide'
                  : showTerravora
                  ? 'Explore Terravora · Travel Guide'
                  : 'Visit the Pelagos Isles · Travel Guide'}
              </h2>
              <p
                className={`text-[10px] sm:text-[11px] font-semibold ${
                  showAetheris ? 'text-[#1E3A5F]' : 'text-[#543924]'
                }`}
              >
                {showAetheris
                  ? 'Floating sky islands, Act III ascensions, Sky Pagoda, 4 Dungeons, Sky-Vault & 8 unique familiars'
                  : showTerravora
                  ? 'Canyon routes, Ascension shrines, Sunforge dungeons, Iron Seals & Deep Mine itineraries'
                  : 'Sea lanes, island realms, sanctuary groves, traits & harbor merchant directories'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden sm:flex flex-col items-center">
              <PixelWaxSeal
                tone={showAetheris ? 'sky' : showTerravora ? 'amber' : 'crimson'}
                status="stamped"
                size={30}
              />
              <span
                className={`text-[7px] font-extrabold font-pixel uppercase tracking-wider mt-0.5 ${
                  showAetheris ? 'text-[#0369A1]' : 'text-[#5A3D28]'
                }`}
              >
                {showAetheris ? 'SKY CHARTER' : showTerravora ? 'FRONTIER PASS' : 'PORT VISA'}
              </span>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={
                showAetheris
                  ? 'Close Aetheris Guide'
                  : showTerravora
                  ? 'Close Terravora Guide'
                  : 'Close Pelagos Guide'
              }
              className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${
                showAetheris
                  ? 'bg-[#1E3A8A] border-[#0B1633] text-[#E0F2FE] hover:bg-[#1D4ED8]'
                  : 'bg-[#2B1D12] border-[#0B0E14] text-[#FDE68A] hover:bg-[#3E2A1A]'
              }`}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Brochure Volume Switcher (Strictly gated to unlocked Acts only) */}
        {(isTerravora || isAetheris) && (
          <div
            className={`px-4 py-1.5 border-b flex items-center justify-between gap-2 flex-wrap ${
              showAetheris
                ? 'bg-[#C8E0F4] border-[#3B82F6]/40'
                : 'bg-[#E4CFA6] border-[#8C6D46]/50'
            }`}
          >
            <span
              className={`text-[10px] font-extrabold font-pixel uppercase ${
                showAetheris ? 'text-[#1E3A5F]' : 'text-[#4A321F]'
              }`}
            >
              Select Brochure Volume:
            </span>
            <div className="inline-flex items-center gap-1.5 flex-wrap">
              <button
                type="button"
                onClick={() => setEdition('pelagos')}
                className={`px-2.5 py-1 rounded-lg border text-[10px] font-extrabold font-pixel inline-flex items-center gap-1.5 transition ${
                  edition === 'pelagos'
                    ? 'bg-[#0E4D64] border-[#0B0E14] text-[#E0F2FE] shadow'
                    : 'bg-[#FAF1DA] border-[#8C6D46]/60 text-[#3F2A1A] hover:bg-[#FFF7E6]'
                }`}
              >
                <ContinentCrestLogo continent="pelagos" size={14} framed={false} />
                <span>Pelagos Isles</span>
              </button>
              {isTerravora && (
                <button
                  type="button"
                  onClick={() => setEdition('terravora')}
                  className={`px-2.5 py-1 rounded-lg border text-[10px] font-extrabold font-pixel inline-flex items-center gap-1.5 transition ${
                    edition === 'terravora'
                      ? 'bg-[#9A3412] border-[#0B0E14] text-[#FEF3C7] shadow'
                      : 'bg-[#FAF1DA] border-[#8C6D46]/60 text-[#3F2A1A] hover:bg-[#FFF7E6]'
                  }`}
                >
                  <ContinentCrestLogo continent="terravora" size={14} framed={false} />
                  <span>Terravora Frontier</span>
                </button>
              )}
              {isAetheris && (
                <button
                  type="button"
                  onClick={() => setEdition('aetheris')}
                  className={`px-2.5 py-1 rounded-lg border text-[10px] font-extrabold font-pixel inline-flex items-center gap-1.5 transition ${
                    edition === 'aetheris'
                      ? 'bg-[#1D4ED8] border-[#0B0E14] text-[#E0F2FE] shadow'
                      : 'bg-[#EFF6FF] border-[#3B82F6]/60 text-[#1E3A5F] hover:bg-white'
                  }`}
                >
                  <ContinentCrestLogo continent="aetheris" size={14} framed={false} />
                  <span>Aetheris Sky</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Companion Travel Postcard Flap */}
        <div
          className={`px-4 py-2.5 border-b-2 border-dashed flex items-center gap-3 ${
            showAetheris
              ? 'bg-[#CFE5F8] border-[#2563EB]/45'
              : 'bg-[#E8D5AF] border-[#8C6D46]/65'
          }`}
        >
          <div className="w-11 h-11 rounded-lg bg-[#161B26] border-2 border-[#0B0E14] flex items-center justify-center shrink-0">
            <CompanionSprite
              size={38}
              lanternTone={showAetheris ? 'violet' : showTerravora ? 'amber' : 'cyan'}
            />
          </div>
          <div className="min-w-0 flex-1">
            <div
              className={`flex items-center gap-1.5 text-[9px] font-extrabold font-pixel uppercase tracking-wider ${
                showAetheris ? 'text-[#1E40AF]' : 'text-[#6B4423]'
              }`}
            >
              <span>TRAVELER’S DISPATCH · FROM {COMPANION_NAME}</span>
            </div>
            <p
              className={`text-xs leading-relaxed font-medium ${
                showAetheris ? 'text-[#0F1E33]' : 'text-[#2B1D12]'
              }`}
            >
              {showAetheris
                ? '“Above the storm-wall, Aetheris drifts wide open! Awaken your Act III Ascension up to Lv.105, climb the 100-tier Sky Pagoda, clear 4 sky dungeons for crimson Ancient gear, unlock the Sky-Vault, and bond with eight unique sky familiars.”'
                : showTerravora
                ? '“The Eastern Storm-Wall has shattered! Across Amberfin Strait rise sandstone canyons, Sunforged dungeons, your Class Ascension shrines, Iron Seal bounties, and darker Chaos tremors stirring beneath Split Mesa.”'
                : '“Valenport’s sea-chains held, and the harbor lanterns are burning bright again! Beyond the breakwater waits all of Pelagos: fallen ports to reclaim, rival Copper Seal hunters on the road, and old vaults ready to be opened.”'}
            </p>
          </div>
        </div>

        {/* Bi-Fold Travel Brochure Inside Spread (Dashed Center Crease on md+) */}
        <div
          className={`p-3.5 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-3 relative ${
            showAetheris
              ? 'bg-gradient-to-b from-[#E5F2FD] via-[#DCEBF8] to-[#E2DFFC]'
              : showTerravora
              ? 'bg-[#EBD3AF]'
              : 'bg-[#EFE0BE]'
          }`}
        >
          <div
            className={`flex flex-col gap-2.5 md:pr-2 md:border-r-2 md:border-dashed ${
              showAetheris ? 'md:border-[#2563EB]/35' : 'md:border-[#8C6D46]/50'
            }`}
          >
            <div
              className={`flex items-center justify-between px-1 pb-1 border-b text-[9px] font-extrabold font-pixel uppercase tracking-wider ${
                showAetheris
                  ? 'border-[#2563EB]/35 text-[#1E3A5F]'
                  : 'border-[#8C6D46]/40 text-[#5A3D28]'
              }`}
            >
              <span>LEFT FOLIO · ROUTES &amp; ATTRACTIONS</span>
              <span>PG. 1</span>
            </div>
            {leftColumn.map(renderBrochureStop)}
          </div>

          <div className="flex flex-col gap-2.5 md:pl-1">
            <div
              className={`flex items-center justify-between px-1 pb-1 border-b text-[9px] font-extrabold font-pixel uppercase tracking-wider ${
                showAetheris
                  ? 'border-[#2563EB]/35 text-[#1E3A5F]'
                  : 'border-[#8C6D46]/40 text-[#5A3D28]'
              }`}
            >
              <span>RIGHT FOLIO · GUILD &amp; PROVISIONING</span>
              <span>PG. 2</span>
            </div>
            {rightColumn.map(renderBrochureStop)}
          </div>
        </div>

        {/* Brochure Back-Cover Footer */}
        <div
          className={`px-4 py-2.5 border-t-2 flex items-center justify-between gap-3 flex-wrap ${
            showAetheris
              ? 'bg-[#C4DFF6] border-[#1E3A5F]'
              : 'bg-[#E2CCA2] border-[#2B1D12]'
          }`}
        >
          <div
            className={`flex items-center gap-2 text-[11px] font-bold ${
              showAetheris ? 'text-[#1E3A5F]' : 'text-[#3F2A1A]'
            }`}
          >
            <PixelBrochureCompass size={16} />
            <span>Revisit this Travel Brochure anytime from the Chronicle or Town.</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={`pixel-btn px-4 py-2 rounded-xl hover:brightness-105 border-2 border-[#0B0E14] text-xs font-extrabold font-pixel whitespace-nowrap ${
              showAetheris
                ? 'bg-[#38BDF8] text-[#082F49]'
                : 'bg-[#B9D86A] text-[#0B0E14]'
            }`}
          >
            {showAetheris
              ? 'Ascend to Aetheris'
              : showTerravora
              ? 'March into Terravora'
              : 'Set Sail for Pelagos'}
          </button>
        </div>
      </div>
    </div>
  );
};
