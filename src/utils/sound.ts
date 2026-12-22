export type SoundtrackRegion =
  | 'prologue'
  | 'water'
  | 'earth'
  | 'air'
  | 'free_city'
  | 'fire'
  | 'light_center'
  | 'chaos';

export type SoundtrackAct = SoundtrackRegion;
export type SoundtrackMode = 'ambient' | 'battle' | 'boss';

export type TrackCategory = 'exploration' | 'battle' | 'boss' | 'sanctum';

export interface OrchestralTrackMeta {
  id: string;
  title: string;
  subtitle: string;
  category: TrackCategory;
  regionLabel: string;
  keyLabel: string;
  bpm: number;
  mood: string;
  durationSec: number;
}

// Equal-temperament frequencies (Hz) spanning C2–C6
const N = {
  _: 0,
  C2: 65.41,
  Cs2: 69.3,
  D2: 73.42,
  Ds2: 77.78,
  E2: 82.41,
  F2: 87.31,
  Fs2: 92.5,
  G2: 98.0,
  Gs2: 103.83,
  A2: 110.0,
  Bb2: 116.54,
  B2: 123.47,
  C3: 130.81,
  Cs3: 138.59,
  D3: 146.83,
  Ds3: 155.56,
  E3: 164.81,
  F3: 174.61,
  Fs3: 185.0,
  G3: 196.0,
  Gs3: 207.65,
  A3: 220.0,
  Bb3: 233.08,
  B3: 246.94,
  C4: 261.63,
  Cs4: 277.18,
  D4: 293.66,
  Ds4: 311.13,
  E4: 329.63,
  F4: 349.23,
  Fs4: 369.99,
  G4: 392.0,
  Gs4: 415.3,
  A4: 440.0,
  Bb4: 466.16,
  B4: 493.88,
  C5: 523.25,
  Cs5: 554.37,
  D5: 587.33,
  Ds5: 622.25,
  E5: 659.25,
  F5: 698.46,
  Fs5: 739.99,
  G5: 783.99,
  Gs5: 830.61,
  A5: 880.0,
  Bb5: 932.33,
  B5: 987.77,
  C6: 1046.5,
  Cs6: 1108.73,
  D6: 1174.66,
} as const;

type LeadVoice = 'flute' | 'violin' | 'harp' | 'celesta' | 'horn' | 'oboe' | 'choir';

interface ChordBar {
  bass: number;
  notes: number[];
}

type BattleGroove =
  | 'march'
  | 'surge'
  | 'bastion'
  | 'gale'
  | 'duel'
  | 'inferno'
  | 'radiant'
  | 'boss_colossus'
  | 'apocalypse';

interface TrackComposition extends OrchestralTrackMeta {
  stepMs: number;
  leadVoice: LeadVoice;
  counterVoice: LeadVoice;
  /** 16-bar harmonic cycle (each bar = 4 eighth-note steps, total 64 steps) */
  chords: ChordBar[];
  /** 32-step primary melody (Intro/A + Development), repeated with orchestration shift */
  melodyA: number[];
  /** 32-step soaring climax + bridge melody (Climax + Resolution) */
  melodyB: number[];
  /** Optional 16-step brass/horn heroic counter-motif used in Climax */
  brassMotif: number[];
  /** Intensity & orchestral palette */
  energy: 'calm' | 'mystic' | 'heroic' | 'battle' | 'boss' | 'sanctum';
  /** Distinct rhythmic groove & percussion identity per Act */
  battleGroove?: BattleGroove;
  hasTimpani?: boolean;
  hasSnare?: boolean;
  hasAnvil?: boolean;
  hasChimes?: boolean;
  hasChoir?: boolean;
  hasPizzicato?: boolean;
  reverbSend?: number;
}

const STORAGE_TRACK_KEY = 'pixel_realms_selected_track';
const STORAGE_VOL_KEY = 'pixel_realms_music_volume';
const STORAGE_DISCOVERED_KEY = 'pixel_realms_discovered_tracks';
const STARTER_TRACK_IDS = [
  'dawn_over_oakhaven',
  'oakhaven_skirmish',
  'embers_of_the_forge',
] as const;

/**
 * 16 full multi-section orchestral fantasy RPG tracks.
 * Every track runs a 64-step (16-bar) arc:
 *  - Bars 1–4  (Intro / Theme A): Delicate lead + harp/pizzicato + soft strings
 *  - Bars 5–8  (Build / Development): Full strings, woodwind/choir bloom, pulse drums
 *  - Bars 9–12 (Climax / Chorus): High-octave violin, brass/horns, timpani & cymbals
 *  - Bars 13–16 (Bridge / Cadence): Dramatic descending resolution back into loop
 */
