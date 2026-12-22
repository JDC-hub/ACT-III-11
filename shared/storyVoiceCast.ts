export type GeminiVoice =
  | 'Achernar'
  | 'Achird'
  | 'Algenib'
  | 'Algieba'
  | 'Alnilam'
  | 'Aoede'
  | 'Autonoe'
  | 'Callirrhoe'
  | 'Charon'
  | 'Despina'
  | 'Enceladus'
  | 'Erinome'
  | 'Fenrir'
  | 'Gacrux'
  | 'Iapetus'
  | 'Kore'
  | 'Laomedeia'
  | 'Leda'
  | 'Orus'
  | 'Puck'
  | 'Pulcherrima'
  | 'Rasalgethi'
  | 'Sadachbia'
  | 'Sadaltager'
  | 'Schedar'
  | 'Sulafat'
  | 'Umbriel'
  | 'Vindemiatrix'
  | 'Zephyr'
  | 'Zubenelgenubi';

export interface StoryVoiceParams {
  speaker: string;
  name: string;
  portrait?: string;
  heroGender?: string;
  expression?: string;
}

export interface StoryVoiceSpec {
  voice: GeminiVoice;
  characterKey: string;
  style: string;
}

export const MAX_VOICE_TEXT_LENGTH = 600;

interface CharacterVoiceProfile {
  voice: GeminiVoice;
  style: string;
}

/**
 * Distinct voice persona assigned to every story portrait / recurring role.
 * Drawn across the full 30-voice Gemini TTS catalog so allies, NPCs,
 * and continent bosses each have an unmistakable vocal identity.
 */
const VOICE_BY_PORTRAIT: Record<string, CharacterVoiceProfile> = {
  // Core cast & narrator
  narrator: {
    voice: 'Rasalgethi',
    style: 'Epic fantasy chronicler narrating an ancient legend, poised resonant pacing',
  },
  vesper: {
    voice: 'Leda',
    style: 'Bright, nimble, expressive young lantern-sprite companion with sparkling curiosity',
  },
  vance: {
    voice: 'Orus',
    style: 'Weathered veteran admiral with calm, steady, commanding military authority',
  },
  rowan: {
    voice: 'Zubenelgenubi',
    style: 'Charming, quick-witted harbor scout with relaxed wry confidence',
  },
  lyra: {
    voice: 'Vindemiatrix',
    style: 'Gentle, compassionate arcane healer speaking with quiet grace and conviction',
  },
  garrik: {
    voice: 'Algenib',
    style: 'Gruff, gravelly master dwarven blacksmith with hearty booming warmth',
  },
  mercer: {
    voice: 'Iapetus',
    style: 'Crisp, dutiful Pelagos naval captain speaking clearly under pressure',
  },
  orlov: {
    voice: 'Sadaltager',
    style: 'Self-important, sharp-tongued harbor magistrate with clipped scholarly poise',
  },

  // Major villains & sovereigns
  malakor: {
    voice: 'Algieba',
    style: 'Smooth, silken, calculating dark envoy dripping with cold theatrical menace',
  },
  nyxor: {
    voice: 'Enceladus',
    style: 'Otherworldly, hushed, breathy cosmic sovereign echoing from beyond the Veil',
  },
  thalassa: {
    voice: 'Despina',
    style: 'Regal, hypnotic oceanic sovereign speaking with fluid chilling composure',
  },
  pyra: {
    voice: 'Pulcherrima',
    style: 'Fierce, assertive fire general projecting razor-sharp blazing authority',
  },
  zephyria: {
    voice: 'Aoede',
    style: 'Aloof, majestic sovereign of the gale with sweeping aristocratic poise',
  },

  // Prologue, Act I, Act II & Act III bosses
  siegebreaker: {
    voice: 'Charon',
    style: 'Colossal, dread-filled siege warlord booming slowly with crushing weight',
  },
  valkor: {
    voice: 'Fenrir',
    style: 'Volatile, blustering warlord barking orders with fierce reckless energy',
  },
  strait_breaker: {
    voice: 'Umbriel',
    style: 'Rough, swaggering mercenary bruiser taunting enemies with casual grit',
  },
  stone_marshal: {
    voice: 'Alnilam',
    style: 'Ironclad citadel marshal delivering clipped, unyielding battlefield judgment',
  },
  ironvein_warden: {
    voice: 'Schedar',
    style: 'Cold, relentless deep-mine warden speaking in even metallic cadence',
  },
  sunforge_archon: {
    voice: 'Gacrux',
    style: 'Ancient, weathered crucible guardian with textured ember-deep gravity',
  },
  bramok: {
    voice: 'Charon',
    style: 'Mountainous primordial earth titan rumbling like shifting tectonic stone',
  },
  tide_harbor_captain: {
    voice: 'Achird',
    style: 'Boisterous, rough-voiced sky-dock captain shouting with salty swagger',
  },
  stormtalon_raider: {
    voice: 'Sadachbia',
    style: 'Reckless, sharp-voiced sky-pirate raider bristling with chaotic grin',
  },
  aether_commander: {
    voice: 'Autonoe',
    style: 'Haughty, crisp high-altitude fleet officer proclaiming royal sky decrees',
  },
  gale_archon: {
    voice: 'Zephyr',
    style: 'Serene, swift wind-pillar guardian speaking with airy razor clarity',
  },
  solaris_praetor: {
    voice: 'Laomedeia',
    style: 'Zealous, radiant dawn-fire knight projecting fiery righteous fervor',
  },
  storm_seraph: {
    voice: 'Erinome',
    style: 'Resonant, imperious lightning herald ringing like thunder from high clouds',
  },
  admiral_vael: {
    voice: 'Sulafat',
    style: 'Commanding, theatrical dread-admiral rallying an armada with bold authority',
  },
};

