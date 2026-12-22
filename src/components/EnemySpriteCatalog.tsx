import React from 'react';
import { EnemyArchetype, EnemyTier, SkillElement } from '../types/game';

const INK = '#0B0E14';

const Px: React.FC<{
  x: number;
  y: number;
  w?: number;
  h?: number;
  f: string;
  opacity?: number | string;
}> = ({ x, y, w = 1, h = 1, f, opacity }) => (
  <rect x={x} y={y} width={w} height={h} fill={f} opacity={opacity} />
);

export type EnemySilhouette =
  | 'avian_sovereign'
  | 'naval_captain'
  | 'spectral_wraith'
  | 'pharaoh_colossus'
  | 'prism_archon'
  | 'winged_lancer'
  | 'serpent_drake'
  | 'armored_brute'
  | 'cosmic_overlord'
  | 'grove_titan'
  | 'frost_knight'
  | 'raider_assassin'
  | 'pixel_slime'
  | 'sky_jellyfish'
  | 'arachnid_stalker'
  | 'winged_wyrm'
  | 'eye_construct'
  | 'cloud_elemental'
  | 'mimic_lantern'
  | 'crab_behemoth'
  | 'golem_quadruped';

const NON_HUMANOID_SILHOUETTES = new Set<EnemySilhouette>([
  'pixel_slime',
  'sky_jellyfish',
  'arachnid_stalker',
  'winged_wyrm',
  'eye_construct',
  'cloud_elemental',
  'mimic_lantern',
  'crab_behemoth',
  'golem_quadruped',
]);

export type EnemyHeadgear =
  | 'none'
  | 'crown'
  | 'horns_curved'
  | 'horns_tall'
  | 'tricorne'
  | 'admiral_plume'
  | 'mitre'
  | 'winged_helm'
  | 'hood'
  | 'halo_helm'
  | 'scarab_disk'
  | 'antlers'
  | 'ice_spikes'
  | 'iron_crest'
  | 'mask_split'
  | 'visor_slit'
  | 'turban_gem'
  | 'beak_crest';

export type EnemyWeapon =
  | 'none'
  | 'sword'
  | 'greatsword'
  | 'saber'
  | 'halberd'
  | 'lance'
  | 'staff_orb'
  | 'staff_crescent'
  | 'scythe'
  | 'axe'
  | 'hammer'
  | 'twin_daggers'
  | 'bow'
  | 'dual_blades'
  | 'trident'
  | 'flail'
  | 'anchor';

export type EnemyBack =
  | 'none'
  | 'cape'
  | 'tattered_cloak'
  | 'wings_feather'
  | 'wings_storm'
  | 'wings_bat'
  | 'wings_crystal'
  | 'wings_flame'
  | 'orbit_shards'
  | 'back_banner'
  | 'ring_halo'
  | 'fins'
  | 'roots';

export type EnemyOffhand =
  | 'none'
  | 'kite_shield'
  | 'round_shield'
  | 'tower_shield'
  | 'orb'
  | 'book'
  | 'lantern'
  | 'claw'
  | 'hook'
  | 'bell'
  | 'crystal';

export type EnemyAura =
  | 'none'
  | 'sparks'
  | 'eclipse_ring'
  | 'flames'
  | 'frost'
  | 'feathers'
  | 'runes'
  | 'void_dots';

export interface UniqueEnemyDesign {
  silhouette: EnemySilhouette;
  headgear: EnemyHeadgear;
  weapon: EnemyWeapon;
  back: EnemyBack;
  offhand: EnemyOffhand;
  aura: EnemyAura;
  primary: string;
  secondary: string;
  accent: string;
  eye: string;
  trim: string;
}

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h >>> 0);
}

/**
 * Hand-crafted bespoke designs for major named bosses, mini-bosses, harbingers,
 * dungeon bosses, Sky Pagoda bosses, Glass-Tide Cathedral bosses, and Chaos Gods.
 */