const TRACK_COMPOSITIONS: TrackComposition[] = [
  {
    id: 'dawn_over_oakhaven',
    title: 'Dawn Over Oakhaven',
    subtitle: 'Prologue & Opening Realm',
    category: 'exploration',
    regionLabel: 'Oakhaven',
    keyLabel: 'C Major / A Minor',
    bpm: 92,
    mood: 'Hopeful · Pastoral',
    durationSec: 42,
    stepMs: 325,
    leadVoice: 'flute',
    counterVoice: 'violin',
    energy: 'calm',
    hasChoir: true,
    hasChimes: true,
    reverbSend: 0.48,
    chords: [
      { bass: N.A2, notes: [N.A3, N.C4, N.E4, N.G4] },
      { bass: N.F2, notes: [N.F3, N.A3, N.C4, N.E4] },
      { bass: N.C3, notes: [N.G3, N.C4, N.E4, N.G4] },
      { bass: N.G2, notes: [N.G3, N.B3, N.D4, N.G4] },
      { bass: N.A2, notes: [N.A3, N.C4, N.E4, N.A4] },
      { bass: N.F2, notes: [N.F3, N.A3, N.C4, N.F4] },
      { bass: N.D3, notes: [N.D3, N.F3, N.A3, N.C4] },
      { bass: N.E2, notes: [N.E3, N.G3, N.B3, N.E4] },
      { bass: N.F2, notes: [N.F3, N.A3, N.C4, N.E4] },
      { bass: N.G2, notes: [N.G3, N.B3, N.D4, N.G4] },
      { bass: N.A2, notes: [N.A3, N.C4, N.E4, N.G4] },
      { bass: N.C3, notes: [N.E3, N.G3, N.C4, N.E4] },
      { bass: N.D3, notes: [N.F3, N.A3, N.D4, N.F4] },
      { bass: N.F2, notes: [N.A3, N.C4, N.F4, N.A4] },
      { bass: N.G2, notes: [N.G3, N.B3, N.D4, N.F4] },
      { bass: N.E2, notes: [N.G3, N.B3, N.E4, N.Gs4] },
    ],
    melodyA: [
      N.E4, N._, N.A4, N.B4, N.C5, N._, N.B4, N.A4,
      N.G4, N._, N.E4, N.G4, N.D4, N._, N._, N._,
      N.E4, N._, N.A4, N.B4, N.C5, N.D5, N.E5, N._,
      N.D5, N._, N.C5, N.B4, N.A4, N._, N._, N._,
    ],
    melodyB: [
      N.C5, N._, N.E5, N.G5, N.F5, N.E5, N.D5, N._,
      N.E5, N._, N.G5, N.A5, N.G5, N._, N.E5, N._,
      N.F5, N._, N.E5, N.D5, N.C5, N._, N.A4, N.C5,
      N.D5, N._, N.B4, N.G4, N.A4, N._, N._, N._,
    ],
    brassMotif: [
      N.C4, N._, N._, N._, N.D4, N._, N._, N._,
      N.E4, N._, N._, N.D4, N.C4, N._, N.B3, N._,
    ],
  },
  {
    id: 'oakhaven_skirmish',
    title: 'Steel at the Gate',
    subtitle: 'Prologue · Oakhaven Battle',
    category: 'battle',
    regionLabel: 'Oakhaven',
    keyLabel: 'A Minor / C Major',
    bpm: 132,
    mood: 'Crisp · Garrison March',
    durationSec: 29,
    stepMs: 227,
    leadVoice: 'flute',
    counterVoice: 'violin',
    energy: 'battle',
    battleGroove: 'march',
    hasTimpani: true,
    hasSnare: true,
    hasPizzicato: true,
    reverbSend: 0.34,
    // Energetic mirror of Dawn Over Oakhaven (A Minor / F / C / G)
    chords: [
      { bass: N.A2, notes: [N.A3, N.C4, N.E4, N.A4] },
      { bass: N.F2, notes: [N.F3, N.A3, N.C4, N.F4] },
      { bass: N.C3, notes: [N.G3, N.C4, N.E4, N.G4] },
      { bass: N.G2, notes: [N.G3, N.B3, N.D4, N.G4] },
      { bass: N.A2, notes: [N.C4, N.E4, N.A4, N.C5] },
      { bass: N.D3, notes: [N.F3, N.A3, N.D4, N.F4] },
      { bass: N.E2, notes: [N.G3, N.B3, N.E4, N.Gs4] },
      { bass: N.A2, notes: [N.A3, N.C4, N.E4, N.A4] },
      { bass: N.F2, notes: [N.A3, N.C4, N.F4, N.A4] },
      { bass: N.G2, notes: [N.B3, N.D4, N.G4, N.B4] },
      { bass: N.A2, notes: [N.C4, N.E4, N.A4, N.C5] },
      { bass: N.C3, notes: [N.E3, N.G3, N.C4, N.E4] },
      { bass: N.D3, notes: [N.F3, N.A3, N.D4, N.F4] },
      { bass: N.F2, notes: [N.A3, N.C4, N.F4, N.A4] },
      { bass: N.G2, notes: [N.G3, N.B3, N.D4, N.F4] },
      { bass: N.E2, notes: [N.G3, N.B3, N.E4, N.Gs4] },
    ],
    melodyA: [
      N.E4, N._, N.A4, N.B4, N.C5, N.B4, N.A4, N._,
      N.C5, N._, N.G4, N.E4, N.G4, N._, N._, N._,
      N.A4, N.B4, N.C5, N.E5, N.D5, N._, N.C5, N.B4,
      N.A4, N._, N.Gs4, N.B4, N.A4, N._, N._, N._,
    ],
    melodyB: [
      N.E5, N._, N.C5, N.E5, N.F5, N.E5, N.D5, N.C5,
      N.D5, N._, N.G5, N.F5, N.E5, N._, N._, N._,
      N.A5, N.G5, N.F5, N.E5, N.D5, N._, N.C5, N.A4,
      N.B4, N.D5, N.C5, N.B4, N.A4, N._, N._, N._,
    ],
    brassMotif: [
      N.A3, N._, N.A3, N.E4, N.F4, N._, N.E4, N._,
      N.C4, N._, N.G4, N._, N.F4, N.E4, N.B3, N._,
    ],
  },
  {
    id: 'tides_of_pelagos',
    title: 'Tides of Pelagos',
    subtitle: 'Act I · Pelagos Archipelago',
    category: 'exploration',
    regionLabel: 'Pelagos Isles',
    keyLabel: 'E Minor / G Major',
    bpm: 96,
    mood: 'Wondrous · Oceanic',
    durationSec: 40,
    stepMs: 310,
    leadVoice: 'harp',
    counterVoice: 'flute',
    energy: 'mystic',
    hasChimes: true,
    hasChoir: true,
    reverbSend: 0.56,
    chords: [
      { bass: N.E2, notes: [N.E3, N.G3, N.B3, N.D4] },
      { bass: N.C3, notes: [N.E3, N.G3, N.C4, N.E4] },
      { bass: N.G2, notes: [N.G3, N.B3, N.D4, N.G4] },
      { bass: N.D2, notes: [N.Fs3, N.A3, N.D4, N.Fs4] },
      { bass: N.E2, notes: [N.G3, N.B3, N.E4, N.G4] },
      { bass: N.C3, notes: [N.G3, N.C4, N.E4, N.G4] },
      { bass: N.A2, notes: [N.A3, N.C4, N.E4, N.G4] },
      { bass: N.B2, notes: [N.Fs3, N.B3, N.Ds4, N.Fs4] },
      { bass: N.C3, notes: [N.G3, N.C4, N.E4, N.B4] },
      { bass: N.D3, notes: [N.A3, N.D4, N.Fs4, N.A4] },
      { bass: N.G2, notes: [N.B3, N.D4, N.G4, N.B4] },
      { bass: N.E2, notes: [N.G3, N.B3, N.E4, N.G4] },
      { bass: N.A2, notes: [N.C4, N.E4, N.A4, N.C5] },
      { bass: N.G2, notes: [N.B3, N.D4, N.G4, N.B4] },
      { bass: N.D3, notes: [N.A3, N.D4, N.Fs4, N.A4] },
      { bass: N.B2, notes: [N.Fs3, N.A3, N.B3, N.Ds4] },
    ],
    melodyA: [
      N.B4, N._, N.G4, N.B4, N.E5, N._, N.D5, N.B4,
      N.C5, N._, N.G4, N.A4, N.B4, N._, N._, N._,
      N.E5, N._, N.Fs5, N.G5, N.A5, N._, N.G5, N.Fs5,
      N.E5, N._, N.D5, N.B4, N.B4, N._, N._, N._,
    ],
    melodyB: [
      N.G5, N._, N.Fs5, N.E5, N.D5, N._, N.B4, N.D5,
      N.E5, N._, N.G5, N.A5, N.B5, N._, N._, N._,
      N.A5, N._, N.G5, N.Fs5, N.G5, N._, N.E5, N.D5,
      N.C5, N._, N.D5, N.Fs5, N.E5, N._, N._, N._,
    ],
    brassMotif: [
      N.E4, N._, N.G4, N._, N.A4, N._, N.G4, N.Fs4,
      N.G4, N._, N.B4, N._, N.A4, N._, N.Fs4, N._,
    ],
  },
  {
    id: 'tempest_breakers',
    title: 'Tempest Breakers',
    subtitle: 'Act I · Pelagos Battle',
    category: 'battle',
    regionLabel: 'Pelagos Isles',
    keyLabel: 'E Minor / G Major',
    bpm: 148,
    mood: 'Oceanic · Sweeping Waves',
    durationSec: 26,
    stepMs: 202,
    leadVoice: 'violin',
    counterVoice: 'flute',
    energy: 'battle',
    battleGroove: 'surge',
    hasTimpani: true,
    hasSnare: true,
    hasChimes: true,
    hasPizzicato: true,
    reverbSend: 0.42,
    chords: [
      { bass: N.E2, notes: [N.E3, N.G3, N.B3, N.E4] },
      { bass: N.C3, notes: [N.E3, N.G3, N.C4, N.E4] },
      { bass: N.G2, notes: [N.G3, N.B3, N.D4, N.G4] },
      { bass: N.D3, notes: [N.Fs3, N.A3, N.D4, N.Fs4] },
      { bass: N.E2, notes: [N.G3, N.B3, N.E4, N.G4] },
      { bass: N.A2, notes: [N.A3, N.C4, N.E4, N.A4] },
      { bass: N.C3, notes: [N.G3, N.C4, N.E4, N.G4] },
      { bass: N.B2, notes: [N.Fs3, N.B3, N.Ds4, N.Fs4] },
      { bass: N.C3, notes: [N.G3, N.C4, N.E4, N.B4] },
      { bass: N.D3, notes: [N.A3, N.D4, N.Fs4, N.A4] },
      { bass: N.E2, notes: [N.G3, N.B3, N.E4, N.G4] },
      { bass: N.G2, notes: [N.B3, N.D4, N.G4, N.B4] },
      { bass: N.A2, notes: [N.A3, N.C4, N.E4, N.A4] },
      { bass: N.D3, notes: [N.Fs3, N.A3, N.D4, N.Fs4] },
      { bass: N.C3, notes: [N.G3, N.C4, N.E4, N.G4] },
      { bass: N.B2, notes: [N.Fs3, N.B3, N.Ds4, N.Fs4] },
    ],
    // Sweeping oceanic variation of Tides of Pelagos (B-G-B-E surge)
    melodyA: [
      N.B4, N.G4, N.B4, N.E5, N._, N.D5, N.B4, N.G4,
      N.E5, N._, N.G5, N.Fs5, N.D5, N._, N._, N._,
      N.B4, N.E5, N.Fs5, N.G5, N.A5, N._, N.G5, N.E5,
      N.C5, N.D5, N.E5, N.Fs5, N.Ds5, N._, N._, N._,
    ],
    melodyB: [
      N.G5, N._, N.B5, N.A5, N.G5, N.D5, N.E5, N._,
      N.Fs5, N.G5, N.A5, N.D6, N.B5, N._, N._, N._,
      N.C6, N._, N.A5, N.G5, N.Fs5, N.E5, N.D5, N.G5,
      N.Fs5, N.E5, N.Ds5, N.B4, N.E5, N._, N._, N._,
    ],
    brassMotif: [
      N.E4, N._, N._, N.G4, N.B4, N._, N.A4, N._,
      N.G4, N._, N.D4, N.E4, N.Fs4, N._, N.B3, N._,
    ],
  },
  {
    id: 'hearth_of_ironroot',
    title: 'Hearth of Ironroot',
    subtitle: 'Act II · Terravora Highlands',
    category: 'exploration',
    regionLabel: 'Terravora',
    keyLabel: 'D Dorian',
    bpm: 88,
    mood: 'Ancient · Grounded',
    durationSec: 44,
    stepMs: 340,
    leadVoice: 'oboe',
    counterVoice: 'horn',
    energy: 'mystic',
    hasTimpani: true,
    hasChoir: true,
    reverbSend: 0.5,
    chords: [
      { bass: N.D2, notes: [N.D3, N.A3, N.D4, N.F4] },
      { bass: N.C3, notes: [N.C3, N.G3, N.C4, N.E4] },
      { bass: N.G2, notes: [N.G3, N.B3, N.D4, N.G4] },
      { bass: N.A2, notes: [N.A3, N.C4, N.E4, N.A4] },
      { bass: N.Bb2, notes: [N.Bb2, N.F3, N.Bb3, N.D4] },
      { bass: N.F2, notes: [N.F3, N.A3, N.C4, N.F4] },
      { bass: N.G2, notes: [N.G3, N.Bb3, N.D4, N.G4] },
      { bass: N.A2, notes: [N.E3, N.A3, N.Cs4, N.E4] },
      { bass: N.D2, notes: [N.F3, N.A3, N.D4, N.F4] },
      { bass: N.F2, notes: [N.A3, N.C4, N.F4, N.A4] },
      { bass: N.C3, notes: [N.G3, N.C4, N.E4, N.G4] },
      { bass: N.G2, notes: [N.B3, N.D4, N.G4, N.B4] },
      { bass: N.Bb2, notes: [N.D3, N.F3, N.Bb3, N.D4] },
      { bass: N.C3, notes: [N.E3, N.G3, N.C4, N.E4] },
      { bass: N.D2, notes: [N.F3, N.A3, N.D4, N.F4] },
      { bass: N.A2, notes: [N.E3, N.A3, N.Cs4, N.E4] },
    ],
    melodyA: [
      N.D4, N._, N.A4, N.G4, N.F4, N._, N.E4, N.D4,
      N.G4, N._, N.A4, N.B4, N.A4, N._, N._, N._,
      N.F4, N._, N.A4, N.C5, N.D5, N._, N.C5, N.A4,
      N.G4, N._, N.F4, N.E4, N.D4, N._, N._, N._,
    ],
    melodyB: [
      N.A4, N._, N.D5, N.F5, N.E5, N._, N.D5, N.C5,
      N.D5, N._, N.E5, N.G5, N.F5, N._, N._, N._,
      N.G5, N._, N.F5, N.E5, N.D5, N._, N.C5, N.A4,
      N.Bb4, N._, N.A4, N.G4, N.A4, N._, N._, N._,
    ],
    brassMotif: [
      N.D4, N._, N._, N.F4, N.E4, N._, N.C4, N._,
      N.D4, N._, N.G4, N._, N.F4, N.E4, N.D4, N._,
    ],
  },
  {
    id: 'ironroot_crusade',
    title: 'Ironroot Warhorn',
    subtitle: 'Act II · Terravora Battle',
    category: 'battle',
    regionLabel: 'Terravora',
    keyLabel: 'D Dorian',
    bpm: 120,
    mood: 'Heavy · Forged War-Stomp',
    durationSec: 32,
    stepMs: 250,
    leadVoice: 'oboe',
    counterVoice: 'horn',
    energy: 'battle',
    battleGroove: 'bastion',
    hasTimpani: true,
    hasSnare: true,
    hasAnvil: true,
    hasChoir: true,
    hasPizzicato: true,
    reverbSend: 0.42,
    // Heavy Dorian war-arrangement of Hearth of Ironroot
    chords: [
      { bass: N.D2, notes: [N.D3, N.A3, N.D4, N.F4] },
      { bass: N.C3, notes: [N.C3, N.G3, N.C4, N.E4] },
      { bass: N.G2, notes: [N.G3, N.B3, N.D4, N.G4] },
      { bass: N.D2, notes: [N.F3, N.A3, N.D4, N.F4] },
      { bass: N.Bb2, notes: [N.Bb2, N.F3, N.Bb3, N.D4] },
      { bass: N.C3, notes: [N.C3, N.E3, N.G3, N.C4] },
      { bass: N.G2, notes: [N.G3, N.B3, N.D4, N.G4] },
      { bass: N.A2, notes: [N.E3, N.A3, N.Cs4, N.E4] },
      { bass: N.D2, notes: [N.F3, N.A3, N.D4, N.F4] },
      { bass: N.F2, notes: [N.A3, N.C4, N.F4, N.A4] },
      { bass: N.G2, notes: [N.B3, N.D4, N.G4, N.B4] },
      { bass: N.C3, notes: [N.G3, N.C4, N.E4, N.G4] },
      { bass: N.Bb2, notes: [N.D3, N.F3, N.Bb3, N.D4] },
      { bass: N.G2, notes: [N.B3, N.D4, N.G4, N.B4] },
      { bass: N.D2, notes: [N.F3, N.A3, N.D4, N.F4] },
      { bass: N.A2, notes: [N.E3, N.A3, N.Cs4, N.E4] },
    ],
    melodyA: [
      N.D4, N._, N._, N.A4, N.G4, N.F4, N._, N.D4,
      N.G4, N._, N.B4, N._, N.A4, N._, N._, N._,
      N.F4, N.A4, N.D5, N._, N.C5, N._, N.B4, N.A4,
      N.G4, N._, N.F4, N.D4, N.E4, N._, N._, N._,
    ],
    melodyB: [
      N.A4, N._, N.D5, N._, N.F5, N.E5, N.D5, N.C5,
      N.B4, N._, N.G4, N.B4, N.A4, N._, N._, N._,
      N.D5, N.E5, N.F5, N._, N.G5, N.F5, N.E5, N.C5,
      N.Bb4, N._, N.A4, N.G4, N.D4, N._, N._, N._,
    ],
    brassMotif: [
      N.D3, N.D3, N._, N.A3, N.G3, N._, N.F3, N._,
      N.D3, N._, N.F3, N.G3, N.A3, N._, N.A3, N._,
    ],
  },
  {
    id: 'titan_of_ironroot',
    title: 'Colossus of the Quarry',
    subtitle: 'Act II · Terravora Boss Theme',
    category: 'boss',
    regionLabel: 'Terravora',
    keyLabel: 'D Dorian / Minor',
    bpm: 126,
    mood: 'Titanic · Earth & Brass',
    durationSec: 30,
    stepMs: 238,
    leadVoice: 'horn',
    counterVoice: 'choir',
    energy: 'boss',
    battleGroove: 'boss_colossus',
    hasTimpani: true,
    hasSnare: true,
    hasAnvil: true,
    hasChoir: true,
    hasChimes: false,
    reverbSend: 0.46,
    chords: [
      { bass: N.D2, notes: [N.D3, N.F3, N.A3, N.D4] },
      { bass: N.Bb2, notes: [N.D3, N.F3, N.Bb3, N.D4] },
      { bass: N.C3, notes: [N.E3, N.G3, N.C4, N.E4] },
      { bass: N.A2, notes: [N.Cs3, N.E3, N.A3, N.Cs4] },
      { bass: N.D2, notes: [N.F3, N.A3, N.D4, N.F4] },
      { bass: N.G2, notes: [N.Bb2, N.D3, N.G3, N.Bb3] },
      { bass: N.Bb2, notes: [N.D3, N.F3, N.Bb3, N.D4] },
      { bass: N.A2, notes: [N.E3, N.A3, N.Cs4, N.E4] },
      { bass: N.F2, notes: [N.A3, N.C4, N.F4, N.A4] },
      { bass: N.C3, notes: [N.G3, N.C4, N.E4, N.G4] },
      { bass: N.G2, notes: [N.Bb3, N.D4, N.G4, N.Bb4] },
      { bass: N.D2, notes: [N.F3, N.A3, N.D4, N.F4] },
      { bass: N.Bb2, notes: [N.D3, N.F3, N.Bb3, N.D4] },
      { bass: N.G2, notes: [N.Bb2, N.D3, N.G3, N.Bb3] },
      { bass: N.A2, notes: [N.Cs3, N.E3, N.A3, N.E4] },
      { bass: N.D2, notes: [N.D3, N.A3, N.D4, N.F4] },
    ],
    melodyA: [
      N.D4, N._, N.F4, N._, N.A4, N._, N.G4, N.F4,
      N.E4, N._, N.C4, N._, N.A3, N._, N._, N._,
      N.D4, N._, N.G4, N._, N.Bb4, N._, N.A4, N.G4,
      N.A4, N._, N.Cs5, N._, N.D5, N._, N._, N._,
    ],
    melodyB: [
      N.F5, N._, N._, N.E5, N.D5, N._, N.A4, N._,
      N.G4, N._, N.Bb4, N.A4, N.G4, N._, N.F4, N._,
      N.D5, N._, N.F5, N._, N.E5, N.D5, N.Cs5, N._,
      N.A4, N._, N.Cs5, N.E5, N.D5, N._, N._, N._,
    ],
    brassMotif: [
      N.D3, N._, N.D3, N.F3, N.D3, N._, N.A3, N._,
      N.Bb3, N._, N.G3, N._, N.A3, N._, N.Cs4, N._,
    ],
  },
  {
    id: 'ember_legion',
    title: 'March of the Ember Legion',
    subtitle: 'Act IV · Pyrothar Battle',
    category: 'battle',
    regionLabel: 'Pyrothar',
    keyLabel: 'A Phrygian / Harmonic Minor',
    bpm: 158,
    mood: 'Fierce · Volcanic War-Drums',
    durationSec: 24,
    stepMs: 190,
    leadVoice: 'horn',
    counterVoice: 'choir',
    energy: 'battle',
    battleGroove: 'inferno',
    hasTimpani: true,
    hasSnare: true,
    hasAnvil: true,
    hasChoir: true,
    hasPizzicato: true,
    reverbSend: 0.36,
    // Fiery Phrygian battle mirror of Caldera of the Cinder Throne (Bb–A tension)
    chords: [
      { bass: N.A2, notes: [N.A3, N.C4, N.E4, N.A4] },
      { bass: N.Bb2, notes: [N.Bb2, N.D3, N.F3, N.Bb3] },
      { bass: N.G2, notes: [N.G3, N.Bb3, N.D4, N.G4] },
      { bass: N.E2, notes: [N.E3, N.Gs3, N.B3, N.E4] },
      { bass: N.F2, notes: [N.F3, N.A3, N.C4, N.F4] },
      { bass: N.Bb2, notes: [N.D3, N.F3, N.Bb3, N.D4] },
      { bass: N.E2, notes: [N.E3, N.Gs3, N.B3, N.E4] },
      { bass: N.A2, notes: [N.A3, N.C4, N.E4, N.A4] },
      { bass: N.A2, notes: [N.C4, N.E4, N.A4, N.C5] },
      { bass: N.Bb2, notes: [N.D4, N.F4, N.Bb4, N.D5] },
      { bass: N.F2, notes: [N.A3, N.C4, N.F4, N.A4] },
      { bass: N.E2, notes: [N.Gs3, N.B3, N.E4, N.Gs4] },
      { bass: N.D2, notes: [N.F3, N.A3, N.D4, N.F4] },
      { bass: N.Bb2, notes: [N.D3, N.F3, N.Bb3, N.D4] },
      { bass: N.E2, notes: [N.Gs3, N.B3, N.E4, N.Gs4] },
      { bass: N.A2, notes: [N.A3, N.Cs4, N.E4, N.A4] },
    ],
    melodyA: [
      N.E4, N.E4, N.A4, N.Bb4, N.A4, N._, N.F4, N.E4,
      N.Bb4, N._, N.A4, N.G4, N.Gs4, N._, N._, N._,
      N.A4, N.Bb4, N.C5, N.Bb4, N.A4, N.Gs4, N.E4, N._,
      N.F4, N.E4, N.D4, N.F4, N.E4, N._, N._, N._,
    ],
    melodyB: [
      N.A4, N.E5, N.F5, N.E5, N.Bb4, N.D5, N.C5, N._,
      N.E5, N.F5, N.E5, N.D5, N.B4, N._, N.Gs4, N._,
      N.A4, N.C5, N.D5, N.F5, N.E5, N.D5, N.Bb4, N._,
      N.C5, N.Bb4, N.A4, N.Gs4, N.A4, N._, N._, N._,
    ],
    brassMotif: [
      N.A3, N.Bb3, N._, N.A3, N.E3, N._, N.F3, N._,
      N.Bb3, N.A3, N._, N.G3, N.Gs3, N._, N.E3, N._,
    ],
  },
  {
    id: 'spires_of_aetheris',
    title: 'Spires Above the Clouds',
    subtitle: 'Act III · Aetheris Skylands',
    category: 'exploration',
    regionLabel: 'Aetheris',
    keyLabel: 'G Major / Lydian',
    bpm: 102,
    mood: 'Airy · Majestic',
    durationSec: 38,
    stepMs: 294,
    leadVoice: 'celesta',
    counterVoice: 'flute',
    energy: 'calm',
    hasChimes: true,
    hasChoir: true,
    reverbSend: 0.6,
    chords: [
      { bass: N.G2, notes: [N.G3, N.B3, N.D4, N.Fs4] },
      { bass: N.A2, notes: [N.A3, N.Cs4, N.E4, N.G4] },
      { bass: N.B2, notes: [N.B3, N.D4, N.Fs4, N.A4] },
      { bass: N.C3, notes: [N.C4, N.E4, N.G4, N.B4] },
      { bass: N.G2, notes: [N.B3, N.D4, N.G4, N.B4] },
      { bass: N.D3, notes: [N.A3, N.D4, N.Fs4, N.A4] },
      { bass: N.E2, notes: [N.G3, N.B3, N.E4, N.G4] },
      { bass: N.D3, notes: [N.Fs3, N.A3, N.D4, N.Fs4] },
      { bass: N.C3, notes: [N.G3, N.C4, N.E4, N.B4] },
      { bass: N.D3, notes: [N.A3, N.D4, N.Fs4, N.A4] },
      { bass: N.E2, notes: [N.G3, N.B3, N.E4, N.B4] },
      { bass: N.G2, notes: [N.B3, N.D4, N.G4, N.B4] },
      { bass: N.A2, notes: [N.C4, N.E4, N.A4, N.C5] },
      { bass: N.C3, notes: [N.E4, N.G4, N.C5, N.E5] },
      { bass: N.D3, notes: [N.A3, N.D4, N.Fs4, N.A4] },
      { bass: N.D3, notes: [N.Fs3, N.A3, N.C4, N.D4] },
    ],
    melodyA: [
      N.D5, N._, N.G5, N.Fs5, N.E5, N._, N.D5, N.B4,
      N.C5, N._, N.E5, N.Fs5, N.G5, N._, N._, N._,
      N.B5, N._, N.A5, N.G5, N.Fs5, N._, N.E5, N.D5,
      N.E5, N._, N.Fs5, N.A5, N.G5, N._, N._, N._,
    ],
    melodyB: [
      N.G5, N._, N.B5, N.C6, N.B5, N._, N.A5, N.G5,
      N.Fs5, N._, N.G5, N.A5, N.D6, N._, N._, N._,
      N.C6, N._, N.B5, N.A5, N.G5, N._, N.E5, N.G5,
      N.A5, N._, N.G5, N.Fs5, N.G5, N._, N._, N._,
    ],
    brassMotif: [
      N.G4, N._, N.B4, N._, N.C5, N._, N.B4, N.A4,
      N.B4, N._, N.D5, N._, N.C5, N.B4, N.A4, N._,
    ],
  },
  {
    id: 'gale_valkyries',
    title: 'Gale Valkyries',
    subtitle: 'Act III · Aetheris Battle',
    category: 'battle',
    regionLabel: 'Aetheris',
    keyLabel: 'G Lydian / E Minor',
    bpm: 168,
    mood: 'Airborne · Rushing Sky-Wind',
    durationSec: 23,
    stepMs: 178,
    leadVoice: 'celesta',
    counterVoice: 'flute',
    energy: 'battle',
    battleGroove: 'gale',
    hasTimpani: true,
    hasSnare: true,
    hasChimes: true,
    hasChoir: true,
    hasPizzicato: true,
    reverbSend: 0.44,
    // Fast soaring sky variation of Spires Above the Clouds
    chords: [
      { bass: N.G2, notes: [N.G3, N.B3, N.D4, N.Fs4] },
      { bass: N.A2, notes: [N.A3, N.Cs4, N.E4, N.G4] },
      { bass: N.B2, notes: [N.B3, N.D4, N.Fs4, N.A4] },
      { bass: N.E2, notes: [N.G3, N.B3, N.E4, N.G4] },
      { bass: N.C3, notes: [N.C4, N.E4, N.G4, N.B4] },
      { bass: N.D3, notes: [N.A3, N.D4, N.Fs4, N.A4] },
      { bass: N.E2, notes: [N.G3, N.B3, N.E4, N.B4] },
      { bass: N.D3, notes: [N.Fs3, N.A3, N.D4, N.Fs4] },
      { bass: N.G2, notes: [N.B3, N.D4, N.G4, N.B4] },
      { bass: N.A2, notes: [N.Cs4, N.E4, N.A4, N.Cs5] },
      { bass: N.B2, notes: [N.D4, N.Fs4, N.B4, N.D5] },
      { bass: N.C3, notes: [N.E4, N.G4, N.C5, N.E5] },
      { bass: N.D3, notes: [N.A3, N.D4, N.Fs4, N.A4] },
      { bass: N.E2, notes: [N.G3, N.B3, N.E4, N.G4] },
      { bass: N.C3, notes: [N.E4, N.G4, N.C5, N.E5] },
      { bass: N.D3, notes: [N.Fs3, N.A3, N.C4, N.D4] },
    ],
    melodyA: [
      N.D5, N.G5, N.B5, N.A5, N.G5, N.Fs5, N.D5, N._,
      N.Cs5, N.E5, N.A5, N.G5, N.Fs5, N._, N._, N._,
      N.B5, N.D6, N.B5, N.A5, N.G5, N.E5, N.Fs5, N._,
      N.G5, N.B5, N.A5, N.Fs5, N.D5, N._, N._, N._,
    ],
    melodyB: [
      N.D6, N.B5, N.G5, N.B5, N.C6, N.B5, N.A5, N._,
      N.Fs5, N.A5, N.B5, N.D6, N.Cs6, N._, N._, N._,
      N.B5, N.A5, N.G5, N.Fs5, N.E5, N.G5, N.B5, N._,
      N.A5, N.Fs5, N.D5, N.Fs5, N.G5, N._, N._, N._,
    ],
    brassMotif: [
      N.G4, N._, N.B4, N.D5, N._, N.Cs5, N.B4, N._,
      N.C5, N._, N.A4, N._, N.B4, N._, N.D5, N._,
    ],
  },
  {
    id: 'lanterns_of_vaelor',
    title: 'Lanterns of Vaelor',
    subtitle: 'Free City Sanctuary',
    category: 'exploration',
    regionLabel: 'Vaelor',
    keyLabel: 'F Major',
    bpm: 84,
    mood: 'Warm · Nostalgic',
    durationSec: 46,
    stepMs: 356,
    leadVoice: 'harp',
    counterVoice: 'oboe',
    energy: 'calm',
    hasChimes: true,
    hasChoir: true,
    reverbSend: 0.54,
    chords: [
      { bass: N.F2, notes: [N.F3, N.A3, N.C4, N.E4] },
      { bass: N.C3, notes: [N.G3, N.C4, N.E4, N.G4] },
      { bass: N.D3, notes: [N.F3, N.A3, N.D4, N.F4] },
      { bass: N.Bb2, notes: [N.F3, N.Bb3, N.D4, N.F4] },
      { bass: N.G2, notes: [N.G3, N.Bb3, N.D4, N.F4] },
      { bass: N.C3, notes: [N.E3, N.G3, N.Bb3, N.C4] },
      { bass: N.A2, notes: [N.A3, N.C4, N.E4, N.G4] },
      { bass: N.D3, notes: [N.F3, N.A3, N.D4, N.F4] },
      { bass: N.Bb2, notes: [N.F3, N.Bb3, N.D4, N.F4] },
      { bass: N.C3, notes: [N.G3, N.C4, N.E4, N.G4] },
      { bass: N.A2, notes: [N.A3, N.C4, N.E4, N.G4] },
      { bass: N.D3, notes: [N.F3, N.A3, N.D4, N.F4] },
      { bass: N.G2, notes: [N.G3, N.Bb3, N.D4, N.G4] },
      { bass: N.Bb2, notes: [N.F3, N.Bb3, N.D4, N.F4] },
      { bass: N.C3, notes: [N.G3, N.Bb3, N.C4, N.E4] },
      { bass: N.F2, notes: [N.F3, N.A3, N.C4, N.F4] },
    ],
    melodyA: [
      N.A4, N._, N.C5, N.D5, N.C5, N._, N.A4, N.G4,
      N.F4, N._, N.G4, N.A4, N.G4, N._, N._, N._,
      N.Bb4, N._, N.A4, N.G4, N.F4, N._, N.E4, N.F4,
      N.G4, N._, N.A4, N.G4, N.F4, N._, N._, N._,
    ],
    melodyB: [
      N.C5, N._, N.F5, N.E5, N.D5, N._, N.C5, N.A4,
      N.Bb4, N._, N.C5, N.D5, N.E5, N._, N._, N._,
      N.F5, N._, N.E5, N.D5, N.C5, N._, N.A4, N.Bb4,
      N.C5, N._, N.G4, N.A4, N.F4, N._, N._, N._,
    ],
    brassMotif: [
      N.F4, N._, N._, N.G4, N.A4, N._, N.G4, N.F4,
      N.G4, N._, N.Bb4, N._, N.A4, N._, N.C5, N._,
    ],
  },
  {
    id: 'vaelor_duelists',
    title: 'Blades of the Lantern District',
    subtitle: 'Free City · Vaelor Battle',
    category: 'battle',
    regionLabel: 'Vaelor',
    keyLabel: 'F Major / D Minor',
    bpm: 140,
    mood: 'Agile · Swashbuckling Duel',
    durationSec: 27,
    stepMs: 214,
    leadVoice: 'violin',
    counterVoice: 'oboe',
    energy: 'battle',
    battleGroove: 'duel',
    hasTimpani: false,
    hasSnare: true,
    hasPizzicato: true,
    reverbSend: 0.34,
    // Nimble dueling chamber variation of Lanterns of Vaelor
    chords: [
      { bass: N.F2, notes: [N.F3, N.A3, N.C4, N.E4] },
      { bass: N.C3, notes: [N.G3, N.C4, N.E4, N.G4] },
      { bass: N.D3, notes: [N.F3, N.A3, N.D4, N.F4] },
      { bass: N.A2, notes: [N.E3, N.A3, N.Cs4, N.E4] },
      { bass: N.Bb2, notes: [N.F3, N.Bb3, N.D4, N.F4] },
      { bass: N.F2, notes: [N.A3, N.C4, N.F4, N.A4] },
      { bass: N.G2, notes: [N.G3, N.Bb3, N.D4, N.F4] },
      { bass: N.C3, notes: [N.E3, N.G3, N.Bb3, N.C4] },
      { bass: N.D3, notes: [N.F3, N.A3, N.D4, N.F4] },
      { bass: N.A2, notes: [N.A3, N.C4, N.E4, N.G4] },
      { bass: N.Bb2, notes: [N.F3, N.Bb3, N.D4, N.F4] },
      { bass: N.C3, notes: [N.G3, N.C4, N.E4, N.G4] },
      { bass: N.F2, notes: [N.A3, N.C4, N.F4, N.A4] },
      { bass: N.G2, notes: [N.G3, N.Bb3, N.D4, N.G4] },
      { bass: N.C3, notes: [N.G3, N.Bb3, N.C4, N.E4] },
      { bass: N.F2, notes: [N.F3, N.A3, N.C4, N.F4] },
    ],
    melodyA: [
      N.A4, N._, N.C5, N.F5, N.E5, N.D5, N.C5, N._,
      N.A4, N.G4, N.F4, N.A4, N.D5, N._, N._, N._,
      N.Bb4, N.A4, N.G4, N.Bb4, N.C5, N._, N.D5, N.E5,
      N.F5, N.E5, N.D5, N.C5, N.A4, N._, N._, N._,
    ],
    melodyB: [
      N.C5, N.F5, N.A5, N.G5, N.F5, N._, N.D5, N.F5,
      N.G5, N.F5, N.E5, N.C5, N.D5, N._, N._, N._,
      N.Bb4, N.D5, N.F5, N.A5, N.G5, N._, N.E5, N.C5,
      N.D5, N.C5, N.Bb4, N.G4, N.F4, N._, N._, N._,
    ],
    brassMotif: [
      N.F4, N._, N.A4, N._, N.G4, N._, N.E4, N._,
      N.D4, N._, N.Bb4, N._, N.A4, N.G4, N.F4, N._,
    ],
  },
  {
    id: 'cinder_throne',
    title: 'Caldera of the Cinder Throne',
    subtitle: 'Act IV · Pyrothar Volcanic Realm',
    category: 'exploration',
    regionLabel: 'Pyrothar',
    keyLabel: 'A Minor / Phrygian',
    bpm: 98,
    mood: 'Brooding · Volcanic',
    durationSec: 39,
    stepMs: 305,
    leadVoice: 'horn',
    counterVoice: 'choir',
    energy: 'mystic',
    hasTimpani: true,
    hasAnvil: true,
    hasChoir: true,
    reverbSend: 0.52,
    chords: [
      { bass: N.A2, notes: [N.A3, N.C4, N.E4, N.A4] },
      { bass: N.Bb2, notes: [N.Bb2, N.D3, N.F3, N.Bb3] },
      { bass: N.G2, notes: [N.G3, N.Bb3, N.D4, N.G4] },
      { bass: N.A2, notes: [N.A3, N.Cs4, N.E4, N.A4] },
      { bass: N.F2, notes: [N.F3, N.A3, N.C4, N.F4] },
      { bass: N.E2, notes: [N.E3, N.Gs3, N.B3, N.E4] },
      { bass: N.D2, notes: [N.F3, N.A3, N.D4, N.F4] },
      { bass: N.E2, notes: [N.E3, N.Gs3, N.B3, N.D4] },
      { bass: N.A2, notes: [N.C4, N.E4, N.A4, N.C5] },
      { bass: N.F2, notes: [N.A3, N.C4, N.F4, N.A4] },
      { bass: N.Bb2, notes: [N.D4, N.F4, N.Bb4, N.D5] },
      { bass: N.E2, notes: [N.Gs3, N.B3, N.E4, N.Gs4] },
      { bass: N.D2, notes: [N.F3, N.A3, N.D4, N.F4] },
      { bass: N.F2, notes: [N.A3, N.C4, N.F4, N.A4] },
      { bass: N.Bb2, notes: [N.D3, N.F3, N.Bb3, N.D4] },
      { bass: N.E2, notes: [N.Gs3, N.B3, N.E4, N.Gs4] },
    ],
    melodyA: [
      N.E4, N._, N.A4, N.Bb4, N.A4, N._, N.G4, N.F4,
      N.E4, N._, N.F4, N.G4, N.E4, N._, N._, N._,
      N.A4, N._, N.C5, N.D5, N.C5, N._, N.Bb4, N.A4,
      N.Gs4, N._, N.B4, N.A4, N.Gs4, N._, N._, N._,
    ],
    melodyB: [
      N.A4, N._, N.E5, N.F5, N.E5, N._, N.D5, N.C5,
      N.D5, N._, N.F5, N.E5, N.B4, N._, N._, N._,
      N.C5, N._, N.D5, N.E5, N.F5, N._, N.E5, N.D5,
      N.Bb4, N._, N.A4, N.Gs4, N.A4, N._, N._, N._,
    ],
    brassMotif: [
      N.A3, N._, N.Bb3, N._, N.A3, N._, N.G3, N._,
      N.A3, N.C4, N.D4, N._, N.E4, N._, N.Gs3, N._,
    ],
  },
  {
    id: 'hymn_of_solis',
    title: 'Hymn of Solis-Aurelia',
    subtitle: 'Center of Light Citadel',
    category: 'exploration',
    regionLabel: 'Solis-Aurelia',
    keyLabel: 'D Major',
    bpm: 90,
    mood: 'Radiant · Sacred',
    durationSec: 43,
    stepMs: 332,
    leadVoice: 'choir',
    counterVoice: 'violin',
    energy: 'heroic',
    hasChoir: true,
    hasChimes: true,
    reverbSend: 0.62,
    chords: [
      { bass: N.D2, notes: [N.D3, N.Fs3, N.A3, N.D4] },
      { bass: N.A2, notes: [N.E3, N.A3, N.Cs4, N.E4] },
      { bass: N.B2, notes: [N.Fs3, N.B3, N.D4, N.Fs4] },
      { bass: N.Fs2, notes: [N.Fs3, N.A3, N.Cs4, N.Fs4] },
      { bass: N.G2, notes: [N.G3, N.B3, N.D4, N.G4] },
      { bass: N.D2, notes: [N.Fs3, N.A3, N.D4, N.Fs4] },
      { bass: N.E2, notes: [N.G3, N.B3, N.E4, N.G4] },
      { bass: N.A2, notes: [N.E3, N.A3, N.Cs4, N.E4] },
      { bass: N.G2, notes: [N.B3, N.D4, N.G4, N.B4] },
      { bass: N.A2, notes: [N.Cs4, N.E4, N.A4, N.Cs5] },
      { bass: N.B2, notes: [N.D4, N.Fs4, N.B4, N.D5] },
      { bass: N.Fs2, notes: [N.A3, N.Cs4, N.Fs4, N.A4] },
      { bass: N.G2, notes: [N.B3, N.D4, N.G4, N.B4] },
      { bass: N.D2, notes: [N.A3, N.D4, N.Fs4, N.A4] },
      { bass: N.E2, notes: [N.G3, N.B3, N.E4, N.G4] },
      { bass: N.A2, notes: [N.A3, N.Cs4, N.E4, N.A4] },
    ],
    melodyA: [
      N.Fs4, N._, N.A4, N.D5, N.Cs5, N._, N.A4, N.Fs4,
      N.G4, N._, N.B4, N.A4, N.Fs4, N._, N._, N._,
      N.A4, N._, N.D5, N.E5, N.Fs5, N._, N.E5, N.D5,
      N.E5, N._, N.Cs5, N.A4, N.D5, N._, N._, N._,
    ],
    melodyB: [
      N.D5, N._, N.Fs5, N.A5, N.G5, N._, N.Fs5, N.E5,
      N.Fs5, N._, N.A5, N.B5, N.A5, N._, N._, N._,
      N.G5, N._, N.Fs5, N.E5, N.D5, N._, N.B4, N.D5,
      N.E5, N._, N.Fs5, N.A5, N.D5, N._, N._, N._,
    ],
    brassMotif: [
      N.D4, N._, N.Fs4, N._, N.G4, N._, N.A4, N._,
      N.B4, N._, N.A4, N.G4, N.Fs4, N._, N.E4, N._,
    ],
  },
  {
    id: 'radiant_vanguard',
    title: 'Aegis of the Dawn',
    subtitle: 'Center of Light · Solis Battle',
    category: 'battle',
    regionLabel: 'Solis-Aurelia',
    keyLabel: 'D Major',
    bpm: 132,
    mood: 'Radiant · Crusade Anthem',
    durationSec: 29,
    stepMs: 227,
    leadVoice: 'choir',
    counterVoice: 'horn',
    energy: 'battle',
    battleGroove: 'radiant',
    hasTimpani: true,
    hasSnare: true,
    hasChoir: true,
    hasChimes: true,
    reverbSend: 0.48,
    // Bright heroic D-Major battle anthem quoting Hymn of Solis-Aurelia
    chords: [
      { bass: N.D2, notes: [N.D3, N.Fs3, N.A3, N.D4] },
      { bass: N.A2, notes: [N.E3, N.A3, N.Cs4, N.E4] },
      { bass: N.B2, notes: [N.Fs3, N.B3, N.D4, N.Fs4] },
      { bass: N.G2, notes: [N.G3, N.B3, N.D4, N.G4] },
      { bass: N.D2, notes: [N.Fs3, N.A3, N.D4, N.Fs4] },
      { bass: N.A2, notes: [N.E3, N.A3, N.Cs4, N.E4] },
      { bass: N.G2, notes: [N.B3, N.D4, N.G4, N.B4] },
      { bass: N.A2, notes: [N.Cs4, N.E4, N.A4, N.Cs5] },
      { bass: N.B2, notes: [N.D4, N.Fs4, N.B4, N.D5] },
      { bass: N.G2, notes: [N.B3, N.D4, N.G4, N.B4] },
      { bass: N.D2, notes: [N.Fs3, N.A3, N.D4, N.Fs4] },
      { bass: N.A2, notes: [N.E3, N.A3, N.Cs4, N.E4] },
      { bass: N.G2, notes: [N.B3, N.D4, N.G4, N.B4] },
      { bass: N.D2, notes: [N.A3, N.D4, N.Fs4, N.A4] },
      { bass: N.E2, notes: [N.G3, N.B3, N.E4, N.G4] },
      { bass: N.A2, notes: [N.A3, N.Cs4, N.E4, N.A4] },
    ],
    melodyA: [
      N.Fs4, N._, N.A4, N.D5, N.E5, N._, N.Fs5, N.D5,
      N.E5, N.Cs5, N.A4, N._, N.B4, N._, N._, N._,
      N.D5, N.E5, N.Fs5, N.A5, N.G5, N._, N.Fs5, N.E5,
      N.Fs5, N._, N.D5, N.A4, N.D5, N._, N._, N._,
    ],
    melodyB: [
      N.A5, N._, N.Fs5, N.D5, N.G5, N.Fs5, N.E5, N._,
      N.Fs5, N.A5, N.B5, N.A5, N.Fs5, N._, N._, N._,
      N.G5, N._, N.B5, N.A5, N.Fs5, N.E5, N.D5, N.E5,
      N.Fs5, N._, N.E5, N.Cs5, N.D5, N._, N._, N._,
    ],
    brassMotif: [
      N.D4, N.D4, N._, N.Fs4, N.A4, N._, N.G4, N.Fs4,
      N.E4, N._, N.A4, N._, N.G4, N.Fs4, N.D4, N._,
    ],
  },
  {
    id: 'crown_of_ruin',
    title: 'Crown of Ruin',
    subtitle: 'Boss & Harbinger Theme',
    category: 'boss',
    regionLabel: 'All Realms',
    keyLabel: 'G Minor',
    bpm: 147,
    mood: 'Dramatic · Colossal',
    durationSec: 26,
    stepMs: 204,
    leadVoice: 'horn',
    counterVoice: 'violin',
    energy: 'boss',
    battleGroove: 'boss_colossus',
    hasTimpani: true,
    hasSnare: true,
    hasChoir: true,
    hasChimes: true,
    reverbSend: 0.48,
    chords: [
      { bass: N.G2, notes: [N.G3, N.Bb3, N.D4, N.G4] },
      { bass: N.Ds2, notes: [N.G3, N.Bb3, N.Ds4, N.G4] },
      { bass: N.F2, notes: [N.F3, N.A3, N.C4, N.F4] },
      { bass: N.D2, notes: [N.Fs3, N.A3, N.D4, N.Fs4] },
      { bass: N.G2, notes: [N.Bb3, N.D4, N.G4, N.Bb4] },
      { bass: N.C3, notes: [N.G3, N.C4, N.Ds4, N.G4] },
      { bass: N.Ds2, notes: [N.G3, N.Bb3, N.Ds4, N.G4] },
      { bass: N.D2, notes: [N.Fs3, N.A3, N.C4, N.D4] },
      { bass: N.Bb2, notes: [N.F3, N.Bb3, N.D4, N.F4] },
      { bass: N.F2, notes: [N.A3, N.C4, N.F4, N.A4] },
      { bass: N.G2, notes: [N.Bb3, N.D4, N.G4, N.Bb4] },
      { bass: N.Ds2, notes: [N.G3, N.Bb3, N.Ds4, N.G4] },
      { bass: N.C3, notes: [N.G3, N.C4, N.Ds4, N.G4] },
      { bass: N.D2, notes: [N.Fs3, N.A3, N.D4, N.Fs4] },
      { bass: N.Ds2, notes: [N.G3, N.Bb3, N.Ds4, N.G4] },
      { bass: N.D2, notes: [N.Fs3, N.A3, N.D4, N.Fs4] },
    ],
    melodyA: [
      N.G4, N._, N.Bb4, N.D5, N.G5, N.F5, N.Ds5, N.D5,
      N.Ds5, N._, N.D5, N.C5, N.D5, N._, N.A4, N._,
      N.Bb4, N.C5, N.D5, N.F5, N.G5, N.F5, N.Ds5, N._,
      N.A5, N.G5, N.Fs5, N.D5, N.Fs5, N._, N._, N._,
    ],
    melodyB: [
      N.G5, N._, N.Bb5, N.A5, N.G5, N.F5, N.Ds5, N._,
      N.F5, N.G5, N.A5, N.Bb5, N.A5, N._, N.D5, N._,
      N.Ds5, N.F5, N.G5, N.Bb5, N.A5, N.G5, N.Fs5, N._,
      N.G5, N._, N.Fs5, N.D5, N.G5, N._, N._, N._,
    ],
    brassMotif: [
      N.G3, N.G3, N.Bb3, N._, N.C4, N._, N.D4, N._,
      N.Ds4, N._, N.D4, N.C4, N.D4, N._, N.Fs4, N._,
    ],
  },
  {
    id: 'abyssal_descent',
    title: 'Requiem of the Abyssal Maw',
    subtitle: 'Chaos Descent & Raid Boss',
    category: 'boss',
    regionLabel: 'Abyssal Maw',
    keyLabel: 'C# Minor / Phrygian',
    bpm: 162,
    mood: 'Apocalyptic · Choir & Brass',
    durationSec: 23,
    stepMs: 184,
    leadVoice: 'choir',
    counterVoice: 'horn',
    energy: 'boss',
    battleGroove: 'apocalypse',
    hasTimpani: true,
    hasSnare: true,
    hasAnvil: true,
    hasChoir: true,
    hasChimes: true,
    reverbSend: 0.54,
    chords: [
      { bass: N.Cs2, notes: [N.Cs3, N.E3, N.Gs3, N.Cs4] },
      { bass: N.D2, notes: [N.D3, N.Fs3, N.A3, N.D4] },
      { bass: N.B2, notes: [N.B2, N.D3, N.Fs3, N.B3] },
      { bass: N.Gs2, notes: [N.Gs2, N.C3, N.Ds3, N.Gs3] },
      { bass: N.Cs2, notes: [N.E3, N.Gs3, N.Cs4, N.E4] },
      { bass: N.A2, notes: [N.E3, N.A3, N.Cs4, N.E4] },
      { bass: N.D2, notes: [N.Fs3, N.A3, N.D4, N.Fs4] },
      { bass: N.Gs2, notes: [N.Gs3, N.C4, N.Ds4, N.Gs4] },
      { bass: N.A2, notes: [N.A3, N.Cs4, N.E4, N.A4] },
      { bass: N.B2, notes: [N.B3, N.D4, N.Fs4, N.B4] },
      { bass: N.Cs3, notes: [N.Gs3, N.Cs4, N.E4, N.Gs4] },
      { bass: N.D3, notes: [N.A3, N.D4, N.Fs4, N.A4] },
      { bass: N.A2, notes: [N.Cs4, N.E4, N.A4, N.Cs5] },
      { bass: N.Gs2, notes: [N.C4, N.Ds4, N.Gs4, N.C5] },
      { bass: N.D2, notes: [N.A3, N.D4, N.Fs4, N.A4] },
      { bass: N.Gs2, notes: [N.Gs3, N.C4, N.Ds4, N.Gs4] },
    ].map((c) => ({
      bass: c.bass === undefined ? N.Cs2 : c.bass,
      notes: c.notes,
    })),
    melodyA: [
      N.Gs4, N.Cs5, N.E5, N.Ds5, N.D5, N._, N.Cs5, N.B4,
      N.A4, N.B4, N.Cs5, N.E5, N.Ds5, N._, N.Gs4, N._,
      N.E5, N.Ds5, N.Cs5, N.B4, N.Cs5, N.D5, N.E5, N._,
      N.Fs5, N.E5, N.Ds5, N.Cs5, N.Gs4, N._, N._, N._,
    ],
    melodyB: [
      N.Cs5, N.E5, N.Gs5, N.A5, N.Gs5, N.Fs5, N.E5, N._,
      N.A5, N.Gs5, N.Fs5, N.E5, N.Ds5, N._, N.Gs5, N._,
      N.B5, N.A5, N.Gs5, N.Fs5, N.E5, N.Fs5, N.Gs5, N._,
      N.Gs5, N._, N.Fs5, N.E5, N.Ds5, N.Cs5, N.Gs4, N._,
    ],
    brassMotif: [
      N.Cs4, N.Cs4, N.D4, N._, N.Cs4, N._, N.B3, N._,
      N.Cs4, N.E4, N.Fs4, N._, N.Gs4, N._, N.Ds4, N._,
    ],
  },
  {
    id: 'sanctum_of_relics',
    title: 'Sanctum of Echoes',
    subtitle: 'Relic Shrine & Quiet Halls',
    category: 'sanctum',
    regionLabel: 'Shrine',
    keyLabel: 'Eb Major / C Minor',
    bpm: 78,
    mood: 'Ethereal · Sacred',
    durationSec: 49,
    stepMs: 384,
    leadVoice: 'celesta',
    counterVoice: 'choir',
    energy: 'sanctum',
    hasChoir: true,
    hasChimes: true,
    reverbSend: 0.65,
    chords: [
      { bass: N.C3, notes: [N.Ds3, N.G3, N.Bb3, N.C4] },
      { bass: N.Gs2, notes: [N.C3, N.Ds3, N.G3, N.Gs3] },
      { bass: N.Ds2, notes: [N.G3, N.Bb3, N.D4, N.Ds4] },
      { bass: N.Bb2, notes: [N.D3, N.F3, N.Bb3, N.D4] },
      { bass: N.C3, notes: [N.Ds3, N.G3, N.C4, N.D4] },
      { bass: N.F2, notes: [N.Gs3, N.C4, N.Ds4, N.F4] },
      { bass: N.Gs2, notes: [N.C4, N.Ds4, N.G4, N.Gs4] },
      { bass: N.Bb2, notes: [N.D4, N.F4, N.Bb4, N.D5] },
      { bass: N.Ds2, notes: [N.G3, N.Bb3, N.D4, N.G4] },
      { bass: N.Bb2, notes: [N.F3, N.Bb3, N.D4, N.F4] },
      { bass: N.C3, notes: [N.Ds3, N.G3, N.C4, N.Ds4] },
      { bass: N.Gs2, notes: [N.C3, N.Ds3, N.Gs3, N.C4] },
      { bass: N.F2, notes: [N.Gs3, N.C4, N.F4, N.Gs4] },
      { bass: N.Gs2, notes: [N.C4, N.Ds4, N.Gs4, N.C5] },
      { bass: N.Bb2, notes: [N.F3, N.Bb3, N.D4, N.F4] },
      { bass: N.C3, notes: [N.Ds3, N.G3, N.C4, N.Ds4] },
    ],
    melodyA: [
      N.G4, N._, N.Bb4, N.C5, N.D5, N._, N.C5, N.Bb4,
      N.G4, N._, N.Ds4, N.F4, N.G4, N._, N._, N._,
      N.C5, N._, N.D5, N.Ds5, N.F5, N._, N.Ds5, N.D5,
      N.C5, N._, N.Bb4, N.G4, N.C5, N._, N._, N._,
    ],
    melodyB: [
      N.Ds5, N._, N.G5, N.F5, N.Ds5, N._, N.D5, N.C5,
      N.D5, N._, N.F5, N.G5, N.Gs5, N._, N._, N._,
      N.G5, N._, N.F5, N.Ds5, N.D5, N._, N.C5, N.Bb4,
      N.C5, N._, N.D5, N.Ds5, N.C5, N._, N._, N._,
    ],
    brassMotif: [
      N.C4, N._, N._, N.D4, N.Ds4, N._, N.F4, N._,
      N.G4, N._, N.F4, N.Ds4, N.D4, N._, N.C4, N._,
    ],
  },
  {
    id: 'oath_of_the_realm',
    title: 'Oath of the Starborne',
    subtitle: 'Victory & Grand Finale',
    category: 'sanctum',
    regionLabel: 'Grand Anthem',
    keyLabel: 'Bb Major',
    bpm: 112,
    mood: 'Triumphant · Emotional',
    durationSec: 34,
    stepMs: 268,
    leadVoice: 'violin',
    counterVoice: 'horn',
    energy: 'heroic',
    hasTimpani: true,
    hasChoir: true,
    hasChimes: true,
    reverbSend: 0.56,
    chords: [
      { bass: N.Bb2, notes: [N.Bb3, N.D4, N.F4, N.Bb4] },
      { bass: N.F2, notes: [N.A3, N.C4, N.F4, N.A4] },
      { bass: N.G2, notes: [N.Bb3, N.D4, N.G4, N.Bb4] },
      { bass: N.Ds2, notes: [N.G3, N.Bb3, N.Ds4, N.G4] },
      { bass: N.C3, notes: [N.G3, N.C4, N.Ds4, N.G4] },
      { bass: N.F2, notes: [N.A3, N.C4, N.F4, N.A4] },
      { bass: N.Bb2, notes: [N.D4, N.F4, N.Bb4, N.D5] },
      { bass: N.F2, notes: [N.A3, N.C4, N.F4, N.A4] },
      { bass: N.Ds2, notes: [N.G3, N.Bb3, N.Ds4, N.G4] },
      { bass: N.F2, notes: [N.A3, N.C4, N.F4, N.A4] },
      { bass: N.G2, notes: [N.Bb3, N.D4, N.G4, N.Bb4] },
      { bass: N.D2, notes: [N.A3, N.D4, N.Fs4, N.A4] },
      { bass: N.Ds2, notes: [N.G3, N.Bb3, N.Ds4, N.G4] },
      { bass: N.Bb2, notes: [N.D4, N.F4, N.Bb4, N.D5] },
      { bass: N.F2, notes: [N.A3, N.C4, N.F4, N.A4] },
      { bass: N.Bb2, notes: [N.Bb3, N.D4, N.F4, N.Bb4] },
    ],
    melodyA: [
      N.F4, N._, N.Bb4, N.C5, N.D5, N._, N.F5, N.Ds5,
      N.D5, N._, N.C5, N.Bb4, N.C5, N._, N._, N._,
      N.D5, N._, N.F5, N.G5, N.F5, N._, N.Ds5, N.D5,
      N.C5, N._, N.D5, N.F5, N.Bb4, N._, N._, N._,
    ],
    melodyB: [
      N.Bb5, N._, N.A5, N.G5, N.F5, N._, N.Ds5, N.F5,
      N.G5, N._, N.F5, N.Ds5, N.D5, N._, N._, N._,
      N.Ds5, N._, N.F5, N.G5, N.A5, N._, N.Bb5, N.F5,
      N.G5, N._, N.F5, N.Ds5, N.Bb5, N._, N._, N._,
    ],
    brassMotif: [
      N.Bb3, N._, N.D4, N._, N.F4, N._, N.Ds4, N.D4,
      N.Ds4, N._, N.G4, N._, N.F4, N._, N.Bb4, N._,
    ],
  },
  {
    id: 'embers_of_the_forge',
    title: 'Song of the Anvil',
    subtitle: 'Inventory & Master Forge Hall',
    category: 'sanctum',
    regionLabel: 'Master Forge',
    keyLabel: 'A Minor',
    bpm: 108,
    mood: 'Focused · Craftsmanship',
    durationSec: 36,
    stepMs: 278,
    leadVoice: 'harp',
    counterVoice: 'horn',
    energy: 'mystic',
    hasAnvil: true,
    hasTimpani: true,
    hasPizzicato: true,
    reverbSend: 0.44,
    chords: [
      { bass: N.A2, notes: [N.A3, N.C4, N.E4, N.A4] },
      { bass: N.F2, notes: [N.F3, N.A3, N.C4, N.F4] },
      { bass: N.G2, notes: [N.G3, N.B3, N.D4, N.G4] },
      { bass: N.E2, notes: [N.E3, N.Gs3, N.B3, N.E4] },
      { bass: N.A2, notes: [N.C4, N.E4, N.A4, N.C5] },
      { bass: N.D2, notes: [N.F3, N.A3, N.D4, N.F4] },
      { bass: N.E2, notes: [N.Gs3, N.B3, N.E4, N.Gs4] },
      { bass: N.A2, notes: [N.A3, N.C4, N.E4, N.A4] },
      { bass: N.F2, notes: [N.A3, N.C4, N.F4, N.A4] },
      { bass: N.G2, notes: [N.B3, N.D4, N.G4, N.B4] },
      { bass: N.C3, notes: [N.G3, N.C4, N.E4, N.G4] },
      { bass: N.A2, notes: [N.A3, N.C4, N.E4, N.A4] },
      { bass: N.D2, notes: [N.F3, N.A3, N.D4, N.F4] },
      { bass: N.F2, notes: [N.A3, N.C4, N.F4, N.A4] },
      { bass: N.E2, notes: [N.Gs3, N.B3, N.E4, N.Gs4] },
      { bass: N.A2, notes: [N.A3, N.C4, N.E4, N.A4] },
    ],
    melodyA: [
      N.E4, N.A4, N.B4, N.C5, N.B4, N.A4, N.G4, N._,
      N.A4, N.B4, N.C5, N.D5, N.E5, N._, N._, N._,
      N.F5, N.E5, N.D5, N.C5, N.B4, N.C5, N.D5, N._,
      N.C5, N._, N.B4, N.Gs4, N.A4, N._, N._, N._,
    ],
    melodyB: [
      N.A4, N.C5, N.E5, N.F5, N.E5, N._, N.D5, N.C5,
      N.B4, N.D5, N.G5, N.F5, N.E5, N._, N._, N._,
      N.F5, N.E5, N.D5, N.C5, N.D5, N.E5, N.F5, N._,
      N.E5, N._, N.C5, N.B4, N.A4, N._, N._, N._,
    ],
    brassMotif: [
      N.A3, N._, N.C4, N._, N.D4, N._, N.E4, N._,
      N.F4, N._, N.E4, N.D4, N.C4, N._, N.B3, N._,
    ],
  },
];