const EXPRESSION_STYLE_MAP: Record<string, string> = {
  neutral: '',
  angry: 'intense, fierce, forceful',
  fierce: 'intense, fierce, battle-ready',
  shout: 'urgent, loud, dramatic',
  shocked: 'startled, breathless, urgent',
  surprised: 'startled, breathless',
  sad: 'sorrowful, quiet, heavy',
  somber: 'grave, quiet, somber',
  worried: 'tense, anxious, hurried',
  happy: 'warm, relieved, uplifting',
  smile: 'warm, assured, friendly',
  smirk: 'confident, sly, mocking',
  determined: 'firm, resolute, heroic',
  resolve: 'firm, resolute, heroic',
  grim: 'dark, ominous, low',
};

export function normalizeStoryVoiceText(rawText: string): string {
  return rawText.trim().replace(/\s+/g, ' ').slice(0, MAX_VOICE_TEXT_LENGTH);
}

export function resolveStoryVoiceSpec(params: StoryVoiceParams): StoryVoiceSpec {
  const speaker = (params.speaker ?? 'narrator').toLowerCase();
  const name = (params.name ?? '').toLowerCase();
  const portrait = (params.portrait ?? '').toLowerCase();
  const isHeroGirl = params.heroGender === 'girl';

  let characterKey = portrait || speaker;
  let profile: CharacterVoiceProfile | undefined;

  if (speaker === 'hero' || portrait === 'hero') {
    characterKey = isHeroGirl ? 'hero_girl' : 'hero_boy';
    profile = isHeroGirl
      ? {
          voice: 'Kore',
          style: 'Courageous, determined young heroine leading a fantasy vanguard',
        }
      : {
          voice: 'Puck',
          style: 'Courageous, earnest young hero leading a fantasy vanguard',
        };
  } else if (portrait && VOICE_BY_PORTRAIT[portrait]) {
    profile = VOICE_BY_PORTRAIT[portrait];
  } else if (speaker && VOICE_BY_PORTRAIT[speaker]) {
    characterKey = speaker;
    profile = VOICE_BY_PORTRAIT[speaker];
  } else if (name.includes('orlov')) {
    characterKey = 'orlov';
    profile = VOICE_BY_PORTRAIT.orlov;
  } else if (name.includes('mercer')) {
    characterKey = 'mercer';
    profile = VOICE_BY_PORTRAIT.mercer;
  } else if (name.includes('vael')) {
    characterKey = 'admiral_vael';
    profile = VOICE_BY_PORTRAIT.admiral_vael;
  } else if (name.includes('bramok')) {
    characterKey = 'bramok';
    profile = VOICE_BY_PORTRAIT.bramok;
  } else if (name.includes('zephyria')) {
    characterKey = 'zephyria';
    profile = VOICE_BY_PORTRAIT.zephyria;
  } else if (name.includes('nyxor')) {
    characterKey = 'nyxor';
    profile = VOICE_BY_PORTRAIT.nyxor;
  } else if (name.includes('malakor')) {
    characterKey = 'malakor';
    profile = VOICE_BY_PORTRAIT.malakor;
  } else if (name.includes('thalassa')) {
    characterKey = 'thalassa';
    profile = VOICE_BY_PORTRAIT.thalassa;
  } else if (name.includes('pyra')) {
    characterKey = 'pyra';
    profile = VOICE_BY_PORTRAIT.pyra;
  } else if (speaker === 'npc') {
    const isFemale =
      name.includes('lady') || name.includes('sister') || name.includes('queen');
    characterKey = isFemale ? 'npc_f' : 'npc_m';
    profile = isFemale
      ? {
          voice: 'Callirrhoe',
          style: 'Warm, grounded townsperson speaking earnestly',
        }
      : {
          voice: 'Achird',
          style: 'Seasoned townsperson speaking earnestly',
        };
  } else {
    profile = VOICE_BY_PORTRAIT.narrator;
  }

  const exprMod = params.expression
    ? EXPRESSION_STYLE_MAP[params.expression.toLowerCase()] ?? ''
    : '';

  return {
    voice: profile.voice,
    characterKey,
    style: exprMod ? `${profile.style}; tone: ${exprMod}` : profile.style,
  };
}

/**
 * Deterministic pure-JS 64-bit hash (works identically in Node and browser).
 * Produces stable filenames for pre-baked voice files and manifest lookups.
 */
function fnv64Hex(input: string): string {
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < input.length; i++) {
    const c = input.charCodeAt(i);
    h1 ^= c;
    h1 = Math.imul(h1, 0x01000193);
    h2 ^= c + ((i & 0xff) << 1);
    h2 = Math.imul(h2, 0x85ebca6b);
  }
  h1 ^= h2 >>> 16;
  h1 = Math.imul(h1, 0xc2b2ae35);
  h2 ^= h1 >>> 13;
  h2 = Math.imul(h2, 0x27d4eb2f);
  const a = (h1 >>> 0).toString(16).padStart(8, '0');
  const b = (h2 >>> 0).toString(16).padStart(8, '0');
  return `${a}${b}`;
}

export function computeStoryVoiceKey(
  params: StoryVoiceParams & { text: string }
): string {
  const spec = resolveStoryVoiceSpec(params);
  const normalized = normalizeStoryVoiceText(params.text);
  return `${spec.characterKey}_${fnv64Hex(`${spec.voice}|${spec.style}|${normalized}`)}`;
}

export function getVoiceCastSummary(): Array<{ characterKey: string; voice: GeminiVoice }> {
  return Object.entries(VOICE_BY_PORTRAIT).map(([characterKey, cfg]) => ({
    characterKey,
    voice: cfg.voice,
  }));
}