const HANDCRAFTED_ENEMIES: Record<string, UniqueEnemyDesign> = {
  // ── Act I: Prologue & Pelagos ──
  'siegebreaker vorn': {
    silhouette: 'armored_brute',
    headgear: 'horns_curved',
    weapon: 'hammer',
    back: 'cape',
    offhand: 'tower_shield',
    aura: 'flames',
    primary: '#3F3F46',
    secondary: '#7F1D1D',
    accent: '#F97316',
    eye: '#FEF08A',
    trim: '#D4D4D8',
  },
  'pyra, cinder warlord': {
    silhouette: 'winged_lancer',
    headgear: 'horns_tall',
    weapon: 'greatsword',
    back: 'wings_flame',
    offhand: 'orb',
    aura: 'flames',
    primary: '#7C2D12',
    secondary: '#EA580C',
    accent: '#FDE047',
    eye: '#FFFFFF',
    trim: '#F97316',
  },
  'valkor, void-warden': {
    silhouette: 'frost_knight',
    headgear: 'ice_spikes',
    weapon: 'halberd',
    back: 'wings_crystal',
    offhand: 'orb',
    aura: 'frost',
    primary: '#1E293B',
    secondary: '#38BDF8',
    accent: '#C084FC',
    eye: '#E0F2FE',
    trim: '#7DD3FC',
  },
  'thalassa, the drowned choir': {
    silhouette: 'cosmic_overlord',
    headgear: 'crown',
    weapon: 'trident',
    back: 'wings_storm',
    offhand: 'bell',
    aura: 'void_dots',
    primary: '#0C4A6E',
    secondary: '#0891B2',
    accent: '#E879F9',
    eye: '#BAE6FD',
    trim: '#67E8F9',
  },
  'tide-reaver': {
    silhouette: 'naval_captain',
    headgear: 'tricorne',
    weapon: 'anchor',
    back: 'cape',
    offhand: 'hook',
    aura: 'sparks',
    primary: '#1E3A5F',
    secondary: '#0F766E',
    accent: '#34D399',
    eye: '#FEF08A',
    trim: '#94A3B8',
  },
  'razorfin matriarch': {
    silhouette: 'serpent_drake',
    headgear: 'none',
    weapon: 'none',
    back: 'fins',
    offhand: 'claw',
    aura: 'sparks',
    primary: '#0F766E',
    secondary: '#115E59',
    accent: '#84CC16',
    eye: '#FDE047',
    trim: '#5EEAD4',
  },
  'choir master': {
    silhouette: 'spectral_wraith',
    headgear: 'mitre',
    weapon: 'staff_crescent',
    back: 'tattered_cloak',
    offhand: 'bell',
    aura: 'runes',
    primary: '#1E1B4B',
    secondary: '#38BDF8',
    accent: '#BAE6FD',
    eye: '#FFFFFF',
    trim: '#818CF8',
  },
  'vault exarch': {
    silhouette: 'prism_archon',
    headgear: 'halo_helm',
    weapon: 'halberd',
    back: 'orbit_shards',
    offhand: 'book',
    aura: 'sparks',
    primary: '#0F172A',
    secondary: '#0EA5E9',
    accent: '#FDE047',
    eye: '#67E8F9',
    trim: '#CBD5E1',
  },
  'the inquisitor': {
    silhouette: 'winged_lancer',
    headgear: 'mask_split',
    weapon: 'scythe',
    back: 'back_banner',
    offhand: 'lantern',
    aura: 'void_dots',
    primary: '#31103C',
    secondary: '#BE123C',
    accent: '#FB7185',
    eye: '#FEF08A',
    trim: '#E2E8F0',
  },
  'fallen pontiff': {
    silhouette: 'cosmic_overlord',
    headgear: 'mitre',
    weapon: 'staff_orb',
    back: 'ring_halo',
    offhand: 'book',
    aura: 'eclipse_ring',
    primary: '#1E1B4B',
    secondary: '#6D28D9',
    accent: '#FACC15',
    eye: '#38BDF8',
    trim: '#E0F2FE',
  },

  // ── Act II: Terravora & Dungeons ──
  'pharaoh-golem khepri': {
    silhouette: 'pharaoh_colossus',
    headgear: 'scarab_disk',
    weapon: 'hammer',
    back: 'ring_halo',
    offhand: 'crystal',
    aura: 'flames',
    primary: '#92400E',
    secondary: '#F59E0B',
    accent: '#FEF08A',
    eye: '#38BDF8',
    trim: '#FCD34D',
  },
  'jade-fault archon karyx': {
    silhouette: 'prism_archon',
    headgear: 'crown',
    weapon: 'staff_crescent',
    back: 'wings_crystal',
    offhand: 'crystal',
    aura: 'void_dots',
    primary: '#064E3B',
    secondary: '#10B981',
    accent: '#C084FC',
    eye: '#6EE7B7',
    trim: '#A7F3D0',
  },
  'obsidian sun-colossus solkar': {
    silhouette: 'pharaoh_colossus',
    headgear: 'horns_tall',
    weapon: 'greatsword',
    back: 'wings_flame',
    offhand: 'orb',
    aura: 'eclipse_ring',
    primary: '#1C1917',
    secondary: '#EA580C',
    accent: '#FACC15',
    eye: '#EF4444',
    trim: '#FB923C',
  },
  'stratum foreman': {
    silhouette: 'armored_brute',
    headgear: 'iron_crest',
    weapon: 'axe',
    back: 'back_banner',
    offhand: 'lantern',
    aura: 'sparks',
    primary: '#44403C',
    secondary: '#B45309',
    accent: '#FBBF24',
    eye: '#FB923C',
    trim: '#D6D3D1',
  },
  'stratum apex overlord': {
    silhouette: 'pharaoh_colossus',
    headgear: 'crown',
    weapon: 'flail',
    back: 'orbit_shards',
    offhand: 'tower_shield',
    aura: 'runes',
    primary: '#292524',
    secondary: '#D97706',
    accent: '#A855F7',
    eye: '#FDE047',
    trim: '#F59E0B',
  },
  'obsidian core warden': {
    silhouette: 'winged_lancer',
    headgear: 'visor_slit',
    weapon: 'halberd',
    back: 'cape',
    offhand: 'round_shield',
    aura: 'flames',
    primary: '#18181B',
    secondary: '#9A3412',
    accent: '#F97316',
    eye: '#FACC15',
    trim: '#78716C',
  },
  'stone marshal': {
    silhouette: 'armored_brute',
    headgear: 'iron_crest',
    weapon: 'halberd',
    back: 'cape',
    offhand: 'tower_shield',
    aura: 'runes',
    primary: '#57534E',
    secondary: '#78716C',
    accent: '#34D399',
    eye: '#F59E0B',
    trim: '#D6D3D1',
  },
  'bramok, titan of the split mesa': {
    silhouette: 'pharaoh_colossus',
    headgear: 'horns_curved',
    weapon: 'hammer',
    back: 'orbit_shards',
    offhand: 'claw',
    aura: 'eclipse_ring',
    primary: '#451A03',
    secondary: '#B45309',
    accent: '#E879F9',
    eye: '#FEF08A',
    trim: '#F59E0B',
  },
  'ironvein warden': {
    silhouette: 'frost_knight',
    headgear: 'horns_curved',
    weapon: 'greatsword',
    back: 'cape',
    offhand: 'kite_shield',
    aura: 'void_dots',
    primary: '#27272A',
    secondary: '#52525B',
    accent: '#A855F7',
    eye: '#E879F9',
    trim: '#A1A1AA',
  },
  'strait breaker': {
    silhouette: 'naval_captain',
    headgear: 'horns_curved',
    weapon: 'anchor',
    back: 'back_banner',
    offhand: 'round_shield',
    aura: 'sparks',
    primary: '#334155',
    secondary: '#475569',
    accent: '#38BDF8',
    eye: '#F87171',
    trim: '#CBD5E1',
  },

  // ── Act III: Aetheris World POIs & Sea-Cities ──
  'aether-commander': {
    silhouette: 'winged_lancer',
    headgear: 'winged_helm',
    weapon: 'greatsword',
    back: 'wings_feather',
    offhand: 'kite_shield',
    aura: 'sparks',
    primary: '#1E3A5F',
    secondary: '#E0F2FE',
    accent: '#38BDF8',
    eye: '#FEF08A',
    trim: '#FBBF24',
  },
  'gale archon': {
    silhouette: 'prism_archon',
    headgear: 'halo_helm',
    weapon: 'staff_orb',
    back: 'ring_halo',
    offhand: 'crystal',
    aura: 'feathers',
    primary: '#0E7490',
    secondary: '#67E8F9',
    accent: '#F8FAFC',
    eye: '#FEF08A',
    trim: '#7DD3FC',
  },
  'featherfall harpy-matriarch': {
    silhouette: 'avian_sovereign',
    headgear: 'beak_crest',
    weapon: 'lance',
    back: 'wings_feather',
    offhand: 'orb',
    aura: 'feathers',
    primary: '#047857',
    secondary: '#6EE7B7',
    accent: '#FDE68A',
    eye: '#FEF9C3',
    trim: '#A7F3D0',
  },
  'gale-corsair': {
    silhouette: 'naval_captain',
    headgear: 'tricorne',
    weapon: 'saber',
    back: 'cape',
    offhand: 'hook',
    aura: 'sparks',
    primary: '#164E63',
    secondary: '#0EA5E9',
    accent: '#FACC15',
    eye: '#E0F2FE',
    trim: '#BAE6FD',
  },
  'bastion wind-lord': {
    silhouette: 'winged_lancer',
    headgear: 'crown',
    weapon: 'lance',
    back: 'wings_storm',
    offhand: 'tower_shield',
    aura: 'runes',
    primary: '#1E3A8A',
    secondary: '#60A5FA',
    accent: '#E0F2FE',
    eye: '#FDE047',
    trim: '#93C5FD',
  },
  'solaris praetor': {
    silhouette: 'pharaoh_colossus',
    headgear: 'scarab_disk',
    weapon: 'lance',
    back: 'wings_flame',
    offhand: 'round_shield',
    aura: 'flames',
    primary: '#92400E',
    secondary: '#FDE047',
    accent: '#FFFFFF',
    eye: '#38BDF8',
    trim: '#F59E0B',
  },
  'cloud-admiral': {
    silhouette: 'naval_captain',
    headgear: 'admiral_plume',
    weapon: 'saber',
    back: 'back_banner',
    offhand: 'orb',
    aura: 'feathers',
    primary: '#172554',
    secondary: '#38BDF8',
    accent: '#FDE047',
    eye: '#FFFFFF',
    trim: '#E0F2FE',
  },
  'storm-seraph': {
    silhouette: 'avian_sovereign',
    headgear: 'halo_helm',
    weapon: 'dual_blades',
    back: 'wings_storm',
    offhand: 'none',
    aura: 'eclipse_ring',
    primary: '#312E81',
    secondary: '#818CF8',
    accent: '#F0ABFC',
    eye: '#FFFFFF',
    trim: '#C4B5FD',
  },
  'tide-harbor captain': {
    silhouette: 'naval_captain',
    headgear: 'admiral_plume',
    weapon: 'trident',
    back: 'cape',
    offhand: 'lantern',
    aura: 'sparks',
    primary: '#0C4A6E',
    secondary: '#22D3EE',
    accent: '#F97316',
    eye: '#FEF08A',
    trim: '#BAE6FD',
  },
  'atoll commodore': {
    silhouette: 'naval_captain',
    headgear: 'tricorne',
    weapon: 'halberd',
    back: 'back_banner',
    offhand: 'round_shield',
    aura: 'sparks',
    primary: '#155E75',
    secondary: '#2DD4BF',
    accent: '#FBBF24',
    eye: '#CCFBF1',
    trim: '#E2E8F0',
  },
  'reef-warden marshal': {
    silhouette: 'armored_brute',
    headgear: 'iron_crest',
    weapon: 'trident',
    back: 'fins',
    offhand: 'tower_shield',
    aura: 'frost',
    primary: '#0F766E',
    secondary: '#0369A1',
    accent: '#67E8F9',
    eye: '#FDE047',
    trim: '#5EEAD4',
  },
  'fog-corsair': {
    silhouette: 'raider_assassin',
    headgear: 'hood',
    weapon: 'saber',
    back: 'tattered_cloak',
    offhand: 'lantern',
    aura: 'void_dots',
    primary: '#334155',
    secondary: '#64748B',
    accent: '#67E8F9',
    eye: '#E0F2FE',
    trim: '#94A3B8',
  },
  'arch-gate sentinel': {
    silhouette: 'pharaoh_colossus',
    headgear: 'visor_slit',
    weapon: 'halberd',
    back: 'ring_halo',
    offhand: 'kite_shield',
    aura: 'runes',
    primary: '#1E293B',
    secondary: '#0284C7',
    accent: '#FDE68A',
    eye: '#38BDF8',
    trim: '#CBD5E1',
  },
  'north-wind corsair': {
    silhouette: 'frost_knight',
    headgear: 'tricorne',
    weapon: 'axe',
    back: 'cape',
    offhand: 'hook',
    aura: 'frost',
    primary: '#0F172A',
    secondary: '#38BDF8',
    accent: '#E0F2FE',
    eye: '#BAE6FD',
    trim: '#7DD3FC',
  },
  'cloud-wraith': {
    silhouette: 'spectral_wraith',
    headgear: 'hood',
    weapon: 'scythe',
    back: 'tattered_cloak',
    offhand: 'orb',
    aura: 'feathers',
    primary: '#312E81',
    secondary: '#93C5FD',
    accent: '#E0F2FE',
    eye: '#67E8F9',
    trim: '#C7D2FE',
  },
  'sky-harpy queen': {
    silhouette: 'avian_sovereign',
    headgear: 'crown',
    weapon: 'twin_daggers',
    back: 'wings_feather',
    offhand: 'claw',
    aura: 'feathers',
    primary: '#3B0764',
    secondary: '#C084FC',
    accent: '#67E8F9',
    eye: '#FEF08A',
    trim: '#E9D5FF',
  },
  'solaris roc': {
    silhouette: 'avian_sovereign',
    headgear: 'beak_crest',
    weapon: 'none',
    back: 'wings_flame',
    offhand: 'claw',
    aura: 'flames',
    primary: '#B45309',
    secondary: '#FACC15',
    accent: '#FEF9C3',
    eye: '#EF4444',
    trim: '#F59E0B',
  },
  'cirrus duelist': {
    silhouette: 'raider_assassin',
    headgear: 'winged_helm',
    weapon: 'dual_blades',
    back: 'cape',
    offhand: 'none',
    aura: 'feathers',
    primary: '#1E40AF',
    secondary: '#BAE6FD',
    accent: '#34D399',
    eye: '#FFFFFF',
    trim: '#7DD3FC',
  },
  'drift-harrier': {
    silhouette: 'avian_sovereign',
    headgear: 'mask_split',
    weapon: 'bow',
    back: 'wings_feather',
    offhand: 'none',
    aura: 'sparks',
    primary: '#0F766E',
    secondary: '#67E8F9',
    accent: '#FDE047',
    eye: '#FFFFFF',
    trim: '#99F6E4',
  },
  'gale-cantor': {
    silhouette: 'spectral_wraith',
    headgear: 'halo_helm',
    weapon: 'staff_crescent',
    back: 'ring_halo',
    offhand: 'bell',
    aura: 'runes',
    primary: '#164E63',
    secondary: '#A5F3FC',
    accent: '#F59E0B',
    eye: '#FEF08A',
    trim: '#67E8F9',
  },
  'starcrest lancer': {
    silhouette: 'winged_lancer',
    headgear: 'iron_crest',
    weapon: 'lance',
    back: 'back_banner',
    offhand: 'kite_shield',
    aura: 'sparks',
    primary: '#1E293B',
    secondary: '#F8FAFC',
    accent: '#38BDF8',
    eye: '#FDE047',
    trim: '#FBBF24',
  },
  'stormtalon raider': {
    silhouette: 'raider_assassin',
    headgear: 'horns_curved',
    weapon: 'twin_daggers',
    back: 'wings_bat',
    offhand: 'none',
    aura: 'void_dots',
    primary: '#3B0764',
    secondary: '#A855F7',
    accent: '#38BDF8',
    eye: '#F0ABFC',
    trim: '#C084FC',
  },
  'squallfang captain': {
    silhouette: 'naval_captain',
    headgear: 'horns_tall',
    weapon: 'flail',
    back: 'wings_bat',
    offhand: 'hook',
    aura: 'sparks',
    primary: '#4C1D95',
    secondary: '#EC4899',
    accent: '#7DD3FC',
    eye: '#FEF08A',
    trim: '#E879F9',
  },

  // ── Act III: Sky Pagoda 10 Wing Bosses ──
  'gale-corsair warden': {
    silhouette: 'naval_captain',
    headgear: 'winged_helm',
    weapon: 'saber',
    back: 'wings_feather',
    offhand: 'round_shield',
    aura: 'sparks',
    primary: '#0E7490',
    secondary: '#38BDF8',
    accent: '#FDE047',
    eye: '#FFFFFF',
    trim: '#E0F2FE',
  },
  'drift-ring arbitrator': {
    silhouette: 'prism_archon',
    headgear: 'halo_helm',
    weapon: 'staff_orb',
    back: 'orbit_shards',
    offhand: 'book',
    aura: 'runes',
    primary: '#1E1B4B',
    secondary: '#FDE047',
    accent: '#38BDF8',
    eye: '#FFFFFF',
    trim: '#FACC15',
  },
  'astrolabe regent': {
    silhouette: 'prism_archon',
    headgear: 'scarab_disk',
    weapon: 'staff_crescent',
    back: 'ring_halo',
    offhand: 'orb',
    aura: 'eclipse_ring',
    primary: '#0F172A',
    secondary: '#7DD3FC',
    accent: '#F59E0B',
    eye: '#67E8F9',
    trim: '#E2E8F0',
  },
  'stormtalon commodore': {
    silhouette: 'naval_captain',
    headgear: 'admiral_plume',
    weapon: 'dual_blades',
    back: 'wings_storm',
    offhand: 'none',
    aura: 'void_dots',
    primary: '#4A044E',
    secondary: '#E879F9',
    accent: '#FACC15',
    eye: '#67E8F9',
    trim: '#F0ABFC',
  },
  'warden of the fallen crown': {
    silhouette: 'spectral_wraith',
    headgear: 'crown',
    weapon: 'greatsword',
    back: 'wings_crystal',
    offhand: 'lantern',
    aura: 'void_dots',
    primary: '#1F1B2E',
    secondary: '#8B5CF6',
    accent: '#94A3B8',
    eye: '#38BDF8',
    trim: '#C4B5FD',
  },
  'solaris roc sovereign': {
    silhouette: 'avian_sovereign',
    headgear: 'crown',
    weapon: 'staff_orb',
    back: 'wings_flame',
    offhand: 'orb',
    aura: 'flames',
    primary: '#7C2D12',
    secondary: '#F97316',
    accent: '#FEF08A',
    eye: '#FFFFFF',
    trim: '#FBBF24',
  },
  'halcyon high archon': {
    silhouette: 'prism_archon',
    headgear: 'mitre',
    weapon: 'lance',
    back: 'wings_feather',
    offhand: 'bell',
    aura: 'feathers',
    primary: '#1E3A8A',
    secondary: '#FDE68A',
    accent: '#FFFFFF',
    eye: '#67E8F9',
    trim: '#FACC15',
  },
  'tempest storm-seraph': {
    silhouette: 'avian_sovereign',
    headgear: 'horns_tall',
    weapon: 'halberd',
    back: 'wings_storm',
    offhand: 'crystal',
    aura: 'eclipse_ring',
    primary: '#082F49',
    secondary: '#22D3EE',
    accent: '#E879F9',
    eye: '#FFFFFF',
    trim: '#A5F3FC',
  },

  // ── Act III Finale & Dungeon Bosses ──
  'zephyria, sovereign of the gale': {
    silhouette: 'cosmic_overlord',
    headgear: 'crown',
    weapon: 'dual_blades',
    back: 'wings_storm',
    offhand: 'none',
    aura: 'eclipse_ring',
    primary: '#0C4A6E',
    secondary: '#22D3EE',
    accent: '#FDE047',
    eye: '#FFFFFF',
    trim: '#E879F9',
  },
  'zephyria · sovereign of the gale': {
    silhouette: 'cosmic_overlord',
    headgear: 'halo_helm',
    weapon: 'staff_crescent',
    back: 'wings_crystal',
    offhand: 'orb',
    aura: 'runes',
    primary: '#312E81',
    secondary: '#67E8F9',
    accent: '#C084FC',
    eye: '#FEF08A',
    trim: '#E0F2FE',
  },
  'celestial astrolabe sovereign': {
    silhouette: 'prism_archon',
    headgear: 'scarab_disk',
    weapon: 'staff_orb',
    back: 'orbit_shards',
    offhand: 'crystal',
    aura: 'eclipse_ring',
    primary: '#172554',
    secondary: '#38BDF8',
    accent: '#FBBF24',
    eye: '#E0F2FE',
    trim: '#C084FC',
  },
  'solaris dawn-titan': {
    silhouette: 'pharaoh_colossus',
    headgear: 'scarab_disk',
    weapon: 'greatsword',
    back: 'wings_flame',
    offhand: 'tower_shield',
    aura: 'flames',
    primary: '#78350F',
    secondary: '#F59E0B',
    accent: '#38BDF8',
    eye: '#FFFFFF',
    trim: '#FEF08A',
  },
  'aether-seraph malachai': {
    silhouette: 'avian_sovereign',
    headgear: 'winged_helm',
    weapon: 'scythe',
    back: 'wings_crystal',
    offhand: 'orb',
    aura: 'void_dots',
    primary: '#312E81',
    secondary: '#818CF8',
    accent: '#34D399',
    eye: '#FDE047',
    trim: '#E0E7FF',
  },
  'zephyria, ascended gale-empress': {
    silhouette: 'cosmic_overlord',
    headgear: 'halo_helm',
    weapon: 'dual_blades',
    back: 'wings_flame',
    offhand: 'none',
    aura: 'eclipse_ring',
    primary: '#450A0A',
    secondary: '#EF4444',
    accent: '#FDE047',
    eye: '#FFFFFF',
    trim: '#67E8F9',
  },

  // ── Eclipse Order / Chaos Gods ──
  'the demon king · sovereign of darkness': {
    silhouette: 'cosmic_overlord',
    headgear: 'horns_tall',
    weapon: 'greatsword',
    back: 'wings_bat',
    offhand: 'orb',
    aura: 'flames',
    primary: '#18181B',
    secondary: '#991B1B',
    accent: '#EF4444',
    eye: '#FEF08A',
    trim: '#7F1D1D',
  },
  'nyxor, weaver of the abyssal veil': {
    silhouette: 'cosmic_overlord',
    headgear: 'mask_split',
    weapon: 'scythe',
    back: 'wings_crystal',
    offhand: 'orb',
    aura: 'eclipse_ring',
    primary: '#2E1065',
    secondary: '#9333EA',
    accent: '#F43F5E',
    eye: '#FFFFFF',
    trim: '#E879F9',
  },
  'aetherion, architect of ruin': {
    silhouette: 'pharaoh_colossus',
    headgear: 'halo_helm',
    weapon: 'hammer',
    back: 'orbit_shards',
    offhand: 'crystal',
    aura: 'runes',
    primary: '#1E1B4B',
    secondary: '#06B6D4',
    accent: '#E879F9',
    eye: '#FDE047',
    trim: '#67E8F9',
  },
  'khaos-vorn, maw of entropy': {
    silhouette: 'cosmic_overlord',
    headgear: 'horns_curved',
    weapon: 'flail',
    back: 'ring_halo',
    offhand: 'claw',
    aura: 'void_dots',
    primary: '#09090B',
    secondary: '#BE123C',
    accent: '#A855F7',
    eye: '#F43F5E',
    trim: '#FB7185',
  },

  // ── Act III: Sky Pagoda Unique Non-Humanoid Roster (All 30 Creatures) ──
  // Wing 1: Cloud-Dew Terrace (Air)
  'nimbus dew-slime': {
    silhouette: 'pixel_slime',
    headgear: 'none',
    weapon: 'none',
    back: 'none',
    offhand: 'none',
    aura: 'none',
    primary: '#0EA5E9',
    secondary: '#7DD3FC',
    accent: '#E0F2FE',
    eye: '#0B0E14',
    trim: '#BAE6FD',
  },
  'squall-jelly drifter': {
    silhouette: 'sky_jellyfish',
    headgear: 'none',
    weapon: 'none',
    back: 'orbit_shards',
    offhand: 'none',
    aura: 'sparks',
    primary: '#0369A1',
    secondary: '#38BDF8',
    accent: '#A5F3FC',
    eye: '#FEF08A',
    trim: '#E0F2FE',
  },
  'king nimbus-slime': {
    silhouette: 'pixel_slime',
    headgear: 'crown',
    weapon: 'none',
    back: 'ring_halo',
    offhand: 'none',
    aura: 'feathers',
    primary: '#0284C7',
    secondary: '#67E8F9',
    accent: '#FDE047',
    eye: '#0B0E14',
    trim: '#FFFFFF',
  },
  // Wing 2: Bamboo Wind-Bells (Air)
  'paper-lantern imp': {
    silhouette: 'mimic_lantern',
    headgear: 'none',
    weapon: 'none',
    back: 'none',
    offhand: 'none',
    aura: 'flames',
    primary: '#991B1B',
    secondary: '#F59E0B',
    accent: '#FEF08A',
    eye: '#FFFFFF',
    trim: '#FCD34D',
  },
  'chime-maw bell': {
    silhouette: 'mimic_lantern',
    headgear: 'none',
    weapon: 'none',
    back: 'orbit_shards',
    offhand: 'none',
    aura: 'runes',
    primary: '#164E63',
    secondary: '#06B6D4',
    accent: '#67E8F9',
    eye: '#FEF08A',
    trim: '#BAE6FD',
  },
  'great pagoda bell-fiend': {
    silhouette: 'mimic_lantern',
    headgear: 'crown',
    weapon: 'none',
    back: 'ring_halo',
    offhand: 'none',
    aura: 'eclipse_ring',
    primary: '#0F766E',
    secondary: '#2DD4BF',
    accent: '#FDE047',
    eye: '#FB7185',
    trim: '#99F6E4',
  },
  // Wing 3: Azure Reef-Clouds (Water)
  'aether-bubble jelly': {
    silhouette: 'sky_jellyfish',
    headgear: 'none',
    weapon: 'none',
    back: 'none',
    offhand: 'none',
    aura: 'none',
    primary: '#1D4ED8',
    secondary: '#60A5FA',
    accent: '#BAE6FD',
    eye: '#FFFFFF',
    trim: '#93C5FD',
  },
  'monsoon shell-crab': {
    silhouette: 'crab_behemoth',
    headgear: 'none',
    weapon: 'none',
    back: 'fins',
    offhand: 'none',
    aura: 'sparks',
    primary: '#0C4A6E',
    secondary: '#0284C7',
    accent: '#38BDF8',
    eye: '#FDE047',
    trim: '#E0F2FE',
  },
  'tide-cloud leviathan crab': {
    silhouette: 'crab_behemoth',
    headgear: 'crown',
    weapon: 'none',
    back: 'wings_crystal',
    offhand: 'none',
    aura: 'frost',
    primary: '#1E3A8A',
    secondary: '#0EA5E9',
    accent: '#67E8F9',
    eye: '#FEF08A',
    trim: '#FDE047',
  },
  // Wing 4: Brass Orrery Loft (Light)
  'clockwork eye-drone': {
    silhouette: 'eye_construct',
    headgear: 'none',
    weapon: 'none',
    back: 'none',
    offhand: 'none',
    aura: 'sparks',
    primary: '#78350F',
    secondary: '#D97706',
    accent: '#FDE047',
    eye: '#38BDF8',
    trim: '#FBBF24',
  },
  'astrolabe arachnid': {
    silhouette: 'arachnid_stalker',
    headgear: 'none',
    weapon: 'none',
    back: 'ring_halo',
    offhand: 'none',
    aura: 'runes',
    primary: '#334155',
    secondary: '#B45309',
    accent: '#60A5FA',
    eye: '#FEF08A',
    trim: '#FBBF24',
  },
  'grand orrery beholder': {
    silhouette: 'eye_construct',
    headgear: 'halo_helm',
    weapon: 'none',
    back: 'orbit_shards',
    offhand: 'none',
    aura: 'eclipse_ring',
    primary: '#1E293B',
    secondary: '#F59E0B',
    accent: '#FEF08A',
    eye: '#67E8F9',
    trim: '#FDE68A',
  },
  // Wing 5: Storm-Silk Rafters (Chaos)
  'static silk-spinner': {
    silhouette: 'arachnid_stalker',
    headgear: 'none',
    weapon: 'none',
    back: 'none',
    offhand: 'none',
    aura: 'sparks',
    primary: '#3B0764',
    secondary: '#7C3AED',
    accent: '#C084FC',
    eye: '#67E8F9',
    trim: '#DDD6FE',
  },
  'gale-fang hound': {
    silhouette: 'golem_quadruped',
    headgear: 'none',
    weapon: 'none',
    back: 'wings_storm',
    offhand: 'none',
    aura: 'sparks',
    primary: '#2E1065',
    secondary: '#9333EA',
    accent: '#E879F9',
    eye: '#FEF08A',
    trim: '#C4B5FD',
  },
  'tempest widow-matriarch': {
    silhouette: 'arachnid_stalker',
    headgear: 'crown',
    weapon: 'none',
    back: 'wings_bat',
    offhand: 'none',
    aura: 'void_dots',
    primary: '#1E1B4B',
    secondary: '#A21CAF',
    accent: '#F472B6',
    eye: '#FDE047',
    trim: '#E879F9',
  },
  // Wing 6: Sunken Mist Gallery (Void)
  'void-ink slime': {
    silhouette: 'pixel_slime',
    headgear: 'none',
    weapon: 'none',
    back: 'none',
    offhand: 'none',
    aura: 'void_dots',
    primary: '#111827',
    secondary: '#4C1D95',
    accent: '#A855F7',
    eye: '#38BDF8',
    trim: '#94A3B8',
  },
  'hollow gale-vortex': {
    silhouette: 'cloud_elemental',
    headgear: 'none',
    weapon: 'none',
    back: 'orbit_shards',
    offhand: 'none',
    aura: 'void_dots',
    primary: '#1E293B',
    secondary: '#475569',
    accent: '#38BDF8',
    eye: '#C084FC',
    trim: '#CBD5E1',
  },
  'abyssal mist-wyrm': {
    silhouette: 'winged_wyrm',
    headgear: 'none',
    weapon: 'none',
    back: 'wings_bat',
    offhand: 'none',
    aura: 'void_dots',
    primary: '#0F172A',
    secondary: '#334155',
    accent: '#A855F7',
    eye: '#67E8F9',
    trim: '#94A3B8',
  },
  // Wing 7: Ember-Kiln Belfry (Fire)
  'cinder-core wisp': {
    silhouette: 'cloud_elemental',
    headgear: 'none',
    weapon: 'none',
    back: 'none',
    offhand: 'none',
    aura: 'flames',
    primary: '#7C2D12',
    secondary: '#EA580C',
    accent: '#FDE047',
    eye: '#FFFFFF',
    trim: '#FB923C',
  },
  'magma-carapace beetle': {
    silhouette: 'crab_behemoth',
    headgear: 'none',
    weapon: 'none',
    back: 'none',
    offhand: 'none',
    aura: 'flames',
    primary: '#431407',
    secondary: '#DC2626',
    accent: '#F97316',
    eye: '#FEF08A',
    trim: '#FBBF24',
  },
  'solar-pyre wyvern': {
    silhouette: 'winged_wyrm',
    headgear: 'horns_tall',
    weapon: 'none',
    back: 'wings_flame',
    offhand: 'none',
    aura: 'flames',
    primary: '#9A3412',
    secondary: '#F97316',
    accent: '#FEF08A',
    eye: '#FFFFFF',
    trim: '#FACC15',
  },
  // Wing 8: Gilded Lantern Nave (Light)
  'starlight jelly-choir': {
    silhouette: 'sky_jellyfish',
    headgear: 'none',
    weapon: 'none',
    back: 'ring_halo',
    offhand: 'none',
    aura: 'runes',
    primary: '#854D0E',
    secondary: '#EAB308',
    accent: '#FEF9C3',
    eye: '#38BDF8',
    trim: '#FDE047',
  },
  'prismatic gaze-orb': {
    silhouette: 'eye_construct',
    headgear: 'none',
    weapon: 'none',
    back: 'wings_crystal',
    offhand: 'none',
    aura: 'sparks',
    primary: '#422006',
    secondary: '#CA8A04',
    accent: '#67E8F9',
    eye: '#E879F9',
    trim: '#FEF08A',
  },
  'seraph-lantern sovereign': {
    silhouette: 'mimic_lantern',
    headgear: 'halo_helm',
    weapon: 'none',
    back: 'wings_feather',
    offhand: 'none',
    aura: 'eclipse_ring',
    primary: '#713F12',
    secondary: '#FACC15',
    accent: '#FFFFFF',
    eye: '#38BDF8',
    trim: '#FEF08A',
  },
  // Wing 9: Thunder-Coil Spire (Air)
  'volt-gel blob': {
    silhouette: 'pixel_slime',
    headgear: 'none',
    weapon: 'none',
    back: 'none',
    offhand: 'none',
    aura: 'sparks',
    primary: '#312E81',
    secondary: '#6366F1',
    accent: '#67E8F9',
    eye: '#FEF08A',
    trim: '#A5B4FC',
  },
  'plasma cyclone-djinn': {
    silhouette: 'cloud_elemental',
    headgear: 'none',
    weapon: 'none',
    back: 'wings_storm',
    offhand: 'none',
    aura: 'sparks',
    primary: '#1E1B4B',
    secondary: '#4F46E5',
    accent: '#38BDF8',
    eye: '#FFFFFF',
    trim: '#C7D2FE',
  },
  'raiju storm-wolf': {
    silhouette: 'golem_quadruped',
    headgear: 'horns_curved',
    weapon: 'none',
    back: 'orbit_shards',
    offhand: 'none',
    aura: 'sparks',
    primary: '#172554',
    secondary: '#818CF8',
    accent: '#67E8F9',
    eye: '#FDE047',
    trim: '#E0F2FE',
  },
  // Wing 10: Celestial Crown-Roof (Chaos)
  'astral rift-crawler': {
    silhouette: 'arachnid_stalker',
    headgear: 'none',
    weapon: 'none',
    back: 'orbit_shards',
    offhand: 'none',
    aura: 'void_dots',
    primary: '#4C0519',
    secondary: '#BE123C',
    accent: '#E879F9',
    eye: '#FEF08A',
    trim: '#FDA4AF',
  },
  'nebula drake-hatchling': {
    silhouette: 'winged_wyrm',
    headgear: 'none',
    weapon: 'none',
    back: 'wings_crystal',
    offhand: 'none',
    aura: 'runes',
    primary: '#3B0764',
    secondary: '#EC4899',
    accent: '#67E8F9',
    eye: '#FEF08A',
    trim: '#F9A8D4',
  },
  'ryujin, celestial cloud-dragon': {
    silhouette: 'winged_wyrm',
    headgear: 'crown',
    weapon: 'none',
    back: 'wings_storm',
    offhand: 'none',
    aura: 'eclipse_ring',
    primary: '#881337',
    secondary: '#F43F5E',
    accent: '#FBBF24',
    eye: '#FFFFFF',
    trim: '#67E8F9',
  },
};