// Clean alias check for Eb3 typo above
const TRACK_BY_ID: Record<string, TrackComposition> = Object.fromEntries(
  TRACK_COMPOSITIONS.map((t) => [t.id, t])
);

export const ORCHESTRAL_TRACKS: OrchestralTrackMeta[] = TRACK_COMPOSITIONS.map(
  ({
    id,
    title,
    subtitle,
    category,
    regionLabel,
    keyLabel,
    bpm,
    mood,
    durationSec,
  }) => ({
    id,
    title,
    subtitle,
    category,
    regionLabel,
    keyLabel,
    bpm,
    mood,
    durationSec,
  })
);

function resolveContextTrackId(region: SoundtrackRegion, mode: SoundtrackMode): string {
  if (mode === 'boss') {
    if (region === 'chaos') return 'abyssal_descent';
    if (region === 'earth' || region === 'fire') return 'titan_of_ironroot';
    if (region === 'light_center') return 'radiant_vanguard';
    return 'crown_of_ruin';
  }
  if (region === 'chaos') return 'abyssal_descent';
  if (mode === 'battle') {
    switch (region) {
      case 'prologue':
        return 'oakhaven_skirmish';
      case 'water':
        return 'tempest_breakers';
      case 'earth':
        return 'ironroot_crusade';
      case 'air':
        return 'gale_valkyries';
      case 'free_city':
        return 'vaelor_duelists';
      case 'fire':
        return 'ember_legion';
      case 'light_center':
        return 'radiant_vanguard';
      default:
        return 'tempest_breakers';
    }
  }
  switch (region) {
    case 'prologue':
      return 'dawn_over_oakhaven';
    case 'water':
      return 'tides_of_pelagos';
    case 'earth':
      return 'hearth_of_ironroot';
    case 'air':
      return 'spires_of_aetheris';
    case 'free_city':
      return 'lanterns_of_vaelor';
    case 'fire':
      return 'cinder_throne';
    case 'light_center':
      return 'hymn_of_solis';
    default:
      return 'dawn_over_oakhaven';
  }
}