const ALL_SILHOUETTES: EnemySilhouette[] = [
  'avian_sovereign',
  'naval_captain',
  'spectral_wraith',
  'pharaoh_colossus',
  'prism_archon',
  'winged_lancer',
  'serpent_drake',
  'armored_brute',
  'cosmic_overlord',
  'grove_titan',
  'frost_knight',
  'raider_assassin',
  'pixel_slime',
  'sky_jellyfish',
  'arachnid_stalker',
  'winged_wyrm',
  'eye_construct',
  'cloud_elemental',
  'mimic_lantern',
  'crab_behemoth',
  'golem_quadruped',
];

const ALL_HEADGEAR: EnemyHeadgear[] = [
  'crown',
  'horns_curved',
  'horns_tall',
  'tricorne',
  'admiral_plume',
  'mitre',
  'winged_helm',
  'hood',
  'halo_helm',
  'scarab_disk',
  'antlers',
  'ice_spikes',
  'iron_crest',
  'mask_split',
  'visor_slit',
  'turban_gem',
  'beak_crest',
];

const ALL_WEAPONS: EnemyWeapon[] = [
  'sword',
  'greatsword',
  'saber',
  'halberd',
  'lance',
  'staff_orb',
  'staff_crescent',
  'scythe',
  'axe',
  'hammer',
  'twin_daggers',
  'bow',
  'dual_blades',
  'trident',
  'flail',
  'anchor',
];

const ALL_BACKS: EnemyBack[] = [
  'cape',
  'tattered_cloak',
  'wings_feather',
  'wings_storm',
  'wings_bat',
  'wings_crystal',
  'wings_flame',
  'orbit_shards',
  'back_banner',
  'ring_halo',
  'fins',
  'roots',
];

const ALL_OFFHANDS: EnemyOffhand[] = [
  'none',
  'kite_shield',
  'round_shield',
  'tower_shield',
  'orb',
  'book',
  'lantern',
  'claw',
  'hook',
  'bell',
  'crystal',
];

const ALL_AURAS: EnemyAura[] = [
  'none',
  'sparks',
  'eclipse_ring',
  'flames',
  'frost',
  'feathers',
  'runes',
  'void_dots',
];

const PALETTE_POOL: Array<[string, string, string, string, string]> = [
  ['#1E293B', '#38BDF8', '#FDE047', '#FFFFFF', '#7DD3FC'],
  ['#3B0764', '#C084FC', '#67E8F9', '#FEF08A', '#E879F9'],
  ['#0F172A', '#10B981', '#FBBF24', '#D1FAE5', '#34D399'],
  ['#450A0A', '#F97316', '#FEF08A', '#FFFFFF', '#FB7185'],
  ['#172554', '#60A5FA', '#E879F9', '#E0F2FE', '#93C5FD'],
  ['#292524', '#D97706', '#67E8F9', '#FDE68A', '#F59E0B'],
  ['#164E63', '#2DD4BF', '#FB923C', '#CCFBF1', '#67E8F9'],
  ['#31103C', '#EC4899', '#A5F3FC', '#FEF08A', '#F472B6'],
  ['#14532D', '#84CC16', '#F59E0B', '#FEF9C3', '#4ADE80'],
  ['#27272A', '#A1A1AA', '#F43F5E', '#38BDF8', '#E4E4E7'],
  ['#4C1D95', '#818CF8', '#34D399', '#FFFFFF', '#C4B5FD'],
  ['#78350F', '#FACC15', '#38BDF8', '#FFFFFF', '#FDE68A'],
  ['#0C4A6E', '#0EA5E9', '#A855F7', '#FDE047', '#BAE6FD'],
  ['#1E1B4B', '#F43F5E', '#67E8F9', '#FEF08A', '#FDA4AF'],
  ['#365314', '#A3E635', '#22D3EE', '#FFFFFF', '#BEF264'],
  ['#3F3F46', '#FB923C', '#C084FC', '#FEF08A', '#FDBA74'],
];

export function getUniqueEnemyDesign(
  unitName: string,
  archetype?: EnemyArchetype,
  element?: SkillElement | 'Chaos',
  tier?: EnemyTier
): UniqueEnemyDesign {
  const norm = unitName.trim().toLowerCase();
  if (HANDCRAFTED_ENEMIES[norm]) {
    return HANDCRAFTED_ENEMIES[norm];
  }

  // Strip difficulty suffixes like ", Awakened", " (Insane)" to reuse handcrafted boss look cleanly
  const baseName = norm.replace(/\s*\([^)]*\)\s*$/g, '').replace(/,\s*(awakened|void-shattered|abyssal|eclipse).*$/g, '').trim();
  if (HANDCRAFTED_ENEMIES[baseName]) {
    const base = HANDCRAFTED_ENEMIES[baseName];
    if (norm.includes('insane') || norm.includes('void-shattered') || norm.includes('abyssal')) {
      return { ...base, accent: '#E879F9', eye: '#FFFFFF', aura: 'eclipse_ring' };
    }
    return base;
  }

  const h = hashString(norm);
  // Keyword-guided silhouette so enemy ALWAYS looks like what its name says!
  let silhouette: EnemySilhouette = ALL_SILHOUETTES[h % ALL_SILHOUETTES.length];
  if (/slime|blob|gel|ooze|jelly-cube|mucus|ichor/.test(norm)) {
    silhouette = 'pixel_slime';
  } else if (/jelly|medusa|squall-jelly|bubble-jelly|man-o-war/.test(norm)) {
    silhouette = 'sky_jellyfish';
  } else if (/spider|arachnid|spinner|widow|crawler|tick|mite|scorp|brood/.test(norm)) {
    silhouette = 'arachnid_stalker';
  } else if (/wyrm|wyvern|dragon|drake|ryujin|leviathan-wyrm/.test(norm)) {
    silhouette = 'winged_wyrm';
  } else if (/beholder|eye-drone|gaze-orb|oculus|eyeball|optic|prism-eye|watch-orb/.test(norm)) {
    silhouette = 'eye_construct';
  } else if (/wisp|vortex|djinn|elemental|cyclone|tempest-spirit|squall-spirit/.test(norm)) {
    silhouette = 'cloud_elemental';
  } else if (/lantern|mimic|bell-fiend|chime-maw|coffer|casket|chest/.test(norm)) {
    silhouette = 'mimic_lantern';
  } else if (/crab|beetle|scarab|shell-crab|lobster|crustacean|carapace/.test(norm)) {
    silhouette = 'crab_behemoth';
  } else if (/hound|wolf|raiju|boar|stag|bear|lion|hyena|jackal|fang-beast/.test(norm)) {
    silhouette = 'golem_quadruped';
  } else if (/harpy|roc|seraph|avian|harrier|hawk|owl|eagle|gryphon|crow|raven/.test(norm)) {
    silhouette = 'avian_sovereign';
  } else if (/corsair|commodore|admiral|captain|mariner|pirate|sail|brigand|smuggler|quay|atoll|harbor/.test(norm)) {
    silhouette = 'naval_captain';
  } else if (/wraith|shade|ghost|cantor|hollow|phantom|specter|choir|bell|banshee|chime/.test(norm)) {
    silhouette = 'spectral_wraith';
  } else if (/golem|colossus|monolith|titan|pharaoh|quarry|sphinx|bastion|stone|ironroot|crag/.test(norm)) {
    silhouette = 'pharaoh_colossus';
  } else if (/archon|regent|mage|spell|arcanist|weaver|oracle|priest|pontiff|hierophant|astrolabe|acolyte|cultist/.test(norm)) {
    silhouette = 'prism_archon';
  } else if (/viper|lasher|beast|stalker|serpent|razorfin|shark|eel|naga/.test(norm)) {
    silhouette = 'serpent_drake';
  } else if (/timber|grove|root|moss|bark|treant|dryad|wood|briar/.test(norm)) {
    silhouette = 'grove_titan';
  } else if (/rime|frost|ice|glacier|snow|winter|valkor|fjord/.test(norm)) {
    silhouette = 'frost_knight';
  } else if (/raider|duelist|assassin|ranger|arbalist|cut|bandit|footpad|rogue|hunter|merc/.test(norm)) {
    silhouette = 'raider_assassin';
  } else if (/brute|orc|warlord|breaker|juggernaut|siege|enforcer|foreman|smith|commander|marshal|warden/.test(norm)) {
    silhouette = h % 2 === 0 ? 'armored_brute' : 'winged_lancer';
  } else if (/chaos|void|eclipse|entropy|nyxor|aetherion|khaos|demon|overlord|sovereign|empress|god/.test(norm)) {
    silhouette = 'cosmic_overlord';
  } else if (archetype === 'corsair') {
    silhouette = 'naval_captain';
  } else if (archetype === 'beast') {
    silhouette = 'golem_quadruped';
  } else if (archetype === 'golem' || archetype === 'cenotaph') {
    silhouette = 'pharaoh_colossus';
  } else if (archetype === 'rime') {
    silhouette = 'frost_knight';
  } else if (archetype === 'overlord' || archetype === 'harbinger') {
    silhouette = 'cosmic_overlord';
  } else if (archetype === 'acolyte' || archetype === 'cantor' || archetype === 'pontiff') {
    silhouette = 'spectral_wraith';
  }

  const pal = PALETTE_POOL[(h >>> 4) % PALETTE_POOL.length];
  const elemAccent =
    element === 'Fire' || element === 'Ash'
      ? '#FB923C'
      : element === 'Water'
      ? '#38BDF8'
      : element === 'Air'
      ? '#67E8F9'
      : element === 'Earth'
      ? '#F59E0B'
      : element === 'Blight'
      ? '#84CC16'
      : element === 'Void' || element === 'Shadow'
      ? '#A855F7'
      : element === 'Light'
      ? '#FDE047'
      : element === 'Chaos'
      ? '#E879F9'
      : pal[2];

  return {
    silhouette,
    headgear: ALL_HEADGEAR[(h >>> 7) % ALL_HEADGEAR.length],
    weapon: ALL_WEAPONS[(h >>> 11) % ALL_WEAPONS.length],
    back: ALL_BACKS[(h >>> 15) % ALL_BACKS.length],
    offhand: ALL_OFFHANDS[(h >>> 19) % ALL_OFFHANDS.length],
    aura:
      tier === 'regular'
        ? 'none'
        : ALL_AURAS[1 + ((h >>> 23) % (ALL_AURAS.length - 1))],
    primary: pal[0],
    secondary: pal[1],
    accent: elemAccent,
    eye: pal[3],
    trim: pal[4],
  };
}