export function continentToSoundtrackRegion(
  continentId?: string | null
): SoundtrackRegion {
  switch (continentId) {
    case 'water':
      return 'water';
    case 'earth':
      return 'earth';
    case 'air':
      return 'air';
    case 'free_city':
      return 'free_city';
    case 'fire':
      return 'fire';
    case 'light_center':
      return 'light_center';
    case 'chaos':
      return 'chaos';
    default:
      return 'water';
  }
}

class OrchestralSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private reverbNode: ConvolverNode | null = null;
  private reverbReturn: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  public enabled = true;
  public musicEnabled = true;

  private musicVolume = 0.78;
  private selectedTrackId: string = 'auto';
  private activeRegion: SoundtrackRegion = 'prologue';
  private activeMode: SoundtrackMode = 'ambient';
  private currentTrackId: string = 'dawn_over_oakhaven';

  private stepTimer: number | null = null;
  private crossfadeTimer: number | null = null;
  private stepIdx = 0;
  private isPlaying = false;
  private listeners = new Set<(trackId: string) => void>();
  private discoveredTrackIds = new Set<string>(STARTER_TRACK_IDS);
  private progressionAllowedIds: Set<string> | null = null;

  constructor() {
    if (typeof window !== 'undefined') {
      try {
        const rawDisc = window.localStorage.getItem(STORAGE_DISCOVERED_KEY);
        if (rawDisc) {
          const parsed = JSON.parse(rawDisc);
          if (Array.isArray(parsed)) {
            parsed.forEach((id) => {
              if (typeof id === 'string' && TRACK_BY_ID[id]) {
                this.discoveredTrackIds.add(id);
              }
            });
          }
        }
        const savedTrack = window.localStorage.getItem(STORAGE_TRACK_KEY);
        if (
          savedTrack &&
          (savedTrack === 'auto' ||
            (TRACK_BY_ID[savedTrack] && this.discoveredTrackIds.has(savedTrack)))
        ) {
          this.selectedTrackId = savedTrack;
          if (savedTrack !== 'auto') this.currentTrackId = savedTrack;
        }
        const savedVol = Number(window.localStorage.getItem(STORAGE_VOL_KEY));
        if (!Number.isNaN(savedVol) && savedVol >= 0 && savedVol <= 1) {
          this.musicVolume = savedVol;
        }
      } catch {
        // Ignore storage restrictions
      }
    }
  }

  private ensureCtx(fromUserGesture = false): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return null;
      try {
        this.ctx = new AC();
        this.buildMasterChain(this.ctx);
        this.ctx.onstatechange = () => {
          if (this.ctx?.state === 'running' && this.musicEnabled) {
            if (!this.isPlaying) {
              this.startLoop();
            } else {
              this.tick();
            }
          }
        };
      } catch {
        this.ctx = null;
        return null;
      }
    }
    if (!this.musicBus) {
      try {
        this.buildMasterChain(this.ctx);
      } catch {
        return null;
      }
    }
    if (this.ctx.state !== 'running') {
      if (fromUserGesture || this.ctx.state === 'suspended') {
        this.ctx
          .resume()
          .then(() => {
            if (this.ctx && this.musicBus && this.musicEnabled) {
              const now = this.ctx.currentTime;
              this.musicBus.gain.cancelScheduledValues(now);
              this.musicBus.gain.setValueAtTime(this.musicVolume * 0.92, now);
              if (!this.isPlaying) {
                this.startLoop();
              } else {
                this.tick();
              }
            }
          })
          .catch(() => {});
      }
    }
    return this.ctx;
  }

  private buildMasterChain(ctx: AudioContext) {
    const master = ctx.createGain();
    master.gain.value = 0.95;

    const musicBus = ctx.createGain();
    musicBus.gain.value = this.musicEnabled ? this.musicVolume * 0.92 : 0;

    const sfxBus = ctx.createGain();
    sfxBus.gain.value = 0.95;

    // White noise buffer for percussion, cymbals & breath
    const sr = ctx.sampleRate || 44100;
    try {
      const noiseLen = Math.floor(sr * 1.0);
      const noise = ctx.createBuffer(1, noiseLen, sr);
      const nd = noise.getChannelData(0);
      for (let i = 0; i < noiseLen; i++) nd[i] = Math.random() * 2 - 1;
      this.noiseBuffer = noise;
    } catch {
      this.noiseBuffer = null;
    }

    // Guaranteed-working fallback: direct master connection
    let entryNode: AudioNode = master;

    try {
      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 32;

      const warmth = ctx.createBiquadFilter();
      warmth.type = 'lowshelf';
      warmth.frequency.value = 160;
      warmth.gain.value = 2.8;

      const softMid = ctx.createBiquadFilter();
      softMid.type = 'peaking';
      softMid.frequency.value = 2500;
      softMid.Q.value = 1.0;
      softMid.gain.value = -1.2;

      const air = ctx.createBiquadFilter();
      air.type = 'highshelf';
      air.frequency.value = 6500;
      air.gain.value = 2.2;

      const comp = ctx.createDynamicsCompressor();
      comp.threshold.value = -12;
      comp.knee.value = 18;
      comp.ratio.value = 3.0;
      comp.attack.value = 0.01;
      comp.release.value = 0.16;

      hp.connect(warmth);
      warmth.connect(softMid);
      softMid.connect(air);
      air.connect(comp);
      comp.connect(master);
      entryNode = hp;
    } catch {
      entryNode = master;
    }

    musicBus.connect(entryNode);
    sfxBus.connect(entryNode);
    master.connect(ctx.destination);

    // Lightweight lush stereo concert-hall reverb (1.45s tail, safe fallback if unsupported)
    this.reverbNode = null;
    this.reverbReturn = null;
    try {
      const len = Math.min(Math.floor(sr * 1.45), 72000);
      const ir = ctx.createBuffer(2, len, sr);
      for (let ch = 0; ch < 2; ch++) {
        const data = ir.getChannelData(ch);
        for (let i = 0; i < len; i++) {
          const t = i / sr;
          const env = Math.pow(1 - i / len, 2.4) * Math.exp(-t * 1.85);
          const early =
            i === Math.floor(sr * (0.016 + ch * 0.004)) ||
            i === Math.floor(sr * (0.034 + ch * 0.006))
              ? 0.42
              : 0;
          data[i] = ((Math.random() * 2 - 1) * 0.55 + early) * env;
        }
      }
      const reverb = ctx.createConvolver();
      reverb.normalize = true;
      reverb.buffer = ir;

      const reverbLp = ctx.createBiquadFilter();
      reverbLp.type = 'lowpass';
      reverbLp.frequency.value = 3200;

      const reverbReturn = ctx.createGain();
      reverbReturn.gain.value = 0.38;

      musicBus.connect(reverb);
      reverb.connect(reverbLp);
      reverbLp.connect(reverbReturn);
      reverbReturn.connect(entryNode);

      this.reverbNode = reverb;
      this.reverbReturn = reverbReturn;
    } catch {
      this.reverbNode = null;
      this.reverbReturn = null;
    }

    this.masterGain = master;
    this.musicBus = musicBus;
    this.sfxBus = sfxBus;
  }

  public getAudioState(): 'running' | 'suspended' | 'idle' {
    if (!this.ctx) return 'idle';
    return this.ctx.state === 'running' ? 'running' : 'suspended';
  }

  private notifyListeners() {
    this.listeners.forEach((cb) => {
      try {
        cb(this.currentTrackId);
      } catch {
        // Ignore subscriber error
      }
    });
  }

  public onTrackChange(cb: (trackId: string) => void): () => void {
    this.listeners.add(cb);
    return () => {
      this.listeners.delete(cb);
    };
  }

  public getTrackCatalog(): OrchestralTrackMeta[] {
    return ORCHESTRAL_TRACKS;
  }

  public getSelectedTrackId(): string {
    return this.selectedTrackId;
  }

  public getCurrentTrackId(): string {
    return this.currentTrackId;
  }

  public getCurrentTrack(): OrchestralTrackMeta {
    return (
      ORCHESTRAL_TRACKS.find((t) => t.id === this.currentTrackId) ?? ORCHESTRAL_TRACKS[0]
    );
  }

  public getTrackTitle(): string {
    const t = this.getCurrentTrack();
    return this.selectedTrackId === 'auto' ? t.title : `${t.title} (Locked)`;
  }

  public getMusicVolume(): number {
    return this.musicVolume;
  }

  public setMusicVolume(vol: number) {
    const clamped = Math.max(0, Math.min(1, vol));
    this.musicVolume = clamped;
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(STORAGE_VOL_KEY, String(clamped));
      } catch {
        // Ignore storage error
      }
    }
    if (this.ctx && this.musicBus && this.musicEnabled) {
      const now = this.ctx.currentTime;
      this.musicBus.gain.cancelScheduledValues(now);
      this.musicBus.gain.setValueAtTime(clamped * 0.92, now);
    }
  }

  private persistDiscovered() {
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(
          STORAGE_DISCOVERED_KEY,
          JSON.stringify(Array.from(this.discoveredTrackIds))
        );
      } catch {
        // Ignore storage error
      }
    }
  }

  public isTrackDiscovered(trackId: string): boolean {
    if (this.progressionAllowedIds) {
      return this.progressionAllowedIds.has(trackId);
    }
    return this.discoveredTrackIds.has(trackId);
  }

  public getDiscoveredTrackIds(): string[] {
    if (this.progressionAllowedIds) {
      return Array.from(this.progressionAllowedIds);
    }
    return Array.from(this.discoveredTrackIds);
  }

  public discoverTrack(trackId: string) {
    if (!TRACK_BY_ID[trackId]) return;
    if (this.progressionAllowedIds && !this.progressionAllowedIds.has(trackId)) {
      return;
    }
    if (!this.discoveredTrackIds.has(trackId)) {
      this.discoveredTrackIds.add(trackId);
      this.persistDiscovered();
      this.notifyListeners();
    }
  }

  public syncDiscoveredTracks(allowedIds: Iterable<string>) {
    const allowed = new Set<string>(STARTER_TRACK_IDS);
    for (const id of allowedIds) {
      if (TRACK_BY_ID[id]) allowed.add(id);
    }
    this.progressionAllowedIds = allowed;
    // Keep saved discovery strictly within player's unlocked progression so Act I never sees Act II
    let changed = false;
    for (const id of Array.from(this.discoveredTrackIds)) {
      if (!allowed.has(id)) {
        this.discoveredTrackIds.delete(id);
        changed = true;
      }
    }
    for (const id of allowed) {
      if (!this.discoveredTrackIds.has(id)) {
        this.discoveredTrackIds.add(id);
        changed = true;
      }
    }
    if (changed) this.persistDiscovered();

    // If a locked selection is no longer allowed/discovered, revert to Auto cleanly
    if (this.selectedTrackId !== 'auto' && !allowed.has(this.selectedTrackId)) {
      this.selectedTrackId = 'auto';
      if (typeof window !== 'undefined') {
        try {
          window.localStorage.setItem(STORAGE_TRACK_KEY, 'auto');
        } catch {
          // Ignore storage error
        }
      }
      const nextCtxTrack = resolveContextTrackId(this.activeRegion, this.activeMode);
      const safeTarget = allowed.has(nextCtxTrack) ? nextCtxTrack : STARTER_TRACK_IDS[0];
      if (safeTarget !== this.currentTrackId) {
        this.switchTrack(safeTarget, false);
      } else {
        this.notifyListeners();
      }
    } else if (changed) {
      this.notifyListeners();
    }
  }

  public selectTrack(trackId: string) {
    // Enforce discovery lock: undiscovered tracks cannot be manually selected
    if (trackId !== 'auto' && (!TRACK_BY_ID[trackId] || !this.isTrackDiscovered(trackId))) {
      return;
    }
    const nextSelected = trackId === 'auto' ? 'auto' : trackId;
    this.selectedTrackId = nextSelected;
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(STORAGE_TRACK_KEY, nextSelected);
      } catch {
        // Ignore storage error
      }
    }
    const rawTarget =
      nextSelected === 'auto'
        ? resolveContextTrackId(this.activeRegion, this.activeMode)
        : nextSelected;
    const targetTrack = this.isTrackDiscovered(rawTarget) ? rawTarget : STARTER_TRACK_IDS[0];

    // Ensure music is unlocked & running synchronously inside the click gesture
    this.musicEnabled = true;
    const ctx = this.ensureCtx(true);
    if (ctx && this.musicBus) {
      const now = ctx.currentTime;
      this.musicBus.gain.cancelScheduledValues(now);
      this.musicBus.gain.setValueAtTime(this.musicVolume * 0.92, now);
    }

    if (targetTrack !== this.currentTrackId) {
      this.switchTrack(targetTrack, false);
    } else {
      this.notifyListeners();
      if (!this.isPlaying) {
        this.startLoop();
      } else {
        this.stepIdx = 0;
        this.restartScheduler();
      }
    }
  }

  public setSoundtrack(
    region: SoundtrackRegion,
    modeOrIsBoss: SoundtrackMode | boolean = 'ambient'
  ) {
    const nextMode: SoundtrackMode =
      typeof modeOrIsBoss === 'boolean'
        ? modeOrIsBoss
          ? 'boss'
          : 'ambient'
        : modeOrIsBoss;
    this.activeRegion = region;
    this.activeMode = nextMode;

    if (this.selectedTrackId !== 'auto') {
      return;
    }

    const targetTrack = resolveContextTrackId(region, nextMode);
    if (targetTrack !== this.currentTrackId) {
      this.switchTrack(targetTrack, true);
    }
  }

  private getTrackReverbLevel(track: TrackComposition): number {
    const base = track.reverbSend ?? 0.42;
    // Keep fast battle/boss ostinatos crisp; preserve lush concert-hall bloom on calm exploration tracks
    return track.energy !== 'calm'
      ? Math.min(0.32, Math.max(0.18, base * 0.7))
      : Math.min(0.56, Math.max(0.4, base * 0.96));
  }

  private switchTrack(trackId: string, markDiscovered = true) {
    const nextId = TRACK_BY_ID[trackId] ? trackId : ORCHESTRAL_TRACKS[0].id;
    this.currentTrackId = nextId;
    if (markDiscovered) {
      this.discoverTrack(this.currentTrackId);
    }
    this.notifyListeners();

    if (this.crossfadeTimer !== null) {
      window.clearTimeout(this.crossfadeTimer);
      this.crossfadeTimer = null;
    }

    const tr = TRACK_BY_ID[nextId];
    const targetReverb = this.getTrackReverbLevel(tr);
    const canCrossfade =
      this.isPlaying &&
      this.musicEnabled &&
      this.ctx !== null &&
      this.ctx.state === 'running' &&
      this.musicBus !== null;

    if (!canCrossfade) {
      this.stepIdx = 0;
      if (this.ctx && this.reverbReturn) {
        const now = this.ctx.currentTime;
        this.reverbReturn.gain.cancelScheduledValues(now);
        this.reverbReturn.gain.setValueAtTime(targetReverb, now);
      }
      if (this.isPlaying) {
        this.restartScheduler();
      }
      return;
    }

    const ctx = this.ctx!;
    const bus = this.musicBus!;
    const targetGain = this.musicVolume * 0.92;
    const now = ctx.currentTime;
    const startGain = Math.max(0.015, Math.min(targetGain || 0.72, bus.gain.value || targetGain));

    bus.gain.cancelScheduledValues(now);
    bus.gain.setValueAtTime(startGain, now);
    bus.gain.linearRampToValueAtTime(0.015, now + 0.14);

    this.crossfadeTimer = window.setTimeout(() => {
      this.crossfadeTimer = null;
      if (this.currentTrackId !== nextId || !this.isPlaying || !this.musicEnabled) return;
      this.stepIdx = 0;
      if (this.ctx && this.reverbReturn) {
        const swapNow = this.ctx.currentTime;
        this.reverbReturn.gain.cancelScheduledValues(swapNow);
        this.reverbReturn.gain.setValueAtTime(this.reverbReturn.gain.value, swapNow);
        this.reverbReturn.gain.linearRampToValueAtTime(targetReverb, swapNow + 0.28);
      }
      this.restartScheduler();
      if (this.ctx && this.musicBus) {
        const fadeInNow = this.ctx.currentTime;
        this.musicBus.gain.cancelScheduledValues(fadeInNow);
        this.musicBus.gain.setValueAtTime(0.015, fadeInNow);
        this.musicBus.gain.linearRampToValueAtTime(this.musicVolume * 0.92, fadeInNow + 0.32);
      }
    }, 150);
  }

  public setMusicEnabled(enabled: boolean) {
    this.musicEnabled = enabled;
    if (this.ctx && this.musicBus) {
      const now = this.ctx.currentTime;
      this.musicBus.gain.cancelScheduledValues(now);
      this.musicBus.gain.setValueAtTime(enabled ? this.musicVolume * 0.92 : 0, now);
    }
    if (enabled) {
      // Only start/resume if ctx already exists; otherwise first user gesture will unlock cleanly
      if (this.ctx) {
        this.unlockAudio();
      }
    } else {
      this.stopMusic();
    }
  }

  public unlockAudio() {
    const ctx = this.ensureCtx(true);
    if (!ctx) return;
    if (this.musicBus && this.musicEnabled) {
      const now = ctx.currentTime;
      this.musicBus.gain.cancelScheduledValues(now);
      this.musicBus.gain.setValueAtTime(this.musicVolume * 0.92, now);
    }
    if (this.musicEnabled) {
      if (!this.isPlaying) {
        this.startLoop();
      } else if (ctx.state === 'running' && this.stepTimer === null) {
        this.restartScheduler();
      }
    }
  }

  public stopMusic() {
    this.isPlaying = false;
    if (this.crossfadeTimer !== null) {
      window.clearTimeout(this.crossfadeTimer);
      this.crossfadeTimer = null;
    }
    if (this.stepTimer !== null) {
      window.clearInterval(this.stepTimer);
      this.stepTimer = null;
    }
  }

  private startLoop() {
    if (this.isPlaying || !this.musicEnabled) return;
    this.isPlaying = true;
    this.restartScheduler();
  }

  private restartScheduler() {
    if (this.stepTimer !== null) {
      window.clearInterval(this.stepTimer);
      this.stepTimer = null;
    }
    const tr = TRACK_BY_ID[this.currentTrackId];
    if (!tr || !this.isPlaying) return;
    this.tick();
    this.stepTimer = window.setInterval(() => this.tick(), tr.stepMs);
  }

  // ═══════════════════════════════════════════════════════════════════
  //  MULTI-LAYERED ORCHESTRAL INSTRUMENT VOICES
  // ═══════════════════════════════════════════════════════════════════

  private playStringEnsemble(
    freq: number,
    dur: number,
    vol: number,
    cutoff = 1900,
    attack = 0.08,
    panVal = 0
  ) {
    const ctx = this.ctx;
    const bus = this.musicBus;
    if (!ctx || !bus || !freq) return;
    const now = ctx.currentTime;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.max(420, cutoff * 0.6), now);
    filter.frequency.linearRampToValueAtTime(cutoff, now + attack * 1.4);
    filter.Q.value = 0.7;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + attack);
    gain.gain.setValueAtTime(vol * 0.86, now + Math.max(attack, dur * 0.65));
    gain.gain.exponentialRampToValueAtTime(0.0008, now + dur + 0.14);

    if (typeof ctx.createStereoPanner === 'function') {
      const pan = ctx.createStereoPanner();
      pan.pan.value = panVal;
      filter.connect(gain);
      gain.connect(pan);
      pan.connect(bus);
    } else {
      filter.connect(gain);
      gain.connect(bus);
    }

    // 3 detuned bowed oscillators for rich lush orchestral ensemble width
    const detunes = [-9, 0, 10];
    detunes.forEach((d, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 1 ? 'triangle' : 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime(d, now);
      const vg = ctx.createGain();
      vg.gain.value = idx === 1 ? 0.42 : 0.29;
      osc.connect(vg);
      vg.connect(filter);
      osc.start(now);
      osc.stop(now + dur + 0.18);
    });
  }

  private playBrassHorn(freq: number, dur: number, vol: number, swell = true) {
    const ctx = this.ctx;
    const bus = this.musicBus;
    if (!ctx || !bus || !freq) return;
    const now = ctx.currentTime;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(swell ? 520 : 1200, now);
    if (swell) {
      filter.frequency.exponentialRampToValueAtTime(2150, now + Math.min(0.28, dur * 0.45));
      filter.frequency.exponentialRampToValueAtTime(780, now + dur + 0.1);
    }
    filter.Q.value = 1.05;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + Math.min(0.09, dur * 0.3));
    gain.gain.setValueAtTime(vol * 0.85, now + dur * 0.7);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + dur + 0.16);

    filter.connect(gain);
    gain.connect(bus);

    [-5, 5].forEach((d) => {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime(d, now);
      osc.connect(filter);
      osc.start(now);
      osc.stop(now + dur + 0.2);
    });
  }

  private playChoirPad(freq: number, dur: number, vol: number) {
    const ctx = this.ctx;
    const bus = this.musicBus;
    if (!ctx || !bus || !freq) return;
    const now = ctx.currentTime;

    // Formant duo creates a silky "aah / ooh" choral sheen
    const bp1 = ctx.createBiquadFilter();
    bp1.type = 'bandpass';
    bp1.frequency.value = 680;
    bp1.Q.value = 3.2;

    const bp2 = ctx.createBiquadFilter();
    bp2.type = 'bandpass';
    bp2.frequency.value = 1180;
    bp2.Q.value = 4.0;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + Math.min(0.28, dur * 0.4));
    gain.gain.exponentialRampToValueAtTime(0.0008, now + dur + 0.35);

    bp1.connect(gain);
    bp2.connect(gain);
    gain.connect(bus);

    [-8, 0, 8].forEach((d, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 1 ? 'triangle' : 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime(d, now);
      osc.connect(bp1);
      osc.connect(bp2);
      osc.start(now);
      osc.stop(now + dur + 0.4);
    });
  }

  private playHarpPluck(freq: number, dur: number, vol: number, panVal = 0) {
    const ctx = this.ctx;
    const bus = this.musicBus;
    if (!ctx || !bus || !freq) return;
    const now = ctx.currentTime;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(3400, now);
    filter.frequency.exponentialRampToValueAtTime(860, now + dur);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + dur + 0.24);

    if (typeof ctx.createStereoPanner === 'function') {
      const pan = ctx.createStereoPanner();
      pan.pan.value = panVal;
      filter.connect(gain);
      gain.connect(pan);
      pan.connect(bus);
    } else {
      filter.connect(gain);
      gain.connect(bus);
    }

    const osc1 = ctx.createOscillator();
    osc1.type = 'triangle';
    osc1.frequency.setValueAtTime(freq, now);
    const osc2 = ctx.createOscillator();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(freq * 2, now);
    const g2 = ctx.createGain();
    g2.gain.value = 0.28;

    osc1.connect(filter);
    osc2.connect(g2);
    g2.connect(filter);
    osc1.start(now);
    osc2.start(now);
    osc1.stop(now + dur + 0.28);
    osc2.stop(now + dur + 0.28);
  }

  private playCelesta(freq: number, dur: number, vol: number) {
    const ctx = this.ctx;
    const bus = this.musicBus;
    if (!ctx || !bus || !freq) return;
    const now = ctx.currentTime;

    [1, 2, 3].forEach((mult, idx) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq * mult, now);
      const gain = ctx.createGain();
      const v = vol * (idx === 0 ? 0.65 : idx === 1 ? 0.28 : 0.1);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(v, now + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0006, now + dur / (idx * 0.6 + 1) + 0.25);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc.stop(now + dur + 0.3);
    });
  }

  private playWoodwind(freq: number, dur: number, vol: number, isOboe = false) {
    const ctx = this.ctx;
    const bus = this.musicBus;
    if (!ctx || !bus || !freq) return;
    const now = ctx.currentTime;

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = isOboe ? 2400 : 1900;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.055);
    gain.gain.setValueAtTime(vol * 0.88, now + dur * 0.72);
    gain.gain.exponentialRampToValueAtTime(0.0008, now + dur + 0.12);

    const osc = ctx.createOscillator();
    osc.type = isOboe ? 'sawtooth' : 'sine';
    osc.frequency.setValueAtTime(freq, now);

    const osc2 = ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(freq, now);
    const g2 = ctx.createGain();
    g2.gain.value = isOboe ? 0.25 : 0.38;

    // Gentle expressive vibrato
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    lfo.frequency.value = 5.2;
    lfoGain.gain.value = freq * 0.007;
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);
    lfoGain.connect(osc2.frequency);

    osc.connect(filter);
    osc2.connect(g2);
    g2.connect(filter);
    filter.connect(gain);
    gain.connect(bus);

    osc.start(now);
    osc2.start(now);
    lfo.start(now);
    osc.stop(now + dur + 0.18);
    osc2.stop(now + dur + 0.18);
    lfo.stop(now + dur + 0.18);
  }

  private playLeadVoice(voice: LeadVoice, freq: number, dur: number, vol: number, pan = 0) {
    switch (voice) {
      case 'violin':
        this.playStringEnsemble(freq, dur, vol, 3200, 0.04, pan);
        break;
      case 'flute':
        this.playWoodwind(freq, dur, vol * 1.15, false);
        break;
      case 'oboe':
        this.playWoodwind(freq, dur, vol * 0.72, true);
        break;
      case 'harp':
        this.playHarpPluck(freq, dur, vol * 1.15, pan);
        break;
      case 'celesta':
        this.playCelesta(freq, dur, vol * 1.05);
        break;
      case 'horn':
        this.playBrassHorn(freq, dur, vol * 0.78, true);
        break;
      case 'choir':
        this.playChoirPad(freq, dur * 1.35, vol * 0.9);
        break;
    }
  }

  private playTimpani(freq: number, vol: number) {
    const ctx = this.ctx;
    const bus = this.musicBus;
    if (!ctx || !bus) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * 1.55, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(48, freq), now + 0.16);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.56);
    osc.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + 0.6);
  }

  private playSnare(vol: number) {
    const ctx = this.ctx;
    const bus = this.musicBus;
    if (!ctx || !bus || !this.noiseBuffer) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.value = 1850;
    hp.Q.value = 0.85;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    src.connect(hp);
    hp.connect(gain);
    gain.connect(bus);
    src.start(now);
    src.stop(now + 0.13);
  }

  private playCymbalSwell(vol: number, dur = 1.1) {
    const ctx = this.ctx;
    const bus = this.musicBus;
    if (!ctx || !bus || !this.noiseBuffer) return;
    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 4600;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(vol, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0006, now + dur);
    src.connect(hp);
    hp.connect(gain);
    gain.connect(bus);
    src.start(now);
    src.stop(now + dur + 0.08);
  }

  private playAnvil(vol: number) {
    const ctx = this.ctx;
    const bus = this.musicBus;
    if (!ctx || !bus) return;
    const now = ctx.currentTime;
    [880, 1762, 2610].forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(vol / (idx + 1), now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.35 / (idx * 0.5 + 1));
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc.stop(now + 0.4);
    });
  }

  // ═══════════════════════════════════════════════════════════════════
  //  MULTI-SECTION ORCHESTRAL SCHEDULER (64-step Symphonic Loop)
  // ═══════════════════════════════════════════════════════════════════

  private tick() {
    if (!this.musicEnabled || !this.isPlaying || !this.ctx || !this.musicBus) return;
    if (this.ctx.state !== 'running') return;

    try {
      const tr = TRACK_BY_ID[this.currentTrackId];
      if (!tr) return;

      const s = this.stepIdx % 64; // 16 bars of 4 eighth-note steps
      const section = Math.floor(s / 16); // 0=Intro, 1=Build, 2=Climax, 3=Bridge
    const bar = Math.floor(s / 4) % tr.chords.length;
    const beatInBar = s % 4;
    const chord = tr.chords[bar];
    const stepSec = tr.stepMs / 1000;
    const barDur = stepSec * 4;

    const isClimax = section === 2;
    const isBuild = section === 1;
    const isBridge = section === 3;
    const isHighEnergy = tr.energy === 'battle' || tr.energy === 'boss';

    // 1. Sustained Contrabass / Cello Foundation & String Choir on bar downbeat
    if (beatInBar === 0) {
      this.playStringEnsemble(
        chord.bass,
        barDur * 0.96,
        isClimax ? 0.16 : isHighEnergy ? 0.14 : 0.11,
        isClimax ? 1100 : 780,
        0.07,
        -0.12
      );

      // Mid-range orchestral string chord swell (expands in Build & Climax)
      const padVol = isClimax ? 0.068 : isBuild || isBridge ? 0.052 : 0.036;
      const padNotes = isClimax ? chord.notes : chord.notes.slice(0, 3);
      padNotes.forEach((n, idx) => {
        this.playStringEnsemble(
          n,
          barDur * 0.98,
          padVol,
          isClimax ? 2500 : 1650,
          isHighEnergy ? 0.06 : 0.14,
          (idx - 1) * 0.28
        );
      });

      // Symphonic choir halo enters from Section 1 onwards (or always in Boss/Sanctum)
      if (tr.hasChoir && (section >= 1 || tr.energy === 'boss' || tr.energy === 'sanctum')) {
        const choirVol = isClimax ? 0.08 : 0.048;
        this.playChoirPad(chord.notes[1] ?? chord.notes[0], barDur * 1.02, choirVol);
        if (isClimax && chord.notes[2]) {
          this.playChoirPad(chord.notes[2], barDur * 1.02, choirVol * 0.72);
        }
      }

      // Dramatic cymbal crash entering the Climax or restarting the loop
      if (s === 32 || (s === 0 && isHighEnergy)) {
        this.playCymbalSwell(isClimax ? 0.11 : 0.075, 1.45);
      }
      if (tr.hasChimes && (s === 0 || s === 32)) {
        this.playCelesta((chord.notes[chord.notes.length - 1] ?? chord.notes[0]) * 2, 1.3, 0.09);
      }
    }

    // 2. Rhythmic Harp Arpeggio / Act-Specific Battle Ostinato
    const groove = tr.battleGroove;
    const arpNote = chord.notes[beatInBar % chord.notes.length];
    if (arpNote) {
      if (groove === 'surge') {
        // Oceanic rolling wave sweeping across all 4 steps
        const waveIdx = [0, 1, 2, 3][beatInBar];
        const waveNote = chord.notes[waveIdx % chord.notes.length];
        this.playHarpPluck(
          waveNote * (beatInBar >= 2 ? 2 : 1),
          stepSec * 1.45,
          isClimax ? 0.095 : 0.072,
          (beatInBar - 1.5) * 0.36
        );
        if (tr.hasChimes && beatInBar === 3 && (bar % 2 === 0 || isClimax)) {
          this.playCelesta(waveNote * 2, stepSec * 1.8, 0.055);
        }
      } else if (groove === 'bastion') {
        // Heavy Terravora iron-forge chug on steps 0, 2, 3
        if (beatInBar === 0 || beatInBar === 2 || beatInBar === 3) {
          this.playStringEnsemble(
            beatInBar === 0 ? chord.bass : chord.bass * 1.5,
            stepSec * 0.72,
            isClimax ? 0.11 : 0.082,
            beatInBar === 0 ? 920 : 1200,
            0.02,
            beatInBar === 2 ? 0.25 : -0.25
          );
        }
      } else if (groove === 'gale') {
        // Sky-borne rushing high-octave arpeggios
        const airNote = chord.notes[(beatInBar + (bar % 2)) % chord.notes.length];
        this.playHarpPluck(
          airNote * 2,
          stepSec * 1.05,
          isClimax ? 0.088 : 0.068,
          beatInBar % 2 === 0 ? -0.45 : 0.45
        );
        if (tr.hasChimes && beatInBar === 1 && isClimax) {
          this.playCelesta(airNote * 2, stepSec * 1.4, 0.05);
        }
      } else if (groove === 'duel') {
        // Agile Vaelor off-beat swashbuckler staccato pluck
        if (beatInBar === 1 || beatInBar === 3) {
          this.playHarpPluck(arpNote * 2, stepSec * 0.65, isClimax ? 0.092 : 0.072, beatInBar === 1 ? -0.35 : 0.35);
        } else {
          this.playHarpPluck(chord.bass * 2, stepSec * 0.75, 0.058, 0);
        }
      } else if (groove === 'inferno' || groove === 'apocalypse') {
        // Relentless driving low-octave fire/chaos ostinato
        this.playHarpPluck(
          beatInBar % 2 === 0 ? chord.bass * 2 : chord.notes[0],
          stepSec * 0.68,
          isClimax ? 0.1 : 0.078,
          beatInBar % 2 === 0 ? -0.4 : 0.4
        );
      } else if (groove === 'radiant') {
        // Regal sweeping Solis-Aurelia harp chords on 0 & 2 + shimmer on 3
        if (beatInBar === 0 || beatInBar === 2) {
          this.playHarpPluck(arpNote * 2, stepSec * 1.8, isClimax ? 0.085 : 0.065, beatInBar === 0 ? -0.3 : 0.3);
        }
        if (tr.hasChimes && beatInBar === 3 && section >= 1) {
          this.playCelesta((chord.notes[chord.notes.length - 1] ?? chord.notes[0]) * 2, 0.9, 0.052);
        }
      } else if (isHighEnergy || tr.hasPizzicato) {
        const ostVol = isClimax ? 0.095 : 0.068;
        this.playHarpPluck(
          beatInBar % 2 === 0 ? chord.bass * 2 : arpNote,
          stepSec * 0.95,
          ostVol,
          beatInBar % 2 === 0 ? -0.35 : 0.35
        );
      } else {
        this.playHarpPluck(
          arpNote * (isBuild || isClimax ? 2 : 1),
          stepSec * 2.1,
          isClimax ? 0.068 : 0.052,
          (beatInBar - 1.5) * 0.3
        );
      }
    }

    // 3. Primary Melody & Section-Aware Orchestral Layering
    const melNote =
      section < 2 ? tr.melodyA[s % 32] : tr.melodyB[(s - 32) % 32];
    if (melNote && melNote > 0) {
      // Check sustained duration until next non-zero step
      const src = section < 2 ? tr.melodyA : tr.melodyB;
      const localIdx = section < 2 ? s % 32 : (s - 32) % 32;
      let holdSteps = 1;
      while (localIdx + holdSteps < 32 && src[localIdx + holdSteps] === 0 && holdSteps < 4) {
        holdSteps++;
      }
      const melDur = stepSec * holdSteps * 0.96;

      if (section === 0) {
        // Intro: intimate lead voice
        this.playLeadVoice(tr.leadVoice, melNote, melDur, 0.135, -0.08);
      } else if (section === 1) {
        // Build: lead voice + soft string counter-voice
        this.playLeadVoice(tr.leadVoice, melNote, melDur, 0.155, -0.1);
        this.playStringEnsemble(melNote, melDur, 0.055, 2400, 0.06, 0.24);
      } else if (section === 2) {
        // CLIMAX: full orchestral union with clear soaring lead over strings/brass
        this.playLeadVoice(tr.leadVoice, melNote, melDur, 0.175, -0.12);
        this.playStringEnsemble(melNote, melDur, 0.085, 3400, 0.04, 0.28);
        if (tr.energy !== 'calm') {
          this.playStringEnsemble(
            melNote * 0.5,
            melDur,
            0.052,
            1850,
            0.05,
            -0.28
          );
        }
      } else {
        // Bridge: expressive counter-voice leading smoothly back to Intro
        this.playLeadVoice(tr.counterVoice, melNote, melDur, 0.145, 0.1);
        this.playHarpPluck(melNote, melDur * 0.9, 0.055, -0.2);
      }
    }

    // 4. Heroic Brass Counter-Motif in Climax (Section 2) — tucked beneath the lead melody
    if (isClimax) {
      const brassNote = tr.brassMotif[s % 16];
      if (brassNote && brassNote > 0) {
        this.playBrassHorn(brassNote, stepSec * 1.9, isHighEnergy ? 0.088 : 0.068, true);
      }
    }

    // 5. Act-Specific Orchestral Percussion & Groove
    if (groove === 'march') {
      // Crisp Oakhaven garrison march
      if (beatInBar === 0) this.playTimpani(chord.bass, isClimax ? 0.14 : 0.095);
      if (beatInBar === 2 || (beatInBar === 3 && bar % 2 === 1 && section >= 1)) {
        this.playSnare(isClimax ? 0.056 : 0.036);
      }
    } else if (groove === 'surge') {
      // Rolling Pelagos tide swells (0 & 3 pickup)
      if (beatInBar === 0) this.playTimpani(chord.bass, isClimax ? 0.145 : 0.098);
      if (beatInBar === 3 && (section >= 1 || isClimax)) {
        this.playTimpani(chord.bass * 1.5, isClimax ? 0.088 : 0.058);
      }
      if (beatInBar === 2 && isClimax) this.playSnare(0.042);
    } else if (groove === 'bastion') {
      // Heavy Terravora quarry stomp + anvil forge cadence
      if (beatInBar === 0) this.playTimpani(chord.bass, isClimax ? 0.165 : 0.125);
      if (beatInBar === 1 && bar % 2 === 1) this.playTimpani(chord.bass * 1.5, 0.09);
      if (beatInBar === 2) this.playAnvil(isClimax ? 0.062 : 0.045);
      if (beatInBar === 3 && section >= 1) this.playSnare(isClimax ? 0.052 : 0.034);
    } else if (groove === 'gale') {
      // Light, fast airborne Aetheris snare ticks & lift timpani
      if (beatInBar === 0 && bar % 2 === 0) this.playTimpani(chord.bass, isClimax ? 0.115 : 0.075);
      if (beatInBar === 1 || beatInBar === 3) this.playSnare(isClimax ? 0.042 : 0.026);
    } else if (groove === 'duel') {
      // Agile Vaelor rim cadence
      if (beatInBar === 1 || (beatInBar === 3 && bar % 2 === 0)) {
        this.playSnare(isClimax ? 0.046 : 0.03);
      }
    } else if (groove === 'inferno') {
      // Relentless Pyrothar Phrygian war drums
      if (beatInBar === 0 || beatInBar === 2) {
        this.playTimpani(beatInBar === 0 ? chord.bass : chord.bass * 1.5, isClimax ? 0.155 : 0.112);
      }
      if (beatInBar === 1 || beatInBar === 3) this.playSnare(isClimax ? 0.052 : 0.034);
      if (beatInBar === 0 && bar % 2 === 1) this.playAnvil(0.054);
    } else if (groove === 'radiant') {
      // Regal Solis-Aurelia crusade cadence
      if (beatInBar === 0) this.playTimpani(chord.bass, isClimax ? 0.15 : 0.105);
      if (beatInBar === 2 && section >= 1) this.playSnare(isClimax ? 0.05 : 0.032);
      if (beatInBar === 3 && isClimax && bar % 2 === 1) this.playSnare(0.038);
    } else if (groove === 'boss_colossus') {
      // Monumental boss slams
      if (beatInBar === 0) this.playTimpani(chord.bass, isClimax ? 0.165 : 0.12);
      if (beatInBar === 2) this.playTimpani(chord.bass * 1.5, isClimax ? 0.105 : 0.075);
      if (beatInBar === 2 || (beatInBar === 3 && isClimax)) this.playSnare(isClimax ? 0.056 : 0.038);
      if (tr.hasAnvil && beatInBar === 0 && bar % 2 === 1) this.playAnvil(0.052);
    } else if (groove === 'apocalypse') {
      // Chaos Descent relentless double-time war pulse
      if (beatInBar === 0 || beatInBar === 2) {
        this.playTimpani(beatInBar === 0 ? chord.bass : chord.bass * 1.5, isClimax ? 0.16 : 0.12);
      }
      if (beatInBar === 1 || beatInBar === 3) {
        this.playSnare(isClimax ? 0.055 : 0.038);
      }
      if (beatInBar === 0 && bar % 2 === 1) this.playAnvil(0.056);
    } else {
      if (tr.hasTimpani) {
        if (beatInBar === 0 && (section >= 1 || isHighEnergy)) {
          this.playTimpani(chord.bass, isClimax ? 0.155 : 0.105);
        } else if (isHighEnergy && beatInBar === 2) {
          this.playTimpani(chord.bass * 1.5, isClimax ? 0.095 : 0.065);
        }
      }
      if (tr.hasSnare && (isClimax || isHighEnergy)) {
        if (beatInBar === 2 || (isClimax && beatInBar === 3 && bar % 2 === 1)) {
          this.playSnare(isClimax ? 0.058 : 0.038);
        }
      }
      if (tr.hasAnvil && beatInBar === 0 && bar % 2 === 1 && section >= 1) {
        this.playAnvil(0.05);
      }
    }

      this.stepIdx = (this.stepIdx + 1) % 64;
    } catch {
      // Never let a transient Web Audio glitch kill the orchestral loop
    }
  }

  // ═══════════════════════════════════════════════════════════════════
  //  DRAMATIC FANTASY ORCHESTRAL SFX (Layered + Concert Hall Reverb)
  // ═══════════════════════════════════════════════════════════════════

  private sfxSend(node: AudioNode, reverbAmt = 0.22) {
    if (!this.sfxBus) return;
    node.connect(this.sfxBus);
    if (this.reverbNode && reverbAmt > 0) {
      const send = this.ctx!.createGain();
      send.gain.value = reverbAmt;
      node.connect(send);
      send.connect(this.reverbNode);
    }
  }

  public playHit(isCrit = false) {
    if (!this.enabled) return;
    const ctx = this.ensureCtx();
    if (!ctx || !this.sfxBus) return;
    const now = ctx.currentTime;

    // Punchy low body impact
    const sub = ctx.createOscillator();
    const sg = ctx.createGain();
    sub.type = isCrit ? 'sawtooth' : 'triangle';
    sub.frequency.setValueAtTime(isCrit ? 260 : 185, now);
    sub.frequency.exponentialRampToValueAtTime(52, now + 0.12);
    sg.gain.setValueAtTime(isCrit ? 0.22 : 0.14, now);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    sub.connect(sg);
    this.sfxSend(sg, isCrit ? 0.28 : 0.12);
    sub.start(now);
    sub.stop(now + 0.16);

    // Metallic steel transient on crits
    if (isCrit && this.noiseBuffer) {
      const src = ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 2600;
      const ng = ctx.createGain();
      ng.gain.setValueAtTime(0.14, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
      src.connect(bp);
      bp.connect(ng);
      this.sfxSend(ng, 0.3);
      src.start(now);
      src.stop(now + 0.11);

      // Harmonic ring accent
      const chime = ctx.createOscillator();
      const cg = ctx.createGain();
      chime.type = 'sine';
      chime.frequency.setValueAtTime(1174.66, now);
      chime.frequency.exponentialRampToValueAtTime(880, now + 0.16);
      cg.gain.setValueAtTime(0.09, now);
      cg.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      chime.connect(cg);
      this.sfxSend(cg, 0.36);
      chime.start(now);
      chime.stop(now + 0.2);
    }
  }

  public playSkill(type: string = 'attack') {
    if (!this.enabled) return;
    const ctx = this.ensureCtx();
    if (!ctx || !this.sfxBus) return;
    const now = ctx.currentTime;

    const chord =
      type === 'heal'
        ? [523.25, 659.25, 783.99, 1046.5]
        : type === 'buff'
        ? [392.0, 493.88, 587.33, 783.99]
        : [293.66, 440.0, 587.33];

    chord.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type === 'heal' ? 'sine' : 'sawtooth';
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(type === 'heal' ? 3200 : 2100, now + i * 0.045);
      osc.frequency.setValueAtTime(f, now + i * 0.045);
      gain.gain.setValueAtTime(0.0001, now + i * 0.045);
      gain.gain.linearRampToValueAtTime(type === 'heal' ? 0.085 : 0.075, now + i * 0.045 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.045 + 0.36);
      osc.connect(lp);
      lp.connect(gain);
      this.sfxSend(gain, 0.34);
      osc.start(now + i * 0.045);
      osc.stop(now + i * 0.045 + 0.4);
    });
  }

  public playUltimate() {
    if (!this.enabled) return;
    const ctx = this.ensureCtx();
    if (!ctx || !this.sfxBus) return;
    const now = ctx.currentTime;

    // Orchestral brass + timpani impact swell
    [146.83, 293.66, 440.0, 587.33, 880.0].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(600, now);
      lp.frequency.exponentialRampToValueAtTime(3400, now + 0.35);
      const gain = ctx.createGain();
      osc.type = i === 0 ? 'triangle' : 'sawtooth';
      osc.frequency.setValueAtTime(f, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.09, now + 0.08);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.92);
      osc.connect(lp);
      lp.connect(gain);
      this.sfxSend(gain, 0.55);
      osc.start(now);
      osc.stop(now + 0.96);
    });
    this.playHit(true);
  }

  public playUpgrade() {
    if (!this.enabled) return;
    const ctx = this.ensureCtx();
    if (!ctx || !this.sfxBus) return;
    const now = ctx.currentTime;

    // Shimmering RPG forge fanfare chord
    [440, 554.37, 659.25, 880, 1108.73].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i < 3 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.055);
      gain.gain.setValueAtTime(0.0001, now + i * 0.055);
      gain.gain.linearRampToValueAtTime(0.1, now + i * 0.055 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.055 + 0.44);
      osc.connect(gain);
      this.sfxSend(gain, 0.42);
      osc.start(now + i * 0.055);
      osc.stop(now + i * 0.055 + 0.48);
    });
  }

  public playForge() {
    if (!this.enabled) return;
    const ctx = this.ensureCtx();
    if (!ctx || !this.sfxBus) return;
    const now = ctx.currentTime;

    // Hammer strike on anvil followed by radiant chord
    [1320, 2642, 3960].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now);
      gain.gain.setValueAtTime(0.085 / (i + 1), now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.36);
      osc.connect(gain);
      this.sfxSend(gain, 0.45);
      osc.start(now);
      osc.stop(now + 0.4);
    });
    this.playUpgrade();
  }

  public playStaggerBreak() {
    if (!this.enabled) return;
    const ctx = this.ensureCtx();
    if (!ctx || !this.sfxBus) return;
    const now = ctx.currentTime;

    // Thunderous sub drop + shattering glass chimes
    const boom = ctx.createOscillator();
    const bg = ctx.createGain();
    boom.type = 'sine';
    boom.frequency.setValueAtTime(160, now);
    boom.frequency.exponentialRampToValueAtTime(38, now + 0.42);
    bg.gain.setValueAtTime(0.28, now);
    bg.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
    boom.connect(bg);
    this.sfxSend(bg, 0.48);
    boom.start(now);
    boom.stop(now + 0.52);

    [1046.5, 1318.5, 1567.98].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, now + i * 0.04);
      gain.gain.setValueAtTime(0.09, now + i * 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.04 + 0.35);
      osc.connect(gain);
      this.sfxSend(gain, 0.5);
      osc.start(now + i * 0.04);
      osc.stop(now + i * 0.04 + 0.38);
    });
  }

  public playGuardParry() {
    if (!this.enabled) return;
    const ctx = this.ensureCtx();
    if (!ctx || !this.sfxBus) return;
    const now = ctx.currentTime;

    // Resonant shield ring / sword clash
    [784, 1568, 2349].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 0.96, now + 0.28);
      gain.gain.setValueAtTime(0.11 / (i + 1), now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.3);
      osc.connect(gain);
      this.sfxSend(gain, 0.46);
      osc.start(now);
      osc.stop(now + 0.34);
    });
  }

  public playComboProc() {
    if (!this.enabled) return;
    const ctx = this.ensureCtx();
    if (!ctx || !this.sfxBus) return;
    const now = ctx.currentTime;

    [587.33, 880, 1174.66].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.04);
      gain.gain.setValueAtTime(0.085, now + i * 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.04 + 0.22);
      osc.connect(gain);
      this.sfxSend(gain, 0.35);
      osc.start(now + i * 0.04);
      osc.stop(now + i * 0.04 + 0.26);
    });
  }

  public playHeal() {
    if (!this.enabled) return;
    const ctx = this.ensureCtx();
    if (!ctx || !this.sfxBus) return;
    const now = ctx.currentTime;

    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.05);
      gain.gain.setValueAtTime(0.075, now + i * 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.05 + 0.36);
      osc.connect(gain);
      this.sfxSend(gain, 0.45);
      osc.start(now + i * 0.05);
      osc.stop(now + i * 0.05 + 0.4);
    });
  }

  public playCoin() {
    if (!this.enabled) return;
    const ctx = this.ensureCtx();
    if (!ctx || !this.sfxBus) return;
    const now = ctx.currentTime;

    [987.77, 1318.5].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, now + i * 0.05);
      gain.gain.setValueAtTime(0.07, now + i * 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.05 + 0.18);
      osc.connect(gain);
      this.sfxSend(gain, 0.28);
      osc.start(now + i * 0.05);
      osc.stop(now + i * 0.05 + 0.22);
    });
  }

  public playChestFanfare() {
    if (!this.enabled) return;
    const ctx = this.ensureCtx();
    if (!ctx || !this.sfxBus) return;
    const now = ctx.currentTime;

    // Grand orchestral loot fanfare (strings + harp + chime)
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = i < 2 ? 'sawtooth' : 'triangle';
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 2800;
      osc.frequency.setValueAtTime(f, now + i * 0.068);
      gain.gain.setValueAtTime(0.0001, now + i * 0.068);
      gain.gain.linearRampToValueAtTime(0.095, now + i * 0.068 + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.068 + 0.52);
      osc.connect(lp);
      lp.connect(gain);
      this.sfxSend(gain, 0.52);
      osc.start(now + i * 0.068);
      osc.stop(now + i * 0.068 + 0.56);
    });
  }

  public playEggCrack(intensity = 1) {
    if (!this.enabled) return;
    const ctx = this.ensureCtx();
    if (!ctx || !this.sfxBus) return;
    const now = ctx.currentTime;

    // Crisp dry shell tap + tiny high tick
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    const baseFreq = 260 + intensity * 120;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.05);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain);
    this.sfxSend(gain, 0.08);
    osc.start(now);
    osc.stop(now + 0.065);

    const tick = ctx.createOscillator();
    const tg = ctx.createGain();
    tick.type = 'triangle';
    tick.frequency.setValueAtTime(1100 + intensity * 280, now + 0.008);
    tick.frequency.exponentialRampToValueAtTime(520, now + 0.045);
    tg.gain.setValueAtTime(0.045, now + 0.008);
    tg.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    tick.connect(tg);
    this.sfxSend(tg, 0.06);
    tick.start(now + 0.008);
    tick.stop(now + 0.055);
  }

  public playEggHatch(isBigReward = false) {
    if (!this.enabled) return;
    const ctx = this.ensureCtx();
    if (!ctx || !this.sfxBus) return;
    const now = ctx.currentTime;

    // Pop shell burst
    const pop = ctx.createOscillator();
    const popGain = ctx.createGain();
    pop.type = 'triangle';
    pop.frequency.setValueAtTime(180, now);
    pop.frequency.exponentialRampToValueAtTime(640, now + 0.09);
    popGain.gain.setValueAtTime(0.085, now);
    popGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    pop.connect(popGain);
    this.sfxSend(popGain, 0.18);
    pop.start(now);
    pop.stop(now + 0.15);

    // Bright pixelated hatch arpeggio
    const notes = isBigReward
      ? [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98]
      : [440, 554.37, 659.25, 880];
    notes.forEach((f, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = isBigReward && i >= 3 ? 'triangle' : 'square';
      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = isBigReward ? 3200 : 2200;
      const t = now + 0.05 + i * 0.055;
      osc.frequency.setValueAtTime(f, t);
      gain.gain.setValueAtTime(0.0001, t);
      gain.gain.linearRampToValueAtTime(isBigReward ? 0.075 : 0.05, t + 0.014);
      gain.gain.exponentialRampToValueAtTime(0.001, t + (isBigReward ? 0.42 : 0.24));
      osc.connect(lp);
      lp.connect(gain);
      this.sfxSend(gain, isBigReward ? 0.36 : 0.2);
      osc.start(t);
      osc.stop(t + (isBigReward ? 0.46 : 0.28));
    });
  }

  public playClick() {
    if (!this.enabled) return;
    const ctx = this.ensureCtx();
    if (!ctx || !this.sfxBus) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(410, now + 0.036);
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.044);
    osc.connect(gain);
    this.sfxSend(gain, 0.08);
    osc.start(now);
    osc.stop(now + 0.048);
  }
}

export const sound = new OrchestralSoundEngine();