export function getUniqueEnemySignatureKey(design: UniqueEnemyDesign): string {
  return [
    design.silhouette,
    design.headgear,
    design.weapon,
    design.back,
    design.offhand,
    design.aura,
    design.primary,
    design.secondary,
    design.accent,
  ].join('|');
}

export const UniqueEnemySprite: React.FC<{
  design: UniqueEnemyDesign;
  tier?: EnemyTier;
  size?: number;
  isHit?: boolean;
  attackPhase?: 'idle' | 'windup' | 'lunge';
}> = React.memo(({ design, tier = 'regular', size = 64, isHit, attackPhase = 'idle' }) => {
  const {
    silhouette,
    headgear,
    weapon,
    back,
    offhand,
    aura,
    primary,
    secondary,
    accent,
    eye,
    trim,
  } = design;

  const isBossTier = tier === 'boss' || tier === 'continent_boss' || tier === 'overlord';
  const isNonHumanoid = NON_HUMANOID_SILHOUETTES.has(silhouette);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      shapeRendering="crispEdges"
      className={`pixelated select-none overflow-visible transition-transform duration-150 ease-out ${
        isHit
          ? 'translate-x-2.5 brightness-150 scale-95'
          : attackPhase === 'lunge'
          ? '-translate-x-8 -translate-y-1.5 scale-110 brightness-125'
          : attackPhase === 'windup'
          ? 'translate-x-1.5 -translate-y-1 scale-105 brightness-110'
          : 'animate-breathe'
      }`}
    >
      {/* Ground Shadow */}
      <Px x={15} y={56} w={34} h={3} f="rgba(0,0,0,0.42)" />

      {/* ── BACK LAYER (Wings / Capes / Halos / Banners) ── */}
      {back === 'wings_feather' && (
        <g>
          <Px x={4} y={14} w={18} h={16} f={INK} />
          <Px x={42} y={14} w={18} h={16} f={INK} />
          <Px x={6} y={16} w={14} h={6} f={trim} />
          <Px x={8} y={22} w={12} h={5} f={secondary} />
          <Px x={10} y={27} w={9} h={4} f={accent} />
          <Px x={44} y={16} w={14} h={6} f={trim} />
          <Px x={44} y={22} w={12} h={5} f={secondary} />
          <Px x={45} y={27} w={9} h={4} f={accent} />
        </g>
      )}
      {back === 'wings_storm' && (
        <g>
          <Px x={2} y={10} w={20} h={22} f={INK} />
          <Px x={42} y={10} w={20} h={22} f={INK} />
          <Px x={4} y={12} w={16} h={6} f={accent} />
          <Px x={6} y={18} w={14} h={7} f={secondary} />
          <Px x={3} y={25} w={13} h={4} f={trim} />
          <Px x={44} y={12} w={16} h={6} f={accent} />
          <Px x={44} y={18} w={14} h={7} f={secondary} />
          <Px x={48} y={25} w={13} h={4} f={trim} />
        </g>
      )}
      {back === 'wings_bat' && (
        <g>
          <Px x={3} y={12} w={18} h={18} f={INK} />
          <Px x={43} y={12} w={18} h={18} f={INK} />
          <Px x={5} y={14} w={14} h={12} f={primary} />
          <Px x={7} y={16} w={10} h={6} f={secondary} />
          <Px x={4} y={26} w={5} h={6} f={primary} />
          <Px x={45} y={14} w={14} h={12} f={primary} />
          <Px x={47} y={16} w={10} h={6} f={secondary} />
          <Px x={55} y={26} w={5} h={6} f={primary} />
        </g>
      )}
      {back === 'wings_crystal' && (
        <g>
          <Px x={5} y={10} w={12} h={20} f={INK} />
          <Px x={47} y={10} w={12} h={20} f={INK} />
          <Px x={7} y={12} w={8} h={16} f={accent} opacity={0.9} />
          <Px x={9} y={15} w={4} h={10} f="#FFFFFF" opacity={0.8} />
          <Px x={49} y={12} w={8} h={16} f={accent} opacity={0.9} />
          <Px x={51} y={15} w={4} h={10} f="#FFFFFF" opacity={0.8} />
          <Px x={11} y={26} w={6} h={8} f={secondary} />
          <Px x={47} y={26} w={6} h={8} f={secondary} />
        </g>
      )}
      {back === 'wings_flame' && (
        <g>
          <Px x={4} y={10} w={16} h={24} f="#EA580C" />
          <Px x={44} y={10} w={16} h={24} f="#EA580C" />
          <Px x={6} y={13} w={12} h={16} f="#FACC15" />
          <Px x={46} y={13} w={12} h={16} f="#FACC15" />
          <Px x={8} y={18} w={7} h={9} f="#FFFFFF" opacity={0.85} />
          <Px x={49} y={18} w={7} h={9} f="#FFFFFF" opacity={0.85} />
        </g>
      )}
      {back === 'cape' && (
        <g>
          <Px x={16} y={24} w={32} h={26} f={INK} />
          <Px x={18} y={26} w={28} h={22} f={secondary} />
          <Px x={20} y={44} w={24} h={4} f={trim} />
        </g>
      )}
      {back === 'tattered_cloak' && (
        <g>
          <Px x={16} y={20} w={32} h={30} f={INK} />
          <Px x={18} y={22} w={28} h={22} f={primary} />
          <Px x={18} y={44} w={6} h={6} f={secondary} />
          <Px x={29} y={44} w={7} h={7} f={primary} />
          <Px x={40} y={44} w={6} h={5} f={secondary} />
        </g>
      )}
      {back === 'ring_halo' && (
        <g>
          <Px x={14} y={6} w={36} h={3} f={accent} />
          <Px x={11} y={9} w={3} h={24} f={accent} />
          <Px x={50} y={9} w={3} h={24} f={accent} />
          <Px x={14} y={33} w={36} h={3} f={secondary} />
          <Px x={30} y={3} w={4} h={4} f="#FFFFFF" />
        </g>
      )}
      {back === 'orbit_shards' && (
        <g>
          <Px x={8} y={14} w={5} h={9} f={accent} />
          <Px x={9} y={15} w={2} h={4} f="#FFFFFF" />
          <Px x={51} y={14} w={5} h={9} f={accent} />
          <Px x={52} y={15} w={2} h={4} f="#FFFFFF" />
          <Px x={12} y={34} w={4} h={7} f={secondary} />
          <Px x={48} y={34} w={4} h={7} f={secondary} />
        </g>
      )}
      {back === 'back_banner' && (
        <g>
          <Px x={45} y={4} w={3} h={44} f="#94A3B8" />
          <Px x={48} y={6} w={11} h={16} f={INK} />
          <Px x={49} y={7} w={9} h={12} f={secondary} />
          <Px x={51} y={10} w={5} h={5} f={accent} />
        </g>
      )}
      {back === 'fins' && (
        <g>
          <Px x={12} y={14} w={10} h={20} f={INK} />
          <Px x={14} y={16} w={6} h={16} f={accent} />
          <Px x={42} y={18} w={10} h={16} f={INK} />
          <Px x={44} y={20} w={6} h={12} f={secondary} />
        </g>
      )}
      {back === 'roots' && (
        <g>
          <Px x={10} y={26} w={9} h={24} f="#451A03" />
          <Px x={45} y={26} w={9} h={24} f="#451A03" />
          <Px x={12} y={28} w={5} h={10} f="#84CC16" />
          <Px x={47} y={28} w={5} h={10} f="#84CC16" />
        </g>
      )}

      {/* ── MAIN BODY SILHOUETTE ── */}
      {silhouette === 'serpent_drake' ? (
        <g>
          {/* Coiled beast / drake body */}
          <Px x={16} y={34} w={34} h={18} f={INK} />
          <Px x={18} y={36} w={30} h={14} f={primary} />
          <Px x={20} y={42} w={24} h={6} f={secondary} />
          {/* Curved neck & snout */}
          <Px x={22} y={20} w={20} h={18} f={INK} />
          <Px x={24} y={22} w={16} h={14} f={primary} />
          <Px x={16} y={24} w={12} h={10} f={INK} />
          <Px x={18} y={26} w={8} h={6} f={secondary} />
          {/* Dorsal spikes */}
          <Px x={28} y={16} w={4} h={5} f={accent} />
          <Px x={36} y={18} w={4} h={5} f={accent} />
          <Px x={42} y={30} w={6} h={5} f={accent} />
          {/* Fierce Eye */}
          <Px x={22} y={25} w={5} h={4} f={INK} />
          <Px x={23} y={26} w={3} h={2} f={eye} />
          {/* Claws */}
          <Px x={18} y={50} w={7} h={6} f={INK} />
          <Px x={19} y={51} w={5} h={4} f={trim} />
          <Px x={38} y={50} w={7} h={6} f={INK} />
          <Px x={39} y={51} w={5} h={4} f={trim} />
        </g>
      ) : silhouette === 'pharaoh_colossus' ? (
        <g>
          {/* Massive Armored Golem/Colossus */}
          <Px x={14} y={18} w={36} h={28} f={INK} />
          <Px x={16} y={20} w={32} h={24} f={primary} />
          {/* Giant Pauldrons */}
          <Px x={10} y={19} w={11} h={13} f={INK} />
          <Px x={12} y={21} w={7} h={9} f={secondary} />
          <Px x={43} y={19} w={11} h={13} f={INK} />
          <Px x={45} y={21} w={7} h={9} f={secondary} />
          {/* Glowing Elemental Core */}
          <Px x={25} y={26} w={14} h={12} f={INK} />
          <Px x={27} y={28} w={10} h={8} f={accent} />
          <Px x={29} y={30} w={6} h={4} f="#FFFFFF" opacity={0.8} />
          {/* Heavy Legs */}
          <Px x={18} y={44} w={10} h={13} f={INK} />
          <Px x={20} y={46} w={6} h={9} f={secondary} />
          <Px x={36} y={44} w={10} h={13} f={INK} />
          <Px x={38} y={46} w={6} h={9} f={secondary} />
          {/* Head Slab */}
          <Px x={22} y={10} w={20} h={12} f={INK} />
          <Px x={24} y={12} w={16} h={8} f={primary} />
          <Px x={26} y={15} w={4} h={3} f={eye} />
          <Px x={34} y={15} w={4} h={3} f={eye} />
        </g>
      ) : silhouette === 'spectral_wraith' ? (
        <g>
          {/* Floating Spectral Body */}
          <Px x={20} y={20} w={24} h={28} f={INK} />
          <Px x={22} y={22} w={20} h={22} f={primary} />
          <Px x={25} y={26} w={14} h={12} f={secondary} />
          <Px x={29} y={28} w={6} h={8} f={accent} opacity={0.85} />
          {/* Wispy Lower Tail */}
          <Px x={22} y={44} w={5} h={8} f={primary} />
          <Px x={29} y={46} w={6} h={9} f={secondary} />
          <Px x={37} y={44} w={5} h={7} f={primary} />
          {/* Hollow Hooded Face */}
          <Px x={22} y={10} w={20} h={15} f={INK} />
          <Px x={24} y={12} w={16} h={11} f={primary} />
          <Px x={26} y={15} w={12} h={7} f="#05070B" />
          <Px x={27} y={17} w={3} h={3} f={eye} />
          <Px x={34} y={17} w={3} h={3} f={eye} />
        </g>
      ) : silhouette === 'avian_sovereign' ? (
        <g>
          {/* Agile Winged Sovereign */}
          <Px x={22} y={22} w={20} h={22} f={INK} />
          <Px x={24} y={24} w={16} h={18} f={primary} />
          <Px x={26} y={26} w={12} h={8} f={secondary} />
          <Px x={29} y={32} w={6} h={8} f={trim} />
          {/* Talons */}
          <Px x={22} y={44} w={6} h={11} f={INK} />
          <Px x={23} y={45} w={4} h={8} f={accent} />
          <Px x={36} y={44} w={6} h={11} f={INK} />
          <Px x={37} y={45} w={4} h={8} f={accent} />
          {/* Sharp Head & Beak/Crest */}
          <Px x={23} y={10} w={18} h={14} f={INK} />
          <Px x={25} y={12} w={14} h={10} f={secondary} />
          <Px x={26} y={16} w={4} h={3} f={eye} />
          <Px x={34} y={16} w={4} h={3} f={eye} />
          <Px x={30} y={19} w={4} h={3} f={accent} />
        </g>
      ) : silhouette === 'grove_titan' ? (
        <g>
          {/* Bulky Bark/Moss Guardian */}
          <Px x={18} y={20} w={28} h={26} f={INK} />
          <Px x={20} y={22} w={24} h={22} f="#57341B" />
          <Px x={22} y={23} w={20} h={8} f={secondary} />
          <Px x={28} y={31} w={8} h={8} f={accent} />
          <Px x={21} y={46} w={8} h={11} f={INK} />
          <Px x={23} y={47} w={4} h={8} f="#57341B" />
          <Px x={35} y={46} w={8} h={11} f={INK} />
          <Px x={37} y={47} w={4} h={8} f="#57341B" />
          <Px x={23} y={11} w={18} h={12} f={INK} />
          <Px x={25} y={13} w={14} h={8} f="#6D4122" />
          <Px x={27} y={16} w={3} h={3} f={eye} />
          <Px x={34} y={16} w={3} h={3} f={eye} />
        </g>
      ) : silhouette === 'cosmic_overlord' ? (
        <g>
          {/* Regal Floating Cosmic Overlord */}
          <Px x={19} y={20} w={26} h={26} f={INK} />
          <Px x={21} y={22} w={22} h={22} f={primary} />
          <Px x={25} y={24} w={14} h={14} f={secondary} />
          <Px x={28} y={26} w={8} h={10} f={accent} />
          <Px x={30} y={28} w={4} h={6} f="#FFFFFF" opacity={0.85} />
          {/* Tapered Void Hem */}
          <Px x={21} y={46} w={22} h={6} f={secondary} />
          <Px x={26} y={52} w={12} h={4} f={accent} />
          {/* Armored Sovereign Pauldrons */}
          <Px x={13} y={21} w={8} h={10} f={INK} />
          <Px x={15} y={23} w={4} h={6} f={trim} />
          <Px x={43} y={21} w={8} h={10} f={INK} />
          <Px x={45} y={23} w={4} h={6} f={trim} />
          {/* Head */}
          <Px x={22} y={10} w={20} h={13} f={INK} />
          <Px x={24} y={12} w={16} h={9} f={primary} />
          <Px x={26} y={15} w={4} h={3} f={eye} />
          <Px x={34} y={15} w={4} h={3} f={eye} />
        </g>
      ) : silhouette === 'pixel_slime' ? (
        <g>
          {/* Classic Jiggly Pixel Slime */}
          <Px x={18} y={24} w={28} h={6} f={INK} />
          <Px x={12} y={30} w={40} h={16} f={INK} />
          <Px x={10} y={42} w={44} h={12} f={INK} />
          <Px x={14} y={52} w={36} h={4} f={INK} />
          <Px x={20} y={26} w={24} h={6} f={primary} />
          <Px x={14} y={32} w={36} h={18} f={primary} />
          <Px x={12} y={44} w={40} h={8} f={secondary} />
          {/* Inner glossy core + bubbles */}
          <Px x={18} y={32} w={10} h={8} f={secondary} />
          <Px x={18} y={29} w={6} h={4} f={accent} opacity={0.9} />
          <Px x={20} y={30} w={3} h={2} f="#FFFFFF" opacity={0.9} />
          <Px x={40} y={38} w={4} h={4} f={accent} opacity={0.7} />
          <Px x={24} y={44} w={16} h={5} f={accent} opacity={0.45} />
          {/* Cute-menacing pixel eyes */}
          <Px x={22} y={37} w={5} h={6} f={eye} />
          <Px x={37} y={37} w={5} h={6} f={eye} />
          <Px x={23} y={38} w={2} h={2} f="#FFFFFF" />
          <Px x={38} y={38} w={2} h={2} f="#FFFFFF" />
          {(isBossTier || headgear === 'crown') && (
            <g>
              <Px x={24} y={17} w={16} h={7} f={INK} />
              <Px x={25} y={18} w={3} h={5} f="#FACC15" />
              <Px x={30} y={15} w={4} h={8} f="#FACC15" />
              <Px x={36} y={18} w={3} h={5} f="#FACC15" />
              <Px x={25} y={22} w={14} h={2} f={accent} />
            </g>
          )}
        </g>
      ) : silhouette === 'sky_jellyfish' ? (
        <g>
          {/* Floating Translucent Sky-Jellyfish */}
          <Px x={20} y={12} w={24} h={6} f={INK} />
          <Px x={14} y={18} w={36} h={16} f={INK} />
          <Px x={22} y={14} w={20} h={6} f={primary} />
          <Px x={16} y={20} w={32} h={12} f={primary} />
          <Px x={18} y={22} w={28} h={8} f={secondary} />
          {/* Glowing dome highlight & bell rim */}
          <Px x={22} y={16} w={10} h={5} f={accent} opacity={0.9} />
          <Px x={24} y={17} w={4} h={2} f="#FFFFFF" />
          <Px x={14} y={31} w={36} h={4} f={trim} />
          {/* Glowing eyes on bell */}
          <Px x={23} y={24} w={4} h={4} f={INK} />
          <Px x={37} y={24} w={4} h={4} f={INK} />
          <Px x={24} y={25} w={2} h={2} f={eye} />
          <Px x={38} y={25} w={2} h={2} f={eye} />
          {/* Flowing tentacles */}
          <Px x={18} y={35} w={3} h={14} f={secondary} />
          <Px x={16} y={46} w={3} h={7} f={accent} />
          <Px x={25} y={35} w={3} h={19} f={accent} />
          <Px x={31} y={35} w={3} h={14} f={secondary} />
          <Px x={33} y={45} w={3} h={9} f={trim} />
          <Px x={38} y={35} w={3} h={18} f={accent} />
          <Px x={44} y={35} w={3} h={12} f={secondary} />
          <Px x={46} y={44} w={3} h={7} f={accent} />
        </g>
      ) : silhouette === 'arachnid_stalker' ? (
        <g>
          {/* Multi-legged Armored Pixel Spider / Arachnid */}
          {/* 4 pairs of jointed legs */}
          <Px x={6} y={22} w={12} h={4} f={INK} />
          <Px x={4} y={26} w={5} h={14} f={INK} />
          <Px x={7} y={23} w={10} h={2} f={secondary} />
          <Px x={5} y={26} w={3} h={12} f={trim} />
          <Px x={46} y={22} w={12} h={4} f={INK} />
          <Px x={55} y={26} w={5} h={14} f={INK} />
          <Px x={47} y={23} w={10} h={2} f={secondary} />
          <Px x={56} y={26} w={3} h={12} f={trim} />
          <Px x={8} y={36} w={12} h={4} f={INK} />
          <Px x={6} y={40} w={5} h={14} f={INK} />
          <Px x={9} y={37} w={10} h={2} f={primary} />
          <Px x={7} y={40} w={3} h={12} f={secondary} />
          <Px x={44} y={36} w={12} h={4} f={INK} />
          <Px x={53} y={40} w={5} h={14} f={INK} />
          <Px x={45} y={37} w={10} h={2} f={primary} />
          <Px x={54} y={40} w={3} h={12} f={secondary} />
          {/* Rear Abdomen */}
          <Px x={20} y={14} w={24} h={18} f={INK} />
          <Px x={22} y={16} w={20} h={14} f={primary} />
          <Px x={27} y={18} w={10} h={8} f={accent} />
          <Px x={29} y={20} w={6} h={4} f={secondary} />
          {/* Front Thorax & Cluster of Glowing Eyes */}
          <Px x={18} y={28} w={28} h={16} f={INK} />
          <Px x={20} y={30} w={24} h={12} f={secondary} />
          <Px x={22} y={33} w={4} h={4} f={eye} />
          <Px x={27} y={32} w={4} h={5} f={eye} />
          <Px x={33} y={32} w={4} h={5} f={eye} />
          <Px x={38} y={33} w={4} h={4} f={eye} />
          {/* Chelicerae Fangs */}
          <Px x={24} y={44} w={4} h={8} f={INK} />
          <Px x={25} y={45} w={2} h={6} f="#FFFFFF" />
          <Px x={36} y={44} w={4} h={8} f={INK} />
          <Px x={37} y={45} w={2} h={6} f="#FFFFFF" />
          {(isBossTier || headgear === 'crown') && (
            <g>
              <Px x={26} y={8} w={12} h={6} f="#FACC15" />
              <Px x={30} y={5} w={4} h={4} f={accent} />
            </g>
          )}
        </g>
      ) : silhouette === 'winged_wyrm' ? (
        <g>
          {/* Fierce Winged Dragon / Wyvern */}
          {/* Tail sweeping right */}
          <Px x={42} y={40} w={14} h={6} f={INK} />
          <Px x={44} y={41} w={10} h={4} f={primary} />
          <Px x={52} y={36} w={6} h={6} f={accent} />
          {/* Wide torso */}
          <Px x={18} y={28} w={28} h={18} f={INK} />
          <Px x={20} y={30} w={24} h={14} f={primary} />
          <Px x={22} y={36} w={18} h={6} f={trim} />
          {/* Sweeping neck & horned dragon head */}
          <Px x={14} y={12} w={22} h={18} f={INK} />
          <Px x={16} y={14} w={18} h={14} f={primary} />
          <Px x={8} y={18} w={12} h={10} f={INK} />
          <Px x={10} y={20} w={10} h={6} f={secondary} />
          {/* Glowing maw & fangs */}
          <Px x={10} y={25} w={7} h={2} f={accent} />
          <Px x={12} y={23} w={2} h={2} f="#FFFFFF" />
          {/* Horns & Spine crest */}
          <Px x={24} y={6} w={5} h={8} f={accent} />
          <Px x={31} y={9} w={4} h={6} f={trim} />
          <Px x={36} y={22} w={5} h={6} f={accent} />
          {/* Glowing Dragon Eye */}
          <Px x={19} y={17} w={5} h={4} f={INK} />
          <Px x={20} y={18} w={3} h={2} f={eye} />
          {/* Heavy clawed legs */}
          <Px x={19} y={46} w={8} h={9} f={INK} />
          <Px x={20} y={47} w={6} h={7} f={secondary} />
          <Px x={35} y={46} w={8} h={9} f={INK} />
          <Px x={36} y={47} w={6} h={7} f={secondary} />
          {(isBossTier || headgear === 'crown') && (
            <Px x={16} y={7} w={8} h={5} f="#FACC15" />
          )}
        </g>
      ) : silhouette === 'eye_construct' ? (
        <g>
          {/* Floating Geometric Beholder / Eye Construct */}
          {/* Outer mechanical/arcane diamond ring */}
          <Px x={26} y={6} w={12} h={5} f={secondary} />
          <Px x={26} y={49} w={12} h={5} f={secondary} />
          <Px x={6} y={24} w={5} h={12} f={secondary} />
          <Px x={53} y={24} w={5} h={12} f={secondary} />
          {/* Orbiting mini eye-stalks */}
          <Px x={10} y={12} w={6} h={6} f={INK} />
          <Px x={12} y={14} w={2} h={2} f={eye} />
          <Px x={48} y={12} w={6} h={6} f={INK} />
          <Px x={50} y={14} w={2} h={2} f={eye} />
          <Px x={12} y={44} w={6} h={6} f={INK} />
          <Px x={14} y={46} w={2} h={2} f={accent} />
          <Px x={46} y={44} w={6} h={6} f={INK} />
          <Px x={48} y={46} w={2} h={2} f={accent} />
          {/* Spherical core shell */}
          <Px x={18} y={14} w={28} h={32} f={INK} />
          <Px x={14} y={18} w={36} h={24} f={INK} />
          <Px x={18} y={18} w={28} h={24} f={primary} />
          <Px x={20} y={16} w={24} h={28} f={primary} />
          <Px x={22} y={20} w={20} h={20} f={secondary} />
          {/* Giant Sclera, Iris & Pupil */}
          <Px x={21} y={22} w={22} h={16} f="#F8FAFC" />
          <Px x={25} y={23} w={14} h={14} f={eye} />
          <Px x={29} y={26} w={6} h={8} f={INK} />
          <Px x={26} y={24} w={3} h={3} f="#FFFFFF" />
          <Px x={22} y={38} w={20} h={3} f={accent} />
        </g>
      ) : silhouette === 'cloud_elemental' ? (
        <g>
          {/* Legless Swirling Cyclone / Cloud / Fire Elemental */}
          {/* Swirling funnel base */}
          <Px x={28} y={48} w={8} h={6} f={accent} />
          <Px x={22} y={41} w={20} h={8} f={INK} />
          <Px x={24} y={42} w={16} h={6} f={secondary} />
          <Px x={16} y={32} w={32} h={11} f={INK} />
          <Px x={18} y={33} w={28} h={9} f={primary} />
          {/* Floating elemental boulder-shoulders */}
          <Px x={8} y={20} w={11} h={12} f={INK} />
          <Px x={10} y={22} w={7} h={8} f={secondary} />
          <Px x={45} y={20} w={11} h={12} f={INK} />
          <Px x={47} y={22} w={7} h={8} f={secondary} />
          {/* Upper billow & glowing storm core */}
          <Px x={16} y={12} w={32} h={22} f={INK} />
          <Px x={18} y={14} w={28} h={18} f={primary} />
          <Px x={22} y={10} w={20} h={6} f={trim} />
          <Px x={25} y={26} w={14} h={8} f={accent} />
          <Px x={28} y={28} w={8} h={4} f="#FFFFFF" opacity={0.85} />
          {/* Fierce glowing elemental eyes */}
          <Px x={22} y={18} w={6} h={5} f={INK} />
          <Px x={36} y={18} w={6} h={5} f={INK} />
          <Px x={23} y={19} w={4} h={3} f={eye} />
          <Px x={37} y={19} w={4} h={3} f={eye} />
        </g>
      ) : silhouette === 'mimic_lantern' ? (
        <g>
          {/* Cursed Floating Lantern / Bell Mimic */}
          {/* Top iron hanging ring */}
          <Px x={29} y={5} w={6} h={7} f={trim} />
          <Px x={24} y={10} w={16} h={5} f={INK} />
          <Px x={26} y={11} w={12} h={3} f={trim} />
          {/* Pagoda / Bell Eave Cap */}
          <Px x={14} y={14} w={36} h={7} f={INK} />
          <Px x={16} y={15} w={32} h={5} f={primary} />
          <Px x={18} y={16} w={28} h={2} f={accent} />
          {/* Glowing body housing */}
          <Px x={18} y={21} w={28} h={25} f={INK} />
          <Px x={20} y={22} w={24} h={22} f={secondary} />
          <Px x={23} y={24} w={18} h={16} f={accent} opacity={0.9} />
          {/* Wicked eyes & toothed mimic grin */}
          <Px x={23} y={26} w={5} h={5} f={INK} />
          <Px x={36} y={26} w={5} h={5} f={INK} />
          <Px x={24} y={27} w={3} h={3} f={eye} />
          <Px x={37} y={27} w={3} h={3} f={eye} />
          <Px x={22} y={35} w={20} h={6} f={INK} />
          <Px x={24} y={35} w={3} h={3} f="#FFFFFF" />
          <Px x={30} y={35} w={4} h={3} f="#FFFFFF" />
          <Px x={37} y={35} w={3} h={3} f="#FFFFFF" />
          <Px x={27} y={38} w={3} h={3} f="#FFFFFF" />
          <Px x={34} y={38} w={3} h={3} f="#FFFFFF" />
          {/* Lower tassel / clapper */}
          <Px x={28} y={46} w={8} h={8} f={primary} />
          <Px x={30} y={48} w={4} h={6} f={trim} />
        </g>
      ) : silhouette === 'crab_behemoth' ? (
        <g>
          {/* Wide Armored Crab / Beetle Carapace */}
          {/* Giant left & right pincers */}
          <Px x={4} y={14} w={14} h={18} f={INK} />
          <Px x={6} y={16} w={10} h={14} f={secondary} />
          <Px x={8} y={16} w={4} h={7} f={INK} />
          <Px x={46} y={14} w={14} h={18} f={INK} />
          <Px x={48} y={16} w={10} h={14} f={secondary} />
          <Px x={52} y={16} w={4} h={7} f={INK} />
          {/* Scuttling side legs */}
          <Px x={8} y={38} w={10} h={5} f={INK} />
          <Px x={6} y={43} w={5} h={9} f={primary} />
          <Px x={46} y={38} w={10} h={5} f={INK} />
          <Px x={53} y={43} w={5} h={9} f={primary} />
          <Px x={15} y={46} w={6} h={9} f={secondary} />
          <Px x={43} y={46} w={6} h={9} f={secondary} />
          {/* Wide domed shell carapace */}
          <Px x={14} y={20} w={36} h={26} f={INK} />
          <Px x={16} y={22} w={32} h={22} f={primary} />
          <Px x={20} y={24} w={24} h={12} f={secondary} />
          <Px x={26} y={25} w={12} h={8} f={accent} />
          <Px x={28} y={27} w={8} h={4} f={trim} />
          {/* Stalked glowing eyes */}
          <Px x={22} y={16} w={5} h={6} f={INK} />
          <Px x={23} y={17} w={3} h={3} f={eye} />
          <Px x={37} y={16} w={5} h={6} f={INK} />
          <Px x={38} y={17} w={3} h={3} f={eye} />
          {(isBossTier || headgear === 'crown') && (
            <Px x={27} y={11} w={10} h={7} f="#FACC15" />
          )}
        </g>
      ) : silhouette === 'golem_quadruped' ? (
        <g>
          {/* Fierce Four-Legged Wolf / Hound / Raiju Beast */}
          {/* Fluffy / jagged tail */}
          <Px x={46} y={20} w={10} h={12} f={INK} />
          <Px x={48} y={22} w={6} h={8} f={accent} />
          {/* Beastly body & glowing mane */}
          <Px x={18} y={26} w={30} h={16} f={INK} />
          <Px x={20} y={28} w={26} h={12} f={primary} />
          <Px x={16} y={22} w={16} h={14} f={secondary} />
          <Px x={24} y={24} w={14} h={5} f={accent} />
          {/* Snarling wolf head */}
          <Px x={10} y={14} w={20} h={16} f={INK} />
          <Px x={12} y={16} w={16} h={12} f={primary} />
          {/* Pointed ears / lightning crests */}
          <Px x={14} y={8} w={5} h={8} f={accent} />
          <Px x={24} y={8} w={5} h={8} f={trim} />
          {/* Snout & glowing fang */}
          <Px x={6} y={22} w={10} h={7} f={INK} />
          <Px x={8} y={23} w={7} h={5} f={secondary} />
          <Px x={8} y={27} w={2} h={2} f="#FFFFFF" />
          {/* Fierce eye */}
          <Px x={15} y={19} w={5} h={4} f={INK} />
          <Px x={16} y={20} w={3} h={2} f={eye} />
          {/* 4 sturdy legs */}
          <Px x={18} y={42} w={7} h={13} f={INK} />
          <Px x={19} y={43} w={5} h={11} f={secondary} />
          <Px x={28} y={42} w={6} h={12} f={primary} />
          <Px x={38} y={42} w={7} h={13} f={INK} />
          <Px x={39} y={43} w={5} h={11} f={secondary} />
        </g>
      ) : (
        <g>
          {/* Humanoid Knight / Captain / Archon / Brute / Assassin / Frost */}
          {/* Legs */}
          <Px x={22} y={44} w={8} h={12} f={INK} />
          <Px x={24} y={45} w={4} h={9} f={primary} />
          <Px x={34} y={44} w={8} h={12} f={INK} />
          <Px x={36} y={45} w={4} h={9} f={primary} />
          {/* Torso */}
          <Px
            x={silhouette === 'armored_brute' ? 16 : 20}
            y={22}
            w={silhouette === 'armored_brute' ? 32 : 24}
            h={24}
            f={INK}
          />
          <Px
            x={silhouette === 'armored_brute' ? 18 : 22}
            y={24}
            w={silhouette === 'armored_brute' ? 28 : 20}
            h={20}
            f={primary}
          />
          {/* Trim / Sash / Chestplate */}
          {silhouette === 'naval_captain' ? (
            <>
              <Px x={24} y={25} w={16} h={14} f={secondary} />
              <Px x={29} y={25} w={6} h={18} f={trim} />
              <Px x={22} y={39} w={20} h={3} f="#FBBF24" />
            </>
          ) : silhouette === 'prism_archon' ? (
            <>
              <Px x={25} y={24} w={14} h={20} f={secondary} />
              <Px x={29} y={27} w={6} h={8} f={accent} />
              <Px x={22} y={42} w={20} h={3} f={trim} />
            </>
          ) : (
            <>
              <Px x={25} y={25} w={14} h={10} f={secondary} />
              <Px x={29} y={27} w={6} h={6} f={accent} />
              <Px x={22} y={38} w={20} h={3} f={trim} />
            </>
          )}
          {/* Pauldrons */}
          <Px x={15} y={22} w={7} h={9} f={INK} />
          <Px x={17} y={24} w={4} h={5} f={silhouette === 'frost_knight' ? accent : secondary} />
          <Px x={42} y={22} w={7} h={9} f={INK} />
          <Px x={43} y={24} w={4} h={5} f={silhouette === 'frost_knight' ? accent : secondary} />
          {/* Head */}
          <Px x={23} y={10} w={18} h={13} f={INK} />
          <Px x={25} y={12} w={14} h={9} f={silhouette === 'raider_assassin' ? '#1F2937' : primary} />
          <Px x={27} y={15} w={3} h={3} f={eye} />
          <Px x={34} y={15} w={3} h={3} f={eye} />
        </g>
      )}

      {!isNonHumanoid && (
        <>
      {/* ── HEADGEAR LAYER (Humanoids only) ── */}
      {headgear === 'crown' && (
        <g>
          <Px x={22} y={6} w={20} h={5} f={INK} />
          <Px x={23} y={7} w={3} h={3} f="#FACC15" />
          <Px x={30} y={5} w={4} h={5} f="#FACC15" />
          <Px x={38} y={7} w={3} h={3} f="#FACC15" />
          <Px x={23} y={9} w={18} h={2} f={accent} />
        </g>
      )}
      {headgear === 'tricorne' && (
        <g>
          <Px x={18} y={7} w={28} h={6} f={INK} />
          <Px x={20} y={8} w={24} h={4} f="#1E293B" />
          <Px x={26} y={4} w={12} h={5} f="#0F172A" />
          <Px x={30} y={7} w={4} h={3} f="#FBBF24" />
        </g>
      )}
      {headgear === 'admiral_plume' && (
        <g>
          <Px x={19} y={7} w={26} h={5} f={INK} />
          <Px x={21} y={8} w={22} h={3} f={primary} />
          <Px x={27} y={3} w={10} h={5} f={accent} />
          <Px x={35} y={1} w={6} h={5} f="#FFFFFF" />
        </g>
      )}
      {headgear === 'horns_curved' && (
        <g>
          <Px x={16} y={6} w={7} h={6} f={INK} />
          <Px x={18} y={7} w={4} h={4} f={trim} />
          <Px x={41} y={6} w={7} h={6} f={INK} />
          <Px x={42} y={7} w={4} h={4} f={trim} />
        </g>
      )}
      {headgear === 'horns_tall' && (
        <g>
          <Px x={18} y={2} w={5} h={10} f={INK} />
          <Px x={19} y={3} w={3} h={8} f={accent} />
          <Px x={41} y={2} w={5} h={10} f={INK} />
          <Px x={42} y={3} w={3} h={8} f={accent} />
        </g>
      )}
      {headgear === 'mitre' && (
        <g>
          <Px x={25} y={2} w={14} h={10} f={INK} />
          <Px x={27} y={4} w={10} h={7} f={secondary} />
          <Px x={31} y={3} w={2} h={8} f="#FACC15" />
          <Px x={28} y={6} w={8} h={2} f="#FACC15" />
        </g>
      )}
      {headgear === 'winged_helm' && (
        <g>
          <Px x={16} y={7} w={7} h={7} f={trim} />
          <Px x={41} y={7} w={7} h={7} f={trim} />
          <Px x={29} y={5} w={6} h={6} f={accent} />
        </g>
      )}
      {headgear === 'halo_helm' && (
        <g>
          <Px x={20} y={4} w={24} h={3} f={accent} />
          <Px x={30} y={2} w={4} h={5} f="#FFFFFF" />
        </g>
      )}
      {headgear === 'scarab_disk' && (
        <g>
          <Px x={25} y={2} w={14} h={10} f="#F59E0B" />
          <Px x={27} y={4} w={10} h={6} f="#FEF08A" />
          <Px x={29} y={5} w={6} h={4} f="#EF4444" />
        </g>
      )}
      {headgear === 'ice_spikes' && (
        <g>
          <Px x={22} y={4} w={4} h={7} f="#7DD3FC" />
          <Px x={30} y={1} w={4} h={10} f="#E0F2FE" />
          <Px x={38} y={4} w={4} h={7} f="#7DD3FC" />
        </g>
      )}
      {headgear === 'iron_crest' && (
        <g>
          <Px x={29} y={3} w={6} h={8} f={INK} />
          <Px x={30} y={4} w={4} h={6} f={accent} />
        </g>
      )}
      {headgear === 'antlers' && (
        <g>
          <Px x={15} y={3} w={8} h={3} f="#78350F" />
          <Px x={17} y={6} w={3} h={6} f="#78350F" />
          <Px x={41} y={3} w={8} h={3} f="#78350F" />
          <Px x={44} y={6} w={3} h={6} f="#78350F" />
        </g>
      )}
      {headgear === 'mask_split' && (
        <g>
          <Px x={25} y={12} w={7} h={9} f="#F8FAFC" />
          <Px x={27} y={15} w={3} h={3} f={INK} />
        </g>
      )}
      {headgear === 'visor_slit' && (
        <g>
          <Px x={24} y={14} w={16} h={4} f={INK} />
          <Px x={26} y={15} w={12} h={2} f={eye} />
        </g>
      )}
      {headgear === 'hood' && (
        <g>
          <Px x={21} y={8} w={22} h={6} f={secondary} />
          <Px x={25} y={5} w={14} h={4} f={primary} />
        </g>
      )}
      {headgear === 'beak_crest' && (
        <g>
          <Px x={28} y={5} w={8} h={5} f="#F59E0B" />
          <Px x={29} y={18} w={6} h={4} f="#FBBF24" />
        </g>
      )}
      {headgear === 'turban_gem' && (
        <g>
          <Px x={21} y={7} w={22} h={6} f={secondary} />
          <Px x={30} y={8} w={4} h={4} f={accent} />
        </g>
      )}

      {/* ── WEAPON LAYER (Left Hand, Humanoids only) ── */}
      {(weapon === 'sword' || weapon === 'greatsword' || weapon === 'saber') && (
        <g>
          <Px x={7} y={10} w={5} h={28} f={INK} />
          <Px x={8} y={11} w={3} h={24} f={weapon === 'greatsword' ? accent : trim} />
          <Px x={5} y={34} w={9} h={3} f="#FBBF24" />
          {weapon === 'saber' && <Px x={5} y={12} w={3} h={10} f={accent} />}
        </g>
      )}
      {(weapon === 'halberd' || weapon === 'lance' || weapon === 'trident') && (
        <g>
          <Px x={9} y={5} w={3} h={44} f="#78350F" />
          {weapon === 'trident' ? (
            <>
              <Px x={5} y={4} w={3} h={10} f={accent} />
              <Px x={9} y={2} w={3} h={12} f="#FFFFFF" />
              <Px x={13} y={4} w={3} h={10} f={accent} />
              <Px x={5} y={12} w={11} h={2} f={trim} />
            </>
          ) : (
            <>
              <Px x={5} y={6} w={10} h={11} f={INK} />
              <Px x={6} y={7} w={8} h={9} f={accent} />
            </>
          )}
        </g>
      )}
      {(weapon === 'staff_orb' || weapon === 'staff_crescent') && (
        <g>
          <Px x={9} y={12} w={3} h={38} f="#57341B" />
          <Px x={6} y={6} w={9} h={9} f={INK} />
          <Px x={7} y={7} w={7} h={7} f={accent} />
          <Px x={9} y={9} w={3} h={3} f="#FFFFFF" />
        </g>
      )}
      {weapon === 'scythe' && (
        <g>
          <Px x={10} y={8} w={3} h={42} f="#334155" />
          <Px x={2} y={7} w={12} h={4} f={INK} />
          <Px x={3} y={8} w={10} h={2} f={accent} />
          <Px x={2} y={11} w={4} h={7} f={trim} />
        </g>
      )}
      {(weapon === 'hammer' || weapon === 'axe' || weapon === 'flail' || weapon === 'anchor') && (
        <g>
          <Px x={9} y={12} w={3} h={34} f="#57341B" />
          <Px x={3} y={9} w={15} h={10} f={INK} />
          <Px x={5} y={11} w={11} h={6} f={weapon === 'anchor' ? '#94A3B8' : accent} />
          {weapon === 'anchor' && <Px x={3} y={16} w={15} h={3} f={trim} />}
        </g>
      )}
      {(weapon === 'twin_daggers' || weapon === 'dual_blades') && (
        <g>
          <Px x={6} y={24} w={4} h={18} f={accent} />
          <Px x={54} y={24} w={4} h={18} f={accent} />
          <Px x={7} y={25} w={2} h={10} f="#FFFFFF" />
          <Px x={55} y={25} w={2} h={10} f="#FFFFFF" />
        </g>
      )}
      {weapon === 'bow' && (
        <g>
          <Px x={7} y={14} w={3} h={30} f="#78350F" />
          <Px x={10} y={16} w={2} h={26} f="#E2E8F0" />
          <Px x={4} y={27} w={10} h={2} f={accent} />
        </g>
      )}

      {/* ── OFFHAND LAYER (Right Hand, Humanoids only) ── */}
      {(offhand === 'kite_shield' || offhand === 'round_shield' || offhand === 'tower_shield') && (
        <g>
          <Px
            x={47}
            y={26}
            w={offhand === 'tower_shield' ? 13 : 11}
            h={offhand === 'tower_shield' ? 20 : 14}
            f={INK}
          />
          <Px
            x={49}
            y={28}
            w={offhand === 'tower_shield' ? 9 : 7}
            h={offhand === 'tower_shield' ? 16 : 10}
            f={secondary}
          />
          <Px x={51} y={31} w={3} h={6} f={accent} />
        </g>
      )}
      {(offhand === 'orb' || offhand === 'crystal' || offhand === 'lantern') && (
        <g>
          <Px x={49} y={28} w={9} h={9} f={INK} />
          <Px x={50} y={29} w={7} h={7} f={accent} />
          <Px x={52} y={31} w={2} h={2} f="#FFFFFF" />
        </g>
      )}
      {offhand === 'book' && (
        <g>
          <Px x={48} y={30} w={11} h={10} f={INK} />
          <Px x={49} y={31} w={4} h={8} f="#FEF3C7" />
          <Px x={54} y={31} w={4} h={8} f="#FEF3C7" />
        </g>
      )}
      {offhand === 'bell' && (
        <g>
          <Px x={49} y={30} w={9} h={10} f="#F59E0B" />
          <Px x={52} y={40} w={3} h={3} f="#FEF08A" />
        </g>
      )}
      {offhand === 'hook' && (
        <g>
          <Px x={50} y={30} w={6} h={3} f="#CBD5E1" />
          <Px x={54} y={33} w={3} h={7} f="#CBD5E1" />
          <Px x={49} y={38} w={6} h={3} f="#CBD5E1" />
        </g>
      )}

        </>
      )}

      {/* ── AURA PARTICLES ── */}
      {aura !== 'none' && isBossTier && (
        <g opacity={0.9}>
          <Px x={10} y={8} w={2} h={2} f={accent} />
          <Px x={52} y={8} w={2} h={2} f={accent} />
          <Px x={6} y={42} w={2} h={2} f={trim} />
          <Px x={56} y={42} w={2} h={2} f={trim} />
        </g>
      )}
      {aura === 'eclipse_ring' && (
        <g opacity={0.85}>
          <Px x={16} y={4} w={32} h={2} f={accent} />
          <Px x={28} y={2} w={8} h={2} f="#FFFFFF" />
        </g>
      )}
    </svg>
  );
});
