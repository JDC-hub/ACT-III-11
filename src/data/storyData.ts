import { HeroClassId } from '../types/game';
import { LanternTone } from '../components/GameArt';

export type StoryVignetteId =
  | 'astralis_genesis'
  | 'blight_gate'
  | 'corsair_docks'
  | 'courtyard'
  | 'outskirts'
  | 'lighthouse'
  | 'mistwatch'
  | 'smugglers_cove'
  | 'coral_shrine'
  | 'reef_vaults'
  | 'cathedral'
  | 'frost_spire'
  | 'redhand_keep'
  | 'cinder_harbor'
  | 'drowned_crown'
  | 'abyss_rift'
  | 'storm_wall'
  | 'terra_landing'
  | 'canyon_gorge'
  | 'iron_bastion'
  | 'royal_earth_palace'
  | 'bastion_dawn_vaults'
  | 'cragspire_mines'
  | 'sunforge_foundry'
  | 'split_mesa'
  | 'terravora_dawn'
  | 'maelstrom_breach'
  | 'nyxor_banished'
  | 'aether_landing'
  | 'azure_quay_docks'
  | 'sky_pagoda_spire'
  | 'stormtalon_rock'
  | 'cloudspire_citadel'
  | 'cloudspire_dawn'
  | 'halcyon_crown'
  | 'solaris_citadel'
  | 'tempest_eyrie'
  | 'tempest_armada'
  | 'zephyria_crown'
  | 'aetheris_clear_skies';

export type StorySpeakerId =
  | 'narrator'
  | 'hero'
  | 'vesper'
  | 'vance'
  | 'rowan'
  | 'lyra'
  | 'garrik'
  | 'npc'
  | 'malakor'
  | 'enemy';

export type StoryPortraitId =
  | 'narrator'
  | 'hero'
  | 'vesper'
  | 'vance'
  | 'rowan'
  | 'lyra'
  | 'garrik'
  | 'orlov'
  | 'mercer'
  | 'siegebreaker'
  | 'valkor'
  | 'pyra'
  | 'thalassa'
  | 'malakor'
  | 'dune_reaver'
  | 'strait_breaker'
  | 'stone_marshal'
  | 'ironvein_warden'
  | 'sunforge_archon'
  | 'bramok'
  | 'tide_harbor_captain'
  | 'stormtalon_raider'
  | 'aether_commander'
  | 'gale_archon'
  | 'solaris_praetor'
  | 'storm_seraph'
  | 'admiral_vael'
  | 'zephyria'
  | 'nyxor';

export type StoryExpressionId = 'neutral' | 'tense' | 'injured' | 'smirk';

export type StoryCutsceneFx =
  | 'shake'
  | 'flash_white'
  | 'flash_violet'
  | 'lantern_flicker';

export interface StoryChoiceOption {
  id: string;
  label: string;
  replyLines: StoryDialogueLine[];
}

export interface StoryDialogueLine {
  speaker: StorySpeakerId;
  name: string;
  portrait?: StoryPortraitId;
  rightPortrait?: StoryPortraitId;
  expression?: StoryExpressionId;
  text: string;
  mageText?: string;
  fx?: StoryCutsceneFx;
  choices?: StoryChoiceOption[];
}

export interface StoryBeatDef {
  id: string;
  act: 'prologue' | 'act1' | 'act2' | 'act3';
  kind: 'intro_card' | 'pre_boss' | 'post_boss' | 'interlude';
  title: string;
  subtitle: string;
  vignette: StoryVignetteId;
  lanternTone: LanternTone;
  bossPortraitId?: string;
  enemyName?: string;
  lines: StoryDialogueLine[];
  chronicleTitle: string;
  chronicleSummary: string;
}

export interface BattleBarkDef {
  id: string;
  triggerHpPct?: number;
  speaker: 'vesper' | 'boss';
  name: string;
  lanternTone: LanternTone;
  text: string;
}

export const COMPANION_NAME = 'Vesper';
export const COMPANION_TITLE = 'The Lantern-Warden';

export const STORY_BEATS: StoryBeatDef[] = [
  // ==================== PROLOGUE (GENESIS & VALENPORT · LAST BASTION OF PELAGOS) ====================
  {
    id: 'prologue_0_genesis',
    act: 'prologue',
    kind: 'intro_card',
    title: 'Prologue · Genesis',
    subtitle: 'The Birth of Astralis',
    vignette: 'astralis_genesis',
    lanternTone: 'amber',
    lines: [
      {
        speaker: 'narrator',
        name: 'Chronicle of Astralis',
        portrait: 'narrator',
        fx: 'flash_white',
        text: 'Long before kingdoms rose or oceans sang, an unknown maker wove the twin-born world of Astralis from the starlit void. Above shone the radiant sky of Light, while beneath the world’s mirror in the Upside Down slumbered the realm of Dark.',
      },
      {
        speaker: 'narrator',
        name: 'Chronicle of Astralis',
        portrait: 'narrator',
        text: 'Eons ago, those two primal essences blossomed into many living powers. Light divided into Water, Earth, Air, and Fire across the sunlit realms, while Dark parted in the Upside Down into Blight, Decay, Void, and Ash.',
      },
      {
        speaker: 'narrator',
        name: 'Chronicle of Astralis',
        portrait: 'narrator',
        text: 'In hushed tales, elders whispered myths of an older shadow called Chaos—yet the sunlit kingdoms prospered in peace, and nobody believed those ancient stories were anything more than fireside fables.',
      },
      {
        speaker: 'narrator',
        name: 'Chronicle of Astralis',
        portrait: 'narrator',
        fx: 'shake',
        text: 'Fast forward to the present day: a colossal ocean portal tore open across the central sea—the Umbral Maelstrom. Through its swirling depths poured the forces of Dark, led by the Great Demon King and his dread generals.',
      },
      {
        speaker: 'narrator',
        name: 'Astralis',
        portrait: 'narrator',
        fx: 'lantern_flicker',
        text: 'Realm after realm dimmed beneath the rising tide until Valenport alone kept its harbor beacon burning bright. Raise your banner and step into the light—now you must defend Astralis, hero.',
      },
    ],
    chronicleTitle: 'Prologue · The Birth of Astralis',
    chronicleSummary:
      'An unknown maker shaped Astralis from Light above and Dark in the Upside Down before eons parted them into eight elements—until the Umbral Maelstrom opened in the central sea and unleashed the Great Demon King and his generals.',
  },
  {
    id: 'prologue_1_intro',
    act: 'prologue',
    kind: 'intro_card',
    title: 'Prologue · I',
    subtitle: 'Valenport Inner Circle',
    vignette: 'blight_gate',
    lanternTone: 'amber',
    lines: [
      {
        speaker: 'narrator',
        name: 'Astralis',
        portrait: 'narrator',
        text: 'Six moons have passed since the Umbral Maelstrom opened across the central sea. Out of that starless ocean portal sailed the Great Demon King’s shadow fleets, marching across the sunlit realms of Light.',
      },
      {
        speaker: 'narrator',
        name: 'Pelagos',
        portrait: 'narrator',
        text: 'Pelagos yielded beacon by beacon. Mistwatch dimmed first. Then Reef Trade City. Then Solstice Harbor on the eastern cape. Only one jewel of the republic kept its sea-wards intact and its harbor lanterns ablaze: Valenport.',
      },
      {
        speaker: 'vance',
        name: 'Admiral Vance',
        portrait: 'vance',
        rightPortrait: 'vesper',
        expression: 'tense',
        text: 'The eastern cistern ward gave way ten minutes ago. Those Blight-crawlers bypassed the main gate entirely—they slipped straight up through the marble aqueducts.',
      },
      {
        speaker: 'vesper',
        name: 'Vesper',
        portrait: 'vesper',
        rightPortrait: 'vance',
        expression: 'tense',
        text: 'Clever little shadow-beasts. Magic follows water, and Blight follows the tideways. If we don’t seal the Inner Circle, they’ll overrun the Sanctuary Infirmary before midnight.',
      },
      {
        speaker: 'vance',
        name: 'Admiral Vance',
        portrait: 'vance',
        rightPortrait: 'hero',
        expression: 'tense',
        text: 'I have forty harbor-watch left on this span—stalwart shipwrights and pike-wardens doing their best. Look at me, Vanguard. Do we hold this bridge tonight, or do I signal the galleys to evacuate the square?',
        choices: [
          {
            id: 'p1_resolute',
            label: 'No one boards an evacuation boat tonight. Form the watch behind the marble pillars and let me take the vanguard.',
            replyLines: [
              {
                speaker: 'vance',
                name: 'Admiral Vance',
                portrait: 'vance',
                rightPortrait: 'hero',
                expression: 'neutral',
                text: 'Now that is a commander’s answer. Hold the bridge, and keep them off the Sanctuary stairs.',
              },
            ],
          },
          {
            id: 'p1_pragmatic',
            label: 'Bar the infirmary’s oak doors first. Hold the span long enough to guide the townsfolk safely up to the citadel keep.',
            replyLines: [
              {
                speaker: 'vance',
                name: 'Admiral Vance',
                portrait: 'vance',
                rightPortrait: 'hero',
                expression: 'neutral',
                text: 'Wise thinking. Safe townsfolk mean a stronger tomorrow. I’ll rally the escort teams while you break their vanguard.',
              },
            ],
          },
          {
            id: 'p1_blunt',
            label: 'Forty stout hearts is forty more than Mistwatch had. Raise the signal torches and guard the arch.',
            replyLines: [
              {
                speaker: 'vesper',
                name: 'Vesper',
                portrait: 'vesper',
                rightPortrait: 'hero',
                expression: 'smirk',
                text: 'Careful, Admiral—hand them a bright flame and they’ll light up half the guild quarter. Come on, Vanguard. Let’s sweep the bridge.',
              },
            ],
          },
        ],
      },
      {
        speaker: 'vesper',
        name: 'Vesper',
        portrait: 'vesper',
        rightPortrait: 'hero',
        expression: 'tense',
        fx: 'shake',
        text: 'Keep your eyes on the canal grates. Shadow-packs spring from the mist before you ever hear their footsteps.',
      },
    ],
    chronicleTitle: 'Prologue I · The Umbral Maelstrom & Last Bastion',
    chronicleSummary:
      'Six moons after the Umbral Maelstrom opened across the central sea, Valenport stood as the last unbroken beacon in Pelagos while Blight creatures crept up through the Inner Circle cisterns.',
  },
  {
    id: 'prologue_2_market',
    act: 'prologue',
    kind: 'pre_boss',
    title: 'Prologue · II',
    subtitle: 'Betrayal in the Guild Market',
    vignette: 'corsair_docks',
    lanternTone: 'amber',
    lines: [
      {
        speaker: 'rowan',
        name: 'Rowan Hale',
        portrait: 'rowan',
        rightPortrait: 'orlov',
        expression: 'smirk',
        text: 'Easy now, Factor Orlov. Wouldn’t want you spraining a wrist hauling the Republic’s guild coffers off by yourself.',
      },
      {
        speaker: 'npc',
        name: 'Factor Orlov',
        portrait: 'orlov',
        rightPortrait: 'rowan',
        expression: 'tense',
        text: 'Keep back! You’re a harbor rogue, Hale! Nobody commissioned you to patrol the Grand Exchange!',
      },
      {
        speaker: 'rowan',
        name: 'Rowan Hale',
        portrait: 'rowan',
        rightPortrait: 'hero',
        expression: 'neutral',
        text: 'Can’t pick a pocket in a sunken market, can I? Found your mischief-maker, Vanguard. While your defenders held the bridge, our esteemed merchant quietly unlocked the canal ward-gate for the Black-Sail Corsairs.',
      },
      {
        speaker: 'vesper',
        name: 'Vesper',
        portrait: 'vesper',
        rightPortrait: 'orlov',
        expression: 'tense',
        text: 'Look closely at him. He isn’t even frightened of the shadow-beasts outside. Who hired you, Orlov? Demon raiders don’t mint Pelagos silver.',
      },
      {
        speaker: 'npc',
        name: 'Factor Orlov',
        portrait: 'orlov',
        rightPortrait: 'vesper',
        expression: 'injured',
        text: 'It wasn’t a demon! A tall traveler in a slate-grey cloak slipped into the Exchange three nights ago before the blockade closed. Paid in gleaming star-silver and promised my household safe passage east if I left the water-gate unwarded!',
      },
      {
        speaker: 'hero',
        name: 'You',
        portrait: 'hero',
        rightPortrait: 'orlov',
        expression: 'tense',
        text: 'More Corsair skiffs are gliding under the arch. Decide what to do with Orlov fast.',
        choices: [
          {
            id: 'p2_interrogate',
            label: 'Who was the traveler in the grey cloak? Did he wear a guild signet? Speak quickly.',
            replyLines: [
              {
                speaker: 'npc',
                name: 'Factor Orlov',
                portrait: 'orlov',
                rightPortrait: 'hero',
                expression: 'tense',
                text: 'No house signet! Only a cracked porcelain half-mask tucked at his sash, and eyes cold as winter slate. That is everything I saw!',
              },
            ],
          },
          {
            id: 'p2_mercy',
            label: 'Set the chest down and wait inside the watch-hall. We’ll settle accounts properly once the harbor is safe.',
            replyLines: [
              {
                speaker: 'rowan',
                name: 'Rowan Hale',
                portrait: 'rowan',
                rightPortrait: 'hero',
                expression: 'smirk',
                text: 'Fairer than he deserves. Just don’t be shocked if he slips out a side window before dawn.',
              },
            ],
          },
          {
            id: 'p2_cold',
            label: 'Rowan, lock him inside the dry strongroom with the empty ledger crates until the city watch relieves us.',
            replyLines: [
              {
                speaker: 'npc',
                name: 'Factor Orlov',
                portrait: 'orlov',
                rightPortrait: 'rowan',
                expression: 'injured',
                text: 'Wait—you’re locking me in the counting vault?!',
              },
              {
                speaker: 'rowan',
                name: 'Rowan Hale',
                portrait: 'rowan',
                rightPortrait: 'orlov',
                expression: 'smirk',
                text: 'Cheer up, Factor. Best locks in Valenport—you’ll have plenty of quiet time to tally your mistakes.',
              },
            ],
          },
        ],
      },
      {
        speaker: 'vesper',
        name: 'Vesper',
        portrait: 'vesper',
        rightPortrait: 'hero',
        expression: 'tense',
        text: 'A white half-mask? Could just be a high-seas masquerade trick. Push the Corsairs back before they reach the upper plazas!',
      },
    ],
    chronicleTitle: 'Prologue II · Betrayal in the Guild Market',
    chronicleSummary:
      'In the flooded Valenport Market, Rowan Hale caught Guild Factor Orlov unlocking the canal gate for Black-Sail Corsairs, revealing a masked stranger in a grey cloak had bribed him in silver.',
  },
  {
    id: 'prologue_3_courtyard',
    act: 'prologue',
    kind: 'pre_boss',
    title: 'Prologue · III',
    subtitle: 'The Flooded Courtyard',
    vignette: 'courtyard',
    lanternTone: 'amber',
    lines: [
      {
        speaker: 'garrik',
        name: 'Garrik Stonebrow',
        portrait: 'garrik',
        rightPortrait: 'lyra',
        expression: 'tense',
        text: 'Flaky stuff, Pelagos marble! Gleams lovely in the morning sun, then splits like dry biscuit the moment you brace a barricade with it. Heave together, lads—hold that arch!',
      },
      {
        speaker: 'lyra',
        name: 'Sister Lyra',
        portrait: 'lyra',
        rightPortrait: 'hero',
        expression: 'injured',
        text: 'Bless the Light, you made it. The courtyard fountain surged with dark mist from below. Each time we drive the Blight-packs back, more emerge—and the great bell tower is still cut off.',
      },
      {
        speaker: 'vesper',
        name: 'Vesper',
        portrait: 'vesper',
        rightPortrait: 'lyra',
        expression: 'neutral',
        text: 'Why does the bell matter so urgently right now?',
      },
      {
        speaker: 'lyra',
        name: 'Sister Lyra',
        portrait: 'lyra',
        rightPortrait: 'vesper',
        expression: 'tense',
        text: 'Because the seawall garrison fears the inner city has fallen! Look at the dark mist drifting above the spires. If that golden bell doesn’t ring out before the next tide, Admiral Vance’s outer line may lose heart and retreat!',
      },
      {
        speaker: 'garrik',
        name: 'Garrik Stonebrow',
        portrait: 'garrik',
        rightPortrait: 'hero',
        expression: 'tense',
        fx: 'shake',
        text: 'Well, this oak door has about ten heartbeats of strength left in it. Hope you brought keen steel and steady boots, friend!',
        choices: [
          {
            id: 'p3_civilians',
            label: 'Sister Lyra, shelter everyone beneath the sanctuary arches. I’ll clear the plaza and ring that bell myself.',
            replyLines: [
              {
                speaker: 'lyra',
                name: 'Sister Lyra',
                portrait: 'lyra',
                rightPortrait: 'hero',
                expression: 'tense',
                text: 'May the tides shield you. Don’t let that chilling shadow-spray cling to your cloak—stay close to Vesper’s lantern light.',
              },
            ],
          },
          {
            id: 'p3_garrik',
            label: 'Garrik, once we sweep them off the fountain, seal that conduit with masonry. We’re not fighting the same breach twice.',
            replyLines: [
              {
                speaker: 'garrik',
                name: 'Garrik Stonebrow',
                portrait: 'garrik',
                rightPortrait: 'hero',
                expression: 'smirk',
                text: 'Ha! Now you’re speaking proper Terravoran! Clear me thirty paces and I’ll seal that pipe beneath three tons of carved marble!',
              },
            ],
          },
          {
            id: 'p3_vesper',
            label: 'Vesper, keep your lantern shining over the mist. Let nothing slip past the sanctuary steps.',
            replyLines: [
              {
                speaker: 'vesper',
                name: 'Vesper',
                portrait: 'vesper',
                rightPortrait: 'hero',
                expression: 'tense',
                text: 'Already lit and watching. Stick close to the flagstones.',
              },
            ],
          },
        ],
      },
    ],
    chronicleTitle: 'Prologue III · Defense of the Courtyard',
    chronicleSummary:
      'Alongside Terravoran mason Garrik Stonebrow and Tide-Seer Lyra Thorne, the Vanguard swept Blight packs from the Grand Courtyard so the city bell could rally the outer seawall.',
  },
  {
    id: 'prologue_4_outskirts',
    act: 'prologue',
    kind: 'pre_boss',
    title: 'Prologue · IV',
    subtitle: 'The Aqueduct Steps',
    vignette: 'outskirts',
    lanternTone: 'amber',
    lines: [
      {
        speaker: 'vesper',
        name: 'Vesper',
        portrait: 'vesper',
        rightPortrait: 'hero',
        expression: 'neutral',
        text: 'Did you hear the ring of that great bell? Sharp as chiming crystal. My order once had seven Lantern-Wardens keeping vigil over Pelagos. Seven. Now it’s just me, and a satchel of star-charts rescued when Reef Trade City fell.',
        choices: [
          {
            id: 'p4_ask',
            label: 'You grew quiet when Orlov mentioned a white half-mask. Is there an old tale behind it?',
            replyLines: [
              {
                speaker: 'vesper',
                name: 'Vesper',
                portrait: 'vesper',
                rightPortrait: 'hero',
                expression: 'tense',
                text: 'Just an old campfire riddle my mentor used to mutter over spiced tea when the winter stars hid. Never mind that now—look down toward the bay.',
              },
            ],
          },
          {
            id: 'p4_care',
            label: 'You’ve been fighting since dusk, Vesper. If your lantern’s flame is fading, tell me now.',
            replyLines: [
              {
                speaker: 'vesper',
                name: 'Vesper',
                portrait: 'vesper',
                rightPortrait: 'hero',
                expression: 'injured',
                text: 'The lantern’s flame is steady—it’s only my heart racing. Look out beyond the breakwater.',
              },
            ],
          },
          {
            id: 'p4_task',
            label: 'Save the riddles for sunrise. Look down at the harbor mouth.',
            replyLines: [
              {
                speaker: 'vesper',
                name: 'Vesper',
                portrait: 'vesper',
                rightPortrait: 'hero',
                expression: 'tense',
                text: 'You’re right. Look out beyond the beacon towers.',
              },
            ],
          },
        ],
      },
      {
        speaker: 'vesper',
        name: 'Vesper',
        portrait: 'vesper',
        rightPortrait: 'hero',
        expression: 'tense',
        text: 'That is no ordinary Corsair longboat. Look at the prow—icy azure fire gliding silently across the waves. It’s bearing straight toward the Golden Horn sea-chain!',
      },
      {
        speaker: 'vesper',
        name: 'Vesper',
        portrait: 'vesper',
        rightPortrait: 'hero',
        expression: 'tense',
        text: 'If that dreadnought snaps the harbor chain, the entire armada behind it sweeps straight into Valenport Bay. Down the aqueduct steps!',
      },
    ],
    chronicleTitle: 'Prologue IV · Clash on the Aqueduct Steps',
    chronicleSummary:
      'From the Aqueduct parapet, Vesper spotted an enchanted black dreadnought gliding silently through the mist toward Valenport’s harbor chain.',
  },
  {
    id: 'prologue_5_port_pre',
    act: 'prologue',
    kind: 'pre_boss',
    title: 'Prologue · V',
    subtitle: 'The Golden Horn Sea-Chain',
    vignette: 'lighthouse',
    lanternTone: 'cyan',
    bossPortraitId: 'siegebreaker',
    enemyName: 'The Siegebreaker',
    lines: [
      {
        speaker: 'enemy',
        name: 'The Siegebreaker',
        portrait: 'siegebreaker',
        rightPortrait: 'vance',
        expression: 'smirk',
        fx: 'shake',
        text: 'Behold your last little harbor! Mistwatch’s beacons bowed in an hour! Reef Trade City surrendered its canals to the frost! Do you truly think one stubborn spire of merchants can withstand the Demon King’s tide?',
      },
      {
        speaker: 'vance',
        name: 'Admiral Vance',
        portrait: 'vance',
        rightPortrait: 'siegebreaker',
        expression: 'injured',
        text: 'Hold the capstan! Nobody drops the sea-chain! Vanguard, leap aboard that ironclad and drive the Siegebreaker off our gates!',
      },
      {
        speaker: 'enemy',
        name: 'The Siegebreaker',
        portrait: 'siegebreaker',
        rightPortrait: 'hero',
        expression: 'tense',
        text: 'Sound the war-ram! Let the last lantern in Pelagos flicker out!',
        choices: [
          {
            id: 'p5_defy',
            label: 'You claim half a continent, yet you’re still halted outside one harbor wall. Step down from that prow.',
            replyLines: [
              {
                speaker: 'enemy',
                name: 'The Siegebreaker',
                portrait: 'siegebreaker',
                rightPortrait: 'hero',
                expression: 'tense',
                text: 'Bold words from a coastal defender! Step onto my deck and taste true abyssal steel!',
              },
            ],
          },
          {
            id: 'p5_vance',
            label: 'Fall back behind the parapet, Admiral! We’re taking the duel straight onto their deck!',
            replyLines: [
              {
                speaker: 'vance',
                name: 'Admiral Vance',
                portrait: 'vance',
                rightPortrait: 'hero',
                expression: 'injured',
                text: 'Strike true and shatter his sea-ram! My crew will keep the chain drawn taut!',
              },
            ],
          },
        ],
      },
    ],
    chronicleTitle: 'Prologue V · The Siegebreaker at the Golden Horn',
    chronicleSummary:
      'Holding firm at the chain winch despite his wounds, Admiral Vance kept the harbor gate sealed while the Vanguard boarded The Siegebreaker’s black dreadnought.',
  },
  {
    id: 'prologue_5_port_post',
    act: 'prologue',
    kind: 'post_boss',
    title: 'Prologue · VI',
    subtitle: 'Dawn Over Valenport',
    vignette: 'storm_wall',
    lanternTone: 'amber',
    lines: [
      {
        speaker: 'vance',
        name: 'Admiral Vance',
        portrait: 'vance',
        rightPortrait: 'hero',
        expression: 'injured',
        text: 'The seawalls bear deep scars, and half our supply barges sank in the bay. Yet look up at the Campanile—Valenport’s golden banner still catches the dawn!',
      },
      {
        speaker: 'rowan',
        name: 'Rowan Hale',
        portrait: 'rowan',
        rightPortrait: 'vance',
        expression: 'neutral',
        text: 'Hate to cloud a fine sunrise, Admiral, but winning one siege won’t fill the granaries. While the Demon Army occupies Mistwatch, Reedford, and Solstice Harbor, Valenport stays bottled up behind its own gates.',
      },
      {
        speaker: 'garrik',
        name: 'Garrik Stonebrow',
        portrait: 'garrik',
        rightPortrait: 'rowan',
        expression: 'neutral',
        text: 'The rogue speaks truth. My folk in Terravora haven’t sighted a Pelagos merchant caravel in four moons. Either we reopen the eastern sea lanes, or both realms stay cut off behind storm and iron.',
      },
      {
        speaker: 'lyra',
        name: 'Sister Lyra',
        portrait: 'lyra',
        rightPortrait: 'vesper',
        expression: 'tense',
        text: 'And there is an odd enchantment creeping down from the north. The river frost isn’t melting naturally—it hums with a cold, unnatural shimmer.',
      },
      {
        speaker: 'vance',
        name: 'Admiral Vance',
        portrait: 'vance',
        rightPortrait: 'hero',
        expression: 'neutral',
        text: 'Valenport’s wards are steady again. I’m chartering every seaworthy skiff, spare blade, and provision crate we have to launch a counter-expedition. You led us through tonight’s storm—will you carry our banner across Pelagos?',
        choices: [
          {
            id: 'p6_lead',
            label: 'Ready the sea-charts and gather the willing. We reclaim Mistwatch first and march clear to Solstice Harbor.',
            replyLines: [
              {
                speaker: 'vance',
                name: 'Admiral Vance',
                portrait: 'vance',
                rightPortrait: 'hero',
                expression: 'neutral',
                text: 'That courage is why Valenport still stands. Rowan knows the hidden coves, and Vesper reads the dark. Win back every league!',
              },
            ],
          },
          {
            id: 'p6_odds',
            label: 'We fought hard to hold one port city. How does one expedition reclaim a whole island republic?',
            replyLines: [
              {
                speaker: 'vance',
                name: 'Admiral Vance',
                portrait: 'vance',
                rightPortrait: 'hero',
                expression: 'neutral',
                text: 'Island by island, beacon by beacon. The Demon Army scattered its garrisons thinking Valenport would yield at once. Strike their outposts before their Generals unite.',
              },
            ],
          },
          {
            id: 'p6_traitor',
            label: 'I’ll lead the march. Meanwhile, investigate whether anyone else on the Merchant Council dealt with that grey-cloaked stranger.',
            replyLines: [
              {
                speaker: 'vance',
                name: 'Admiral Vance',
                portrait: 'vance',
                rightPortrait: 'hero',
                expression: 'tense',
                text: 'You have my solemn word. Any conspirator trading away Valenport’s safety will answer before the Admiralty Court at sunrise.',
              },
            ],
          },
        ],
      },
      {
        speaker: 'vesper',
        name: 'Vesper',
        portrait: 'vesper',
        rightPortrait: 'hero',
        expression: 'tense',
        text: 'Keep one mystery in mind as we sail north. Sea-monsters bash down gates; they don’t pay guild factors in silver coins. Someone with a deeper design is already moving across Pelagos.',
      },
    ],
    chronicleTitle: 'Prologue VI · Victory at Valenport',
    chronicleSummary:
      'Repelling The Siegebreaker preserved Valenport’s harbor beacons. With dawn rising over the seawalls, Admiral Vance commissioned a grand expedition to liberate Pelagos.',
  },

  // ==================== ACT I · PELAGOS (LIBERATION & THE SURFACE CRACK) ====================
  {
    id: 'act1_i1_intro',
    act: 'act1',
    kind: 'intro_card',
    title: 'Act I · Chapter 1',
    subtitle: 'Mistwatch Causeway',
    vignette: 'mistwatch',
    lanternTone: 'cyan',
    lines: [
      {
        speaker: 'rowan',
        name: 'Rowan Hale',
        portrait: 'rowan',
        rightPortrait: 'lyra',
        expression: 'tense',
        text: 'Used to be forty fisherfolk families living brightly here—warm tavern fiddles, spiced silver-eel, awful harbor cider. Now look at it: shuttered cottages and Corsair banners snapping over the lighthouse pier.',
      },
      {
        speaker: 'lyra',
        name: 'Sister Lyra',
        portrait: 'lyra',
        rightPortrait: 'rowan',
        expression: 'injured',
        text: 'Look at the tide-mark along the pilings. Dark enchanted brine glowing faintly indigo—even the sea-birds wheel high above without landing.',
      },
      {
        speaker: 'vesper',
        name: 'Vesper',
        portrait: 'vesper',
        rightPortrait: 'hero',
        expression: 'tense',
        text: 'They turned Mistwatch into a staging quay for coastal raids. Reclaim the watchtower here, and we reopen the western road toward Smuggler’s Cove and Reef Trade City.',
        choices: [
          {
            id: 'a1_fast',
            label: 'Strike the watchtower swiftly before they light their signal brazier.',
            replyLines: [
              {
                speaker: 'rowan',
                name: 'Rowan Hale',
                portrait: 'rowan',
                rightPortrait: 'hero',
                expression: 'smirk',
                text: 'Music to my ears. Fewer alarm horns, fewer reinforcements.',
              },
            ],
          },
          {
            id: 'a1_survivors',
            label: 'Rowan, check the sheltered cellars while we draw their guards onto the causeway. Guide any townsfolk clear.',
            replyLines: [
              {
                speaker: 'rowan',
                name: 'Rowan Hale',
                portrait: 'rowan',
                rightPortrait: 'hero',
                expression: 'smirk',
                text: 'Always the gallant Vanguard. Try not to let them knock your helmet off before I get back.',
              },
            ],
          },
        ],
      },
    ],
    chronicleTitle: 'Act I · Mistwatch Causeway',
    chronicleSummary:
      'Marching beyond Valenport’s gates, the expedition reached Mistwatch’s mist-cloaked docks to break the western blockade.',
  },
  {
    id: 'act1_smugglers_cove',
    act: 'act1',
    kind: 'interlude',
    title: 'Act I · Chapter 1',
    subtitle: 'Smuggler’s Cove',
    vignette: 'smugglers_cove',
    lanternTone: 'amber',
    lines: [
      {
        speaker: 'rowan',
        name: 'Rowan Hale',
        portrait: 'rowan',
        rightPortrait: 'garrik',
        expression: 'smirk',
        text: 'Welcome to my seaside counting-house. Don’t touch the brass-bound chests on the left; those belong to folk with very sharp memories.',
      },
      {
        speaker: 'garrik',
        name: 'Garrik Stonebrow',
        portrait: 'garrik',
        rightPortrait: 'rowan',
        expression: 'tense',
        text: 'Half of Valenport’s missing spice and flour casks are sitting neatly right behind your cider barrels!',
      },
      {
        speaker: 'rowan',
        name: 'Rowan Hale',
        portrait: 'rowan',
        rightPortrait: 'vesper',
        expression: 'neutral',
        text: 'Safely tucked away from Demon scouts, you mean! Here’s real news: my lookouts spotted two completely separate war-standards flying across Pelagos. Up north around Frostcrown and Obsidian Eclipse, it’s Rimeblight monsters answering some horned warlord called Valkor. Out east around Solstice, it’s Pyra’s ember-legions.',
      },
      {
        speaker: 'vesper',
        name: 'Vesper',
        portrait: 'vesper',
        rightPortrait: 'rowan',
        expression: 'tense',
        text: 'Two Demon Generals in one island republic? Why divide Pelagos in half instead of marching on Valenport together?',
      },
      {
        speaker: 'rowan',
        name: 'Rowan Hale',
        portrait: 'rowan',
        rightPortrait: 'hero',
        expression: 'neutral',
        text: 'Beats me. Word from my cove runners is Valkor’s and Pyra’s outriders barely cross paths. Almost as if they aren’t fighting the same campaign at all.',
      },
    ],
    chronicleTitle: 'Act I · Two Banners in Pelagos',
    chronicleSummary:
      'At Smuggler’s Cove, Rowan’s lookouts revealed two Demon Generals hold Pelagos: Valkor in the frozen north and Pyra in the eastern harbor, yet neither coordinates with the other.',
  },
  {
    id: 'act1_coral_shrine',
    act: 'act1',
    kind: 'interlude',
    title: 'Act I · Chapter 2',
    subtitle: 'Coral Cliff Shrine',
    vignette: 'coral_shrine',
    lanternTone: 'cyan',
    lines: [
      {
        speaker: 'lyra',
        name: 'Sister Lyra',
        portrait: 'lyra',
        rightPortrait: 'vesper',
        expression: 'injured',
        text: 'Before the Maelstrom opened, mariners left sea-salt and silver shells here for fair winds. Look what the Blight enchantment did to the obelisk—it isn’t winter frost. It’s dimming the tide-stone from within.',
      },
      {
        speaker: 'vesper',
        name: 'Vesper',
        portrait: 'vesper',
        rightPortrait: 'lyra',
        expression: 'neutral',
        text: 'Light Water flows, heals, and nourishes the coast. Blight wears water’s shape, then turns it into cold shadow-rime that dims whatever it touches. Darkness hollows out the magic already waiting there.',
        choices: [
          {
            id: 'a1_coral_comfort',
            label: 'When we break their hold on the north, the tide-shrines will gleam bright again. Hold onto that.',
            replyLines: [
              {
                speaker: 'lyra',
                name: 'Sister Lyra',
                portrait: 'lyra',
                rightPortrait: 'hero',
                expression: 'neutral',
                text: 'I pray you’re right. Half my sister Tide-Seers from the Cathedral are still trapped behind the frost.',
              },
            ],
          },
          {
            id: 'a1_coral_boil',
            label: 'If the channels carry dark rime, remind the expedition to purify spring water with flame before filling canteens.',
            replyLines: [
              {
                speaker: 'vesper',
                name: 'Vesper',
                portrait: 'vesper',
                rightPortrait: 'hero',
                expression: 'neutral',
                text: 'Wise precaution. A brisk hearth-fire clears shadow-chill faster than any prayer.',
              },
            ],
          },
        ],
      },
    ],
    chronicleTitle: 'Act I · The Dimmed Tide-Shrines',
    chronicleSummary:
      'Passing Coral Cliff Shrine, Lyra and Vesper observed how Blight magic dulls Pelagos’s living tides into enchanted shadow-rime.',
  },
  {
    id: 'act1_i5_reef_post',
    act: 'act1',
    kind: 'post_boss',
    title: 'Act I · Chapter 2',
    subtitle: 'Reef Trade City Vaults',
    vignette: 'reef_vaults',
    lanternTone: 'cyan',
    enemyName: 'Malakor',
    lines: [
      {
        speaker: 'rowan',
        name: 'Rowan Hale',
        portrait: 'rowan',
        rightPortrait: 'malakor',
        expression: 'tense',
        text: 'Hold on a second! Those vaults hold fifty thousand gold crowns, and nobody touched a single coin!',
      },
      {
        speaker: 'malakor',
        name: 'Malakor',
        portrait: 'malakor',
        rightPortrait: 'vesper',
        expression: 'smirk',
        fx: 'lantern_flicker',
        text: 'Gold only tempts folk who never wonder what sleeps beneath the horizon. Good evening. You must be the spirited defenders who spoiled the Siegebreaker’s schedule at Valenport.',
      },
      {
        speaker: 'vesper',
        name: 'Vesper',
        portrait: 'vesper',
        rightPortrait: 'malakor',
        expression: 'tense',
        text: 'Who are you? That slate cloak—you’re the stranger from Valenport Market!',
      },
      {
        speaker: 'malakor',
        name: 'Malakor',
        portrait: 'malakor',
        rightPortrait: 'hero',
        expression: 'neutral',
        text: 'Names are tedious when chroniclers spell them badly. Call me Malakor, if your logbook requires ink. I only came for the pre-war harbor soundings. Reef Trade City preserves the finest sea-depth charts in Pelagos.',
        choices: [
          {
            id: 'a1_reef_corner',
            label: 'Set down those charts and step away from the stairs. You aren’t slipping out of this port.',
            replyLines: [
              {
                speaker: 'malakor',
                name: 'Malakor',
                portrait: 'malakor',
                rightPortrait: 'hero',
                expression: 'smirk',
                text: 'Everyone from Valenport greets guests with drawn steel. Still, I admire your earnestness.',
              },
            ],
          },
          {
            id: 'a1_reef_charts',
            label: 'Depth-charts? You bribed Valenport’s market factor just to steal old mariner soundings?',
            replyLines: [
              {
                speaker: 'malakor',
                name: 'Malakor',
                portrait: 'malakor',
                rightPortrait: 'hero',
                expression: 'neutral',
                text: 'Harbor walls reveal what rises above the surf. Depth-charts tell you what slumbered beneath the waves long before your republic laid its first stone.',
              },
            ],
          },
          {
            id: 'a1_reef_general',
            label: 'Are you serving Valkor or Pyra? Which Demon General hired a scholar in a mask?',
            replyLines: [
              {
                speaker: 'malakor',
                name: 'Malakor',
                portrait: 'malakor',
                rightPortrait: 'hero',
                expression: 'smirk',
                text: 'How soothing it must be to believe only the Demon King stirs these waters. Enjoy your coastal victory, Vanguard. Do mind the deep trench east of Solstice.',
              },
            ],
          },
        ],
      },
      {
        speaker: 'vesper',
        name: 'Vesper',
        portrait: 'vesper',
        rightPortrait: 'rowan',
        expression: 'tense',
        text: 'Did you see my lantern flame when he smiled? It didn’t turn cyan for Darkness. It flared pure violet.',
      },
      {
        speaker: 'rowan',
        name: 'Rowan Hale',
        portrait: 'rowan',
        rightPortrait: 'vesper',
        expression: 'neutral',
        text: 'Violet? What does violet mean?',
      },
      {
        speaker: 'vesper',
        name: 'Vesper',
        portrait: 'vesper',
        rightPortrait: 'rowan',
        expression: 'tense',
        text: 'Could mean my wick caught enchanted sea-salt. Let’s check the upper guildhalls for townsfolk and move out.',
      },
    ],
    chronicleTitle: 'Act I · Missing Depth-Charts at Reef City',
    chronicleSummary:
      'In Reef Trade City’s untouched gold vaults, the party confronted Malakor stealing pre-war harbor depth-charts. As he vanished, Vesper’s lantern burned violet for the first time.',
  },
  {
    id: 'act1_cathedral',
    act: 'act1',
    kind: 'interlude',
    title: 'Act I · Chapter 3',
    subtitle: 'Glass-Tide Cathedral',
    vignette: 'cathedral',
    lanternTone: 'cyan',
    lines: [
      {
        speaker: 'lyra',
        name: 'Sister Lyra',
        portrait: 'lyra',
        rightPortrait: 'garrik',
        expression: 'injured',
        text: 'Merin... Oh no. She stayed behind to tend the crystal bells, and now she’s sealed inside enchanted stasis-ice!',
      },
      {
        speaker: 'garrik',
        name: 'Garrik Stonebrow',
        portrait: 'garrik',
        rightPortrait: 'vesper',
        expression: 'tense',
        text: 'Look closer at the altar marble—this wasn’t mindless raiding. Someone chiseled crisp harmonic grooves right into the basin channels. They tuned the whole cathedral like a giant resonance bell!',
      },
      {
        speaker: 'vesper',
        name: 'Vesper',
        portrait: 'vesper',
        rightPortrait: 'lyra',
        expression: 'tense',
        text: 'A resonance bell? Calling out to what?',
      },
      {
        speaker: 'lyra',
        name: 'Sister Lyra',
        portrait: 'lyra',
        rightPortrait: 'hero',
        expression: 'tense',
        text: 'Ancient Pelagos hymns weren’t mere songs. Before Valenport was founded, Tide-Seers sang to lull a slumbering sea-spirit beneath the deep trench off Solstice Bay. An oracle of the First Tide—our legends name her Thalassa. Look at the basin water: it’s shimmering straight northeast.',
        choices: [
          {
            id: 'a1_cath_comfort',
            label: 'We’ll break this frost-spell and awaken your sister Seers once Pelagos is free, Lyra. Tell me everything about Thalassa.',
            replyLines: [
              {
                speaker: 'lyra',
                name: 'Sister Lyra',
                portrait: 'lyra',
                rightPortrait: 'hero',
                expression: 'injured',
                text: 'Our oldest scrolls say she entered a thousand-year slumber to calm the First Tempest. Nobody imagined those verses could wake her.',
              },
            ],
          },
          {
            id: 'a1_cath_blame',
            label: 'Who carved these runes? Valkor’s Rimeblight spellcasters?',
            replyLines: [
              {
                speaker: 'garrik',
                name: 'Garrik Stonebrow',
                portrait: 'garrik',
                rightPortrait: 'hero',
                expression: 'tense',
                text: 'Examine the chisel-lines—far too precise for frost-orcs or Blight-hounds. Whoever cut those stone-harmonics knew master Terravoran masonry. Same schemer who took those Reef depth-charts, I’d wager my hammer.',
              },
            ],
          },
        ],
      },
      {
        speaker: 'vesper',
        name: 'Vesper',
        portrait: 'vesper',
        rightPortrait: 'hero',
        expression: 'tense',
        text: 'Valkor commands the north from Frostcrown Spire and Obsidian Eclipse Citadel. If we want the frozen choir released and the northern pass cleared, we topple the General holding it.',
      },
    ],
    chronicleTitle: 'Act I · The Frozen Choir',
    chronicleSummary:
      'Inside Glass-Tide Cathedral, the party found the choir sealed in stasis-ice mid-hymn and arcane resonance grooves carved into the altar, humming northeast toward Solstice Bay.',
  },
  {
    id: 'act1_cathedral_tower_open',
    act: 'act1',
    kind: 'interlude',
    title: 'The Hundred-Floor Belfry',
    subtitle: 'Glass-Tide Cathedral · Pelagos',
    vignette: 'cathedral',
    lanternTone: 'cyan',
    lines: [
      {
        speaker: 'lyra',
        name: 'Sister Lyra',
        portrait: 'lyra',
        rightPortrait: 'hero',
        expression: 'tense',
        text: 'Before Pelagos was a kingdom of ports and fishing towns, the Tide-Seers built this crystal cathedral to anchor the calm of Solstice Bay. Every floor houses a harmonic bell that steadies the tides along our entire coast.',
      },
      {
        speaker: 'garrik',
        name: 'Garrik Stonebrow',
        portrait: 'garrik',
        rightPortrait: 'lyra',
        expression: 'neutral',
        text: 'All one hundred levels? No wonder the sea went mad once those bells froze out of tune. Valkor’s frost didn’t just trap the choir—it rattled Pelagos from harbor to reef.',
      },
      {
        speaker: 'vesper',
        name: 'Vesper',
        portrait: 'vesper',
        rightPortrait: 'hero',
        expression: 'smirk',
        text: 'The seals are open now. No keys needed—just steel, nerve, and steady footing. Climb solo through each wing, silence the warped bells, and claim the sea-crystal relics the Seers left behind.',
      },
    ],
    chronicleTitle: 'Act I · Bells of the First Tide',
    chronicleSummary:
      'Built beneath the mists of Solstice Bay to steady the tides of Pelagos, the 100-floor Glass-Tide Cathedral now opens as a solo trial for Skill Essence, Lockstones, and sea-crystal relics.',
  },
  {
    id: 'act1_frostcrown_pre',
    act: 'act1',
    kind: 'pre_boss',
    title: 'Act I · Chapter 4',
    subtitle: 'Valkor of the Rimeblight',
    vignette: 'frost_spire',
    lanternTone: 'cyan',
    bossPortraitId: 'frostcrown_spire',
    enemyName: 'Valkor, Marshal of the Rimeblight',
    lines: [
      {
        speaker: 'enemy',
        name: 'General Valkor',
        portrait: 'valkor',
        rightPortrait: 'vesper',
        expression: 'tense',
        fx: 'shake',
        text: 'Hold the ramparts, you clumsy imps, I ordered—ah! Not another messenger from that stubborn ember-sorceress at Solstice. The Valenport champions!',
      },
      {
        speaker: 'vesper',
        name: 'Vesper',
        portrait: 'vesper',
        rightPortrait: 'valkor',
        expression: 'tense',
        text: 'You’re Valkor. Marshal of the Northern Rimeblight. You sealed Glass-Tide Cathedral in enchanted ice.',
      },
      {
        speaker: 'enemy',
        name: 'General Valkor',
        portrait: 'valkor',
        rightPortrait: 'hero',
        expression: 'tense',
        text: 'I besieged Pelagos’s citadels and claimed its peaks as my King decreed! Don’t pin that cathedral meddling on my legion. Half my scouts riding toward the eastern bay vanished into mist, and these blasted violet fissures began creeping up my own spires three nights ago!',
        choices: [
          {
            id: 'a1_valkor_challenge',
            label: 'Save your excuses, Marshal. You sailed out of the Maelstrom and locked half Pelagos in frost. Answer for it!',
            replyLines: [
              {
                speaker: 'enemy',
                name: 'General Valkor',
                portrait: 'valkor',
                rightPortrait: 'hero',
                expression: 'smirk',
                text: 'I answer to the Demon King alone! Let’s test Valenport’s finest against Frostcrown’s winter storm!',
              },
            ],
          },
          {
            id: 'a1_valkor_crack',
            label: 'Violet fissures? Are you saying someone unseen is rewriting your legion’s orders?',
            replyLines: [
              {
                speaker: 'enemy',
                name: 'General Valkor',
                portrait: 'valkor',
                rightPortrait: 'hero',
                expression: 'tense',
                text: 'Silence! Whatever shadowed tricksters tamper behind my lines, I’ll sweep them off this mountain right after I hurl you down the steps!',
              },
            ],
          },
        ],
      },
    ],
    chronicleTitle: 'Act I · Before the Rimeblight Throne',
    chronicleSummary:
      'Confronting Demon General Valkor at Frostcrown Spire revealed his fury over vanished scouts and mysterious violet fractures sabotaging his own stronghold.',
  },
  {
    id: 'act1_frostcrown_post',
    act: 'act1',
    kind: 'post_boss',
    title: 'Act I · Chapter 4',
    subtitle: 'Valkor’s Final Warning',
    vignette: 'frost_spire',
    lanternTone: 'cyan',
    bossPortraitId: 'frostcrown_spire',
    enemyName: 'General Valkor',
    lines: [
      {
        speaker: 'enemy',
        name: 'General Valkor',
        portrait: 'valkor',
        rightPortrait: 'garrik',
        expression: 'injured',
        text: 'That light... That isn’t the Demon King’s crest. Those aren’t his stars watching from the clouds...',
      },
      {
        speaker: 'garrik',
        name: 'Garrik Stonebrow',
        portrait: 'garrik',
        rightPortrait: 'valkor',
        expression: 'tense',
        text: 'Nothing’s up in the peaks, General—just sleet and wind.',
      },
      {
        speaker: 'enemy',
        name: 'General Valkor',
        portrait: 'valkor',
        rightPortrait: 'hero',
        expression: 'injured',
        text: 'Pyra guessed the truth. That’s why she sealed Solstice Harbor... Never shatter her wall, Vanguard... If that barrier falls...',
      },
      {
        speaker: 'rowan',
        name: 'Rowan Hale',
        portrait: 'rowan',
        rightPortrait: 'vesper',
        expression: 'tense',
        text: 'Did a Demon General just warn us away from his own comrade’s fortress?',
      },
      {
        speaker: 'vesper',
        name: 'Vesper',
        portrait: 'vesper',
        rightPortrait: 'hero',
        expression: 'tense',
        text: 'Pack the gear and sound the march. We’re heading east to Redhand and Solstice Harbor immediately.',
      },
    ],
    chronicleTitle: 'Act I · Fall of Demon General Valkor',
    chronicleSummary:
      'As his frost-crown shattered atop Frostcrown Spire, Demon General Valkor warned the party never to breach Pyra’s eastern wall at Solstice Harbor.',
  },
  {
    id: 'act1_redhand_fortress',
    act: 'act1',
    kind: 'interlude',
    title: 'Act I · Chapter 5',
    subtitle: 'The Stranded East (Redhand Fortress)',
    vignette: 'redhand_keep',
    lanternTone: 'amber',
    lines: [
      {
        speaker: 'npc',
        name: 'Captain Mercer',
        portrait: 'mercer',
        rightPortrait: 'rowan',
        expression: 'injured',
        text: 'Lower your blades! Look at our shield crests, by the Light! We’re Pelagos—Fourth Solstice Regiment!',
      },
      {
        speaker: 'rowan',
        name: 'Rowan Hale',
        portrait: 'rowan',
        rightPortrait: 'mercer',
        expression: 'tense',
        text: 'Fourth Regiment? You’ve been intercepting grain barges at Reedford and chasing off river traders!',
      },
      {
        speaker: 'npc',
        name: 'Captain Mercer',
        portrait: 'mercer',
        rightPortrait: 'hero',
        expression: 'injured',
        text: 'We were cut off from Valenport for five moons without word or supply! When the Demon Army hit Solstice, General Pyra didn’t march west—she threw up a blazing iron-forge wall across the harbor piers! Every vessel that tried sailing into the bay was driven back by cinder-gales, and at night, the deep sea began singing beneath violet stars! We fortified these bluffs just to shelter our garrison!',
        choices: [
          {
            id: 'a1_redhand_mercy',
            label: 'Stand down and tend your weary troops. Anyone ready to march joins Valenport’s supply lines.',
            replyLines: [
              {
                speaker: 'npc',
                name: 'Captain Mercer',
                portrait: 'mercer',
                rightPortrait: 'hero',
                expression: 'neutral',
                text: 'Gladly! Just keep our scouts clear of Solstice Bay after moonrise.',
              },
            ],
          },
          {
            id: 'a1_redhand_justice',
            label: 'Raid barges belong to the townsfolk you swore to shield. Disarm the garrison, Rowan, and march them back under Admiralty watch.',
            replyLines: [
              {
                speaker: 'garrik',
                name: 'Garrik Stonebrow',
                portrait: 'garrik',
                rightPortrait: 'hero',
                expression: 'neutral',
                text: 'Firm, and well earned. A guard who abandons his neighbors forfeits his badge until he proves himself anew.',
              },
            ],
          },
        ],
      },
    ],
    chronicleTitle: 'Act I · Survivors of Redhand Fortress',
    chronicleSummary:
      'Redhand’s raiders turned out to be the stranded Fourth Solstice Regiment, trapped between Valkor’s frost and Pyra’s blazing harbor barrier.',
  },
  {
    id: 'act1_i13_pyra_pre',
    act: 'act1',
    kind: 'pre_boss',
    title: 'Act I · Chapter 6',
    subtitle: 'Pyra’s Furnace Wall (Solstice Harbor)',
    vignette: 'cinder_harbor',
    lanternTone: 'amber',
    bossPortraitId: 'solstice_harbor',
    enemyName: 'Pyra, Cinder Warlord',
    lines: [
      {
        speaker: 'enemy',
        name: 'General Pyra',
        portrait: 'pyra',
        rightPortrait: 'garrik',
        expression: 'tense',
        fx: 'shake',
        text: 'Turn back and sail home to Valenport! You toppled Valkor, didn’t you? Headstrong fool—never read a single rune-scroll unless it carried a war-horn seal!',
      },
      {
        speaker: 'garrik',
        name: 'Garrik Stonebrow',
        portrait: 'garrik',
        rightPortrait: 'pyra',
        expression: 'tense',
        text: 'You’re General Pyra! You turned half the eastern sea-cliffs into smoking cinder!',
      },
      {
        speaker: 'enemy',
        name: 'General Pyra',
        portrait: 'pyra',
        rightPortrait: 'vesper',
        expression: 'tense',
        text: 'I forged a wall of runic iron and embers across this bay! Look around, starry-eyed surface heroes—do you see my fleet sailing toward Valenport? Do you see legions marching west? No! Because I’m holding this harbor sealed shut!',
      },
      {
        speaker: 'vesper',
        name: 'Vesper',
        portrait: 'vesper',
        rightPortrait: 'pyra',
        expression: 'tense',
        text: 'Sealed against what? You march beneath the Demon King’s standard!',
      },
      {
        speaker: 'enemy',
        name: 'General Pyra',
        portrait: 'pyra',
        rightPortrait: 'hero',
        expression: 'tense',
        text: 'And even the Demon King wasn’t told what stirred inside the Umbral Maelstrom behind our sails! If these harbor furnaces cool tonight, the tide-spirit singing beneath that water awakens! Step off my pier, or face the full blaze of my wall!',
        choices: [
          {
            id: 'a1_pyra_fight',
            label: 'You trapped Solstice’s ships and scorched the coast to build that wall, Pyra. Whatever waits in the bay, we’ll face it once you stand down.',
            replyLines: [
              {
                speaker: 'enemy',
                name: 'General Pyra',
                portrait: 'pyra',
                rightPortrait: 'hero',
                expression: 'tense',
                text: 'Then test your resolve against Solstice fire! Let’s see how brightly your Light shines when the deep water opens!',
              },
            ],
          },
          {
            id: 'a1_pyra_truth',
            label: 'If you’re holding an ancient threat at bay, why fight us at all? Lower the gate and tell us what sleeps below!',
            replyLines: [
              {
                speaker: 'enemy',
                name: 'General Pyra',
                portrait: 'pyra',
                rightPortrait: 'hero',
                expression: 'injured',
                text: 'Because if I lower my spear, the phantom behind that white mask shatters every battalion under my command before sunrise! There is no truce to offer—raise your guard!',
              },
            ],
          },
        ],
      },
    ],
    chronicleTitle: 'Act I · Solstice Ash Wall',
    chronicleSummary:
      'At Solstice Harbor, Demon General Pyra fought fiercely to keep her enchanted furnace wall ablaze, determined to hold back what slumbered beneath the eastern bay.',
  },
  {
    id: 'act1_i13_pyra_post',
    act: 'act1',
    kind: 'post_boss',
    title: 'Act I · Chapter 6',
    subtitle: 'Collapse of the Ash Wall',
    vignette: 'cinder_harbor',
    lanternTone: 'violet',
    bossPortraitId: 'solstice_harbor',
    enemyName: 'General Pyra',
    lines: [
      {
        speaker: 'enemy',
        name: 'General Pyra',
        portrait: 'pyra',
        rightPortrait: 'hero',
        expression: 'injured',
        fx: 'shake',
        text: 'Blind... all of us... Demon King, Valenport... sparks in someone else’s forge...',
      },
      {
        speaker: 'lyra',
        name: 'Sister Lyra',
        portrait: 'lyra',
        rightPortrait: 'vesper',
        expression: 'tense',
        text: 'Wait—listen! That’s the ancient hymn from Glass-Tide Cathedral. It’s echoing up from beneath the bay!',
      },
      {
        speaker: 'vesper',
        name: 'Vesper',
        portrait: 'vesper',
        rightPortrait: 'hero',
        expression: 'tense',
        fx: 'flash_violet',
        text: 'My mentor sealed away a folio of warnings before his final voyage. I thought he’d lost touch with reality staring into strange constellations. Whatever rises from that trench isn’t part of the Demon King’s army.',
      },
    ],
    chronicleTitle: 'Act I · The Black Bay Wakes',
    chronicleSummary:
      'With Pyra’s defeat, the iron furnace barrier dissolved into silver steam, and Vesper’s lantern glowed solid violet as an enchanted swell rose from Solstice Bay.',
  },
  {
    id: 'act1_thalassa_pre',
    act: 'act1',
    kind: 'pre_boss',
    title: 'Act I Finale',
    subtitle: 'The Drowned Choir',
    vignette: 'drowned_crown',
    lanternTone: 'violet',
    bossPortraitId: 'water',
    enemyName: 'Thalassa',
    lines: [
      {
        speaker: 'lyra',
        name: 'Sister Lyra',
        portrait: 'lyra',
        rightPortrait: 'thalassa',
        expression: 'tense',
        text: 'Lady Thalassa... the Tide-Oracle from the oldest mariner hymns...',
      },
      {
        speaker: 'enemy',
        name: 'Thalassa',
        portrait: 'thalassa',
        rightPortrait: 'vesper',
        expression: 'neutral',
        text: 'Sailors always weave gentle legends around powers beyond their horizon. Behold how proud you stand—you toppled Valkor upon his spire, you broke Pyra at her wall, and still you imagine this entire war rose solely from the Demon King’s throne.',
      },
      {
        speaker: 'vesper',
        name: 'Vesper',
        portrait: 'vesper',
        rightPortrait: 'thalassa',
        expression: 'tense',
        text: 'What are you truly? You aren’t Blight, and you aren’t Ash. My lantern has never burned violet for mere Demon legions.',
      },
      {
        speaker: 'enemy',
        name: 'Thalassa',
        portrait: 'thalassa',
        rightPortrait: 'hero',
        expression: 'neutral',
        text: 'Sharp eyes, little Lantern-Warden. Tell me: when a great bell rings across the sea, do you marvel at the bronze rim, or the hand that swung the mallet? Pelagos was merely the opening chord.',
        choices: [
          {
            id: 'a1_thalassa_defy',
            label: 'Keep your riddles. Valkor fell at Frostcrown, and Pyra’s barrier gave way. Let’s see what power you truly command.',
            replyLines: [
              {
                speaker: 'enemy',
                name: 'Thalassa',
                portrait: 'thalassa',
                rightPortrait: 'hero',
                expression: 'smirk',
                text: 'Spirited, for mortals drifting in twilight. Step forward and test your courage against the deep tide!',
              },
            ],
          },
          {
            id: 'a1_thalassa_lyra',
            label: 'Look closely, Lyra. That isn’t Pelagos’s ancient guardian—it’s a shadow wearing sacred robes. Stand behind me.',
            replyLines: [
              {
                speaker: 'lyra',
                name: 'Sister Lyra',
                portrait: 'lyra',
                rightPortrait: 'hero',
                expression: 'tense',
                text: 'No, she isn’t ours anymore. Quiet that false hymn, Vanguard!',
              },
            ],
          },
        ],
      },
    ],
    chronicleTitle: 'Act I · Thalassa of the Black Bay',
    chronicleSummary:
      'Rising from Solstice Bay beneath violet resonance, Thalassa mocked the Demon Generals as mere opening chords in a grander cosmic design.',
  },
  {
    id: 'act1_thalassa_post',
    act: 'act1',
    kind: 'post_boss',
    title: 'Act I Finale',
    subtitle: 'The Torn Seam',
    vignette: 'abyss_rift',
    lanternTone: 'violet',
    bossPortraitId: 'water',
    enemyName: 'Malakor',
    lines: [
      {
        speaker: 'enemy',
        name: 'Thalassa',
        portrait: 'thalassa',
        rightPortrait: 'hero',
        expression: 'injured',
        text: 'Fiercer than your Tide-Seers... Yet still, one awakened tide changes nothing. The envoy already claimed what slumbered beneath your piers... Wait until you behold what stirs beneath the canyon stone...',
      },
      {
        speaker: 'rowan',
        name: 'Rowan Hale',
        portrait: 'rowan',
        rightPortrait: 'malakor',
        expression: 'tense',
        text: 'Malakor! Block the lighthouse stairs! Don’t let him reach the causeway!',
      },
      {
        speaker: 'malakor',
        name: 'Malakor',
        portrait: 'malakor',
        rightPortrait: 'vesper',
        expression: 'smirk',
        fx: 'flash_violet',
        text: 'Come now, why look so troubled? You won everything you marched out of Valenport for. Pelagos is free! Go mend your merchant caravels and tell Admiral Vance you saved the republic.',
      },
      {
        speaker: 'vesper',
        name: 'Vesper',
        portrait: 'vesper',
        rightPortrait: 'malakor',
        expression: 'tense',
        fx: 'shake',
        text: 'What magic is that? Neither Light nor Darkness parts the air like a woven tapestry!',
      },
      {
        speaker: 'malakor',
        name: 'Malakor',
        portrait: 'malakor',
        rightPortrait: 'hero',
        expression: 'neutral',
        text: 'The Demon King knocks loudly at castle gates. We prefer lifting hidden treasures while everyone watches the fireworks. Sail east to Terravora if you still wish to ask questions.',
        choices: [
          {
            id: 'a1_malakor_threat',
            label: 'Flee east all you like, Malakor. We’re crossing that strait, and we’ll unmask your scheme in Terravora.',
            replyLines: [
              {
                speaker: 'malakor',
                name: 'Malakor',
                portrait: 'malakor',
                rightPortrait: 'hero',
                expression: 'smirk',
                text: 'Watch your footing on the red sandstone, Vanguard. Cliffs shift faster than harbor ice.',
              },
            ],
          },
          {
            id: 'a1_malakor_track',
            label: 'Vesper, track where those violet sparks drift! Don’t lose his heading!',
            replyLines: [
              {
                speaker: 'vesper',
                name: 'Vesper',
                portrait: 'vesper',
                rightPortrait: 'hero',
                expression: 'tense',
                text: 'The starlight trail is streaming straight east toward the canyon shores!',
              },
            ],
          },
        ],
      },
      {
        speaker: 'garrik',
        name: 'Garrik Stonebrow',
        portrait: 'garrik',
        rightPortrait: 'hero',
        expression: 'tense',
        text: 'Terravora—land of the Sunforge cliffs! Whatever that masked schemer is seeking, he’s bound straight for my homeland.',
      },
    ],
    chronicleTitle: 'Act I · The Torn Seam to Terravora',
    chronicleSummary:
      'Thalassa fell in Solstice Bay, only for Malakor to shatter a violet prism atop the lighthouse and vanish eastward through a shimmering rift toward Terravora.',
  },
  {
    id: 'act1_malakor_escape',
    act: 'act1',
    kind: 'post_boss',
    title: 'The Missing Envoy',
    subtitle: 'Trail Eastward',
    vignette: 'abyss_rift',
    lanternTone: 'violet',
    enemyName: 'Malakor',
    lines: [
      {
        speaker: 'malakor',
        name: 'Malakor',
        portrait: 'malakor',
        rightPortrait: 'hero',
        expression: 'smirk',
        fx: 'flash_violet',
        text: 'Keep your gleaming harbors. What we seek doesn’t float upon Pelagos waves—it slumbers deep beneath the red sandstone of Terravora.',
      },
      {
        speaker: 'vesper',
        name: 'Vesper',
        portrait: 'vesper',
        rightPortrait: 'hero',
        expression: 'tense',
        text: 'He stepped clean through a violet rift and left a glowing wake across the strait! Whatever secrets he took from Reef Trade City, he’s carrying them straight into Terravora.',
      },
    ],
    chronicleTitle: 'Act I · The Envoy’s Escape',
    chronicleSummary:
      'Cornered during the Pelagos campaign, Malakor opened a shimmering violet portal and fled east across the strait toward Terravora.',
  },
  {
    id: 'act1_epilogue_valenport',
    act: 'act1',
    kind: 'interlude',
    title: 'End of Act I',
    subtitle: 'Return to Valenport Quay',
    vignette: 'storm_wall',
    lanternTone: 'amber',
    lines: [
      {
        speaker: 'vance',
        name: 'Admiral Vance',
        portrait: 'vance',
        rightPortrait: 'hero',
        expression: 'neutral',
        text: 'Mistwatch’s beacon shines gold again, Glass-Tide’s frozen choir is stirring awake, and Reef Trade City’s counting bells chime over clear waters. By every harbor report, Pelagos is free!',
      },
      {
        speaker: 'lyra',
        name: 'Sister Lyra',
        portrait: 'lyra',
        rightPortrait: 'vance',
        expression: 'tense',
        text: 'Then why does it feel as though we only unlocked the outer gate of a far deeper mystery?',
      },
      {
        speaker: 'rowan',
        name: 'Rowan Hale',
        portrait: 'rowan',
        rightPortrait: 'garrik',
        expression: 'neutral',
        text: 'Probably because two Demon Generals thwarted each other, a mythic sea-oracle woke beneath Solstice Bay, and a silver-tongued scholar in a porcelain mask stepped through a violet rift toward Terravora.',
      },
      {
        speaker: 'vesper',
        name: 'Vesper',
        portrait: 'vesper',
        rightPortrait: 'vance',
        expression: 'tense',
        text: 'Whatever Malakor and Thalassa serve, they aren’t taking orders from the Demon King. Until we gather clear proof across the strait, let’s spare the Valenport Council needless panic and pursue Malakor’s trail east.',
      },
      {
        speaker: 'vance',
        name: 'Admiral Vance',
        portrait: 'vance',
        rightPortrait: 'hero',
        expression: 'neutral',
        text: 'Wise counsel. Keep this mystery aboard ship until you uncover the truth. Fair winds, Vanguard—bring Pelagos back the answers, and look after my stubborn Terravoran mason.',
      },
      {
        speaker: 'garrik',
        name: 'Garrik Stonebrow',
        portrait: 'garrik',
        rightPortrait: 'vance',
        expression: 'smirk',
        text: 'Hah! As if damp Pelagos marble could ever outlast a Stonebrow, old Admiral.',
        choices: [
          {
            id: 'a1_end_rally',
            label: 'Hoist the sails. We held Valenport, freed Pelagos, and we won’t rest until Terravora’s mystery stands in clear daylight.',
            replyLines: [
              {
                speaker: 'vesper',
                name: 'Vesper',
                portrait: 'vesper',
                rightPortrait: 'hero',
                expression: 'neutral',
                text: 'Canvas is rigged and glowing. Next harbor lies across the red canyon coast!',
              },
            ],
          },
          {
            id: 'a1_end_hunt',
            label: 'Set course east. Malakor thinks a head start keeps him out of reach—let’s prove him wrong.',
            replyLines: [
              {
                speaker: 'rowan',
                name: 'Rowan Hale',
                portrait: 'rowan',
                rightPortrait: 'hero',
                expression: 'smirk',
                text: 'Now you’re talking! Favoring winds are already filling our sails.',
              },
            ],
          },
          {
            id: 'a1_end_duty',
            label: 'Guard Valenport’s beacons while we sail, Admiral. Everything we fought to free stays in steady hands.',
            replyLines: [
              {
                speaker: 'vance',
                name: 'Admiral Vance',
                portrait: 'vance',
                rightPortrait: 'hero',
                expression: 'neutral',
                text: 'The Golden Horn will shine bright on my watch. Sail home victorious, all of you!',
              },
            ],
          },
        ],
      },
    ],
    chronicleTitle: 'End of Act I · Sailing for Terravora',
    chronicleSummary:
      'With Pelagos reclaimed, the crew kept the secret of the masked third faction off the public ledger and set sail across the parted eastern storm toward Terravora.',
  },

  // ==================== ACT II · TERRAVORA (THE CANYON FRONTIER) ====================
  {
    id: 'act2_ii1_landing',
    act: 'act2',
    kind: 'intro_card',
    title: 'Act II · Chapter 1',
    subtitle: 'Sandstone Crossing',
    vignette: 'terra_landing',
    lanternTone: 'amber',
    lines: [
      {
        speaker: 'narrator',
        name: 'Terravora',
        portrait: 'narrator',
        text: 'Beyond Pelagos’s parted storm-wall, red sandstone cliffs rise out of the eastern sea like a broken shield. Dust hangs thick over the docks of Sandstone Crossing, and not a single hearth-fire burns.',
      },
      {
        speaker: 'garrik',
        name: 'Garrik Stonebrow',
        portrait: 'garrik',
        rightPortrait: 'vesper',
        expression: 'tense',
        text: 'Those watch-braziers on the ridge are cold, and the masonry cranes have been hammered down into barricades. My people didn’t surrender this port—they were driven into the canyons.',
      },
      {
        speaker: 'vesper',
        name: 'Vesper',
        portrait: 'vesper',
        rightPortrait: 'hero',
        expression: 'tense',
        text: 'Every mile inland hits harder than Pelagos ever did. Their shields are denser, their ambushers strike in packs, and the canyon winds carry that same violet static Malakor left in Solstice.',
        mageText: 'The ley-lines here are scarred and heavy—nothing like Pelagos’s open tides. Pace your spells, keep your wards up, and brace for long battles.',
        choices: [
          {
            id: 'a2_land_garrik',
            label: 'Stay at my shoulder, Garrik. We retake Sandstone Crossing and trace every road back to Iron Bastion.',
            replyLines: [
              {
                speaker: 'garrik',
                name: 'Garrik Stonebrow',
                portrait: 'garrik',
                rightPortrait: 'hero',
                expression: 'smirk',
                text: 'You hold the front, Vanguard. I know every dry gorge between here and the palace walls.',
              },
            ],
          },
          {
            id: 'a2_land_malakor',
            label: 'Keep your lantern low, Vesper. If Malakor came ashore here, someone helped him cross Canyon Ward.',
            replyLines: [
              {
                speaker: 'vesper',
                name: 'Vesper',
                portrait: 'vesper',
                rightPortrait: 'hero',
                expression: 'tense',
                text: 'Agreed. Let’s break the Dune-Reaver blocking this landing and interrogate whatever patrols remain.',
              },
            ],
          },
        ],
      },
    ],
    chronicleTitle: 'Act II · Landfall at Sandstone Crossing',
    chronicleSummary:
      'Crossing the eastern strait, the Vanguard stepped onto Terravora’s red dust beside Garrik Stonebrow—only to find the sandstone ports fortified and stripped for siege.',
  },
  {
    id: 'act2_ii3_straitbreaker_pre',
    act: 'act2',
    kind: 'pre_boss',
    title: 'Act II · Chapter 3',
    subtitle: 'Canyon Ward Bridge',
    vignette: 'canyon_gorge',
    lanternTone: 'amber',
    bossPortraitId: 'strait_breaker',
    enemyName: 'Strait Breaker',
    lines: [
      {
        speaker: 'rowan',
        name: 'Rowan Hale',
        portrait: 'rowan',
        rightPortrait: 'vesper',
        expression: 'tense',
        text: 'One stone span over a four-hundred-foot gorge, and the rascal parked an armored siege-walker square in the middle of it. No going under, no going around.',
      },
      {
        speaker: 'enemy',
        name: 'Strait Breaker',
        portrait: 'strait_breaker',
        rightPortrait: 'hero',
        expression: 'smirk',
        fx: 'shake',
        text: 'Pelagos mariners in dusty boots! The envoy paid iron-weight in advance for this bridge. Turn back to your sea-cliffs before I send you flying straight off this span!',
      },
      {
        speaker: 'vesper',
        name: 'Vesper',
        portrait: 'vesper',
        rightPortrait: 'hero',
        expression: 'tense',
        text: 'Look at the violet runes riveted along his shoulders! Break his guard and shatter his stance—if we take Canyon Ward, the road into the canyon heartlands opens.',
      },
    ],
    chronicleTitle: 'Act II · Siege of Canyon Ward',
    chronicleSummary:
      'At Canyon Ward’s narrow gorge bridge, the juggernaut Strait Breaker barred the inland road—armored with violet plates forged under Malakor’s coin.',
  },
  {
    id: 'act2_ii8_bastion_gate',
    act: 'act2',
    kind: 'interlude',
    title: 'Act II · Chapter 8',
    subtitle: 'Iron Bastion Outer Wall',
    vignette: 'iron_bastion',
    lanternTone: 'amber',
    lines: [
      {
        speaker: 'garrik',
        name: 'Garrik Stonebrow',
        portrait: 'garrik',
        rightPortrait: 'hero',
        expression: 'injured',
        text: 'Three concentric rings of cut granite, mortar-locked with amber pitch. Three hundred years ago, my grandfather helped lay the outer courses. I never thought I’d march up to them under Demon banners.',
      },
      {
        speaker: 'lyra',
        name: 'Sister Lyra',
        portrait: 'lyra',
        rightPortrait: 'garrik',
        expression: 'tense',
        text: 'The banners aren’t flying in triumph, Garrik. Look at the ramparts—soldiers are guarding every inner gate as though they’re trapped inside their own walls.',
      },
      {
        speaker: 'vesper',
        name: 'Vesper',
        portrait: 'vesper',
        rightPortrait: 'hero',
        expression: 'tense',
        text: 'Stone Marshal locked the whole capital down from the outer ring inward. We’ll have to fight district by district—Gatehouse, Agrarian Ring, Artisan Ring—until we reach the Royal Earth Palace.',
      },
    ],
    chronicleTitle: 'Act II · Beneath the Three Rings',
    chronicleSummary:
      'Reaching Iron Bastion’s outer wall, Garrik recognized his homeland’s proud masonry turned into a prison ring by Stone Marshal’s lockdown.',
  },
  {
    id: 'act2_ii15_marshal_pre',
    act: 'act2',
    kind: 'pre_boss',
    title: 'Act II · Chapter 15',
    subtitle: 'Royal Earth Palace',
    vignette: 'royal_earth_palace',
    lanternTone: 'violet',
    bossPortraitId: 'stone_marshal',
    enemyName: 'Stone Marshal',
    lines: [
      {
        speaker: 'enemy',
        name: 'Stone Marshal',
        portrait: 'stone_marshal',
        rightPortrait: 'garrik',
        expression: 'tense',
        fx: 'shake',
        text: 'Eight rings breached, and you still bring steel to my throne floor, Stonebrow? I sealed Iron Bastion to keep Terravora from tearing apart!',
      },
      {
        speaker: 'garrik',
        name: 'Garrik Stonebrow',
        portrait: 'garrik',
        rightPortrait: 'stone_marshal',
        expression: 'tense',
        text: 'You listened to a white-masked schemer and sealed off half the Agrarian Ring! What illusion did Malakor spin for you?!',
      },
      {
        speaker: 'enemy',
        name: 'Stone Marshal',
        portrait: 'stone_marshal',
        rightPortrait: 'hero',
        expression: 'tense',
        text: 'Not illusions—warnings! He showed me what stirs beneath Split Mesa if the deep ore isn’t tempered! Stand aside, outlander, or be sealed beneath palace stone!',
      },
    ],
    chronicleTitle: 'Act II · Duel in the Royal Earth Palace',
    chronicleSummary:
      'Inside Iron Bastion’s highest ring, Stone Marshal stood immovable—convinced his betrayal saved Terravora from whatever Malakor awakened beneath Split Mesa.',
  },
  {
    id: 'act2_ii15_marshal_post',
    act: 'act2',
    kind: 'post_boss',
    title: 'Act II · Chapter 15',
    subtitle: 'Palace Vaults Unsealed',
    vignette: 'bastion_dawn_vaults',
    lanternTone: 'amber',
    lines: [
      {
        speaker: 'lyra',
        name: 'Sister Lyra',
        portrait: 'lyra',
        rightPortrait: 'hero',
        expression: 'neutral',
        text: 'The inner gates are lifting! Civilians from the Artisan Ring brought down Earth-Born Gem chisels and old Bastion armor charts—everything Stone Marshal locked away.',
      },
      {
        speaker: 'vesper',
        name: 'Vesper',
        portrait: 'vesper',
        rightPortrait: 'garrik',
        expression: 'tense',
        text: 'Look at the dispatch ledger on his desk. Malakor isn’t staying in the capital. He’s draining raw quartz out of Cragspire City and weaponizing the Sunforge furnaces.',
        choices: [
          {
            id: 'a2_bastion_gems',
            label: 'Put the Bastion smiths and Gem crafters back to work. Whatever waits in Cragspire won’t crack easily.',
            replyLines: [
              {
                speaker: 'garrik',
                name: 'Garrik Stonebrow',
                portrait: 'garrik',
                rightPortrait: 'hero',
                expression: 'smirk',
                text: 'Say no more. Our forges burn hot from tonight onward.',
              },
            ],
          },
          {
            id: 'a2_bastion_press',
            label: 'We push into Mossforge Hollow at first light before Malakor finishes draining the deep mines.',
            replyLines: [
              {
                speaker: 'rowan',
                name: 'Rowan Hale',
                portrait: 'rowan',
                rightPortrait: 'hero',
                expression: 'neutral',
                text: 'Already marked the quarry trails. Keep your potions stocked—the road grows fierce south of the hollow.',
              },
            ],
          },
        ],
      },
    ],
    chronicleTitle: 'Act II · Liberation of Iron Bastion',
    chronicleSummary:
      'Defeating Stone Marshal unsealed Iron Bastion’s vaults and restored the Gem-forges—revealing Malakor’s ore caravans heading deep into Cragspire City.',
  },
  {
    id: 'act2_ii21_cragspire_pre',
    act: 'act2',
    kind: 'pre_boss',
    title: 'Act II · Chapter 21',
    subtitle: 'Cragspire City',
    vignette: 'cragspire_mines',
    lanternTone: 'violet',
    bossPortraitId: 'ironvein_warden',
    enemyName: 'Ironvein Warden',
    lines: [
      {
        speaker: 'vesper',
        name: 'Vesper',
        portrait: 'vesper',
        rightPortrait: 'hero',
        expression: 'tense',
        fx: 'flash_violet',
        text: 'The mine shafts here aren’t dug for gold. They’ve hollowed straight down into the continent’s bedrock vein—my lantern’s burning violet just looking over the rail.',
      },
      {
        speaker: 'enemy',
        name: 'Ironvein Warden',
        portrait: 'ironvein_warden',
        rightPortrait: 'hero',
        expression: 'smirk',
        fx: 'shake',
        text: 'More steel rides down the lift! Cragspire feeds the Rift-Titan, and your gleaming armor will temper the great forge!',
      },
    ],
    chronicleTitle: 'Act II · Heart of Cragspire',
    chronicleSummary:
      'Deep in Cragspire City’s shattered mining shafts, the Ironvein Warden harvested Terravora’s bedrock crystals to feed an awakening titan.',
  },
  {
    id: 'act2_mines_tower_open',
    act: 'act2',
    kind: 'interlude',
    title: 'The Bedrock Descent',
    subtitle: 'The Deep Mines · Terravora',
    vignette: 'cragspire_mines',
    lanternTone: 'amber',
    lines: [
      {
        speaker: 'garrik',
        name: 'Garrik Stonebrow',
        portrait: 'garrik',
        rightPortrait: 'hero',
        expression: 'tense',
        text: 'Hear that low hum through the rails? That’s Terravora itself groaning. Before Iron Bastion raised its walls, the old smith-clans sunk this shaft straight through a hundred strata to reach the continent’s living bedrock vein.',
      },
      {
        speaker: 'vesper',
        name: 'Vesper',
        portrait: 'vesper',
        rightPortrait: 'garrik',
        expression: 'tense',
        text: 'The Order’s foremen have been stripping every seam to feed the forges of Sunforge and awaken something worse below. Wait too long and the entire basin sinks.',
      },
      {
        speaker: 'garrik',
        name: 'Garrik Stonebrow',
        portrait: 'garrik',
        rightPortrait: 'hero',
        expression: 'smirk',
        text: 'Then we ride the iron lift straight down, solo—Sub-1 to Sub-100. Break their foremen, take back Terravora’s heart-ore, and forge armor worthy of the highlands.',
      },
    ],
    chronicleTitle: 'Act II · Veins of Terravora',
    chronicleSummary:
      'Sunk beneath Cragspire City into Terravora’s living bedrock, the 100-depth Deep Mines test solo heroes for raw Astral Ore, Lockstones, and ancient forged alloys.',
  },
  {
    id: 'act2_ii24_sunforge_pre',
    act: 'act2',
    kind: 'pre_boss',
    title: 'Act II · Chapter 24',
    subtitle: 'Sunforge Citadel',
    vignette: 'sunforge_foundry',
    lanternTone: 'amber',
    bossPortraitId: 'sunforge_archon',
    enemyName: 'Sunforge Archon',
    lines: [
      {
        speaker: 'rowan',
        name: 'Rowan Hale',
        portrait: 'rowan',
        rightPortrait: 'garrik',
        expression: 'injured',
        text: 'Heat down here could blister plate armor in five minutes. Look at those anvil-chutes—they aren’t forging spears for foot-soldiers. Those chains are thick as galleon masts.',
      },
      {
        speaker: 'enemy',
        name: 'Sunforge Archon',
        portrait: 'sunforge_archon',
        rightPortrait: 'hero',
        expression: 'tense',
        fx: 'shake',
        text: 'Stand away from the great crucibles! The Arch-Titan of the Split Mesa stirs, and not even your Pelagos laurels will survive one hammer of the Sunforge!',
      },
      {
        speaker: 'garrik',
        name: 'Garrik Stonebrow',
        portrait: 'garrik',
        rightPortrait: 'hero',
        expression: 'tense',
        text: 'Break the Archon here, Vanguard! Beyond this foundry stands Split Mesa Crag—the highest trial on Terravora!',
      },
    ],
    chronicleTitle: 'Act II · Crucible of Sunforge Citadel',
    chronicleSummary:
      'Inside Sunforge Citadel’s roaring furnaces, the Sunforge Archon forged titan-scale shackles and war-plates for the Harbinger at Split Mesa.',
  },
  {
    id: 'act2_ii25_bramok_pre',
    act: 'act2',
    kind: 'pre_boss',
    title: 'Act II · Finale',
    subtitle: 'Split Mesa Crag',
    vignette: 'split_mesa',
    lanternTone: 'violet',
    bossPortraitId: 'bramok',
    enemyName: 'Bramok, Titan of the Split Mesa',
    lines: [
      {
        speaker: 'malakor',
        name: 'Malakor',
        portrait: 'malakor',
        rightPortrait: 'vesper',
        expression: 'smirk',
        fx: 'flash_violet',
        text: 'You really did march across all twenty-five leagues of red sandstone just to knock on my door again. Admirably stubborn. Unfortunately, the titan’s harness is already locked.',
      },
      {
        speaker: 'enemy',
        name: 'Bramok, Titan of the Split Mesa',
        portrait: 'bramok',
        rightPortrait: 'hero',
        expression: 'tense',
        fx: 'shake',
        text: 'STONE BREAKS. KINGS KNEEL. WHO DARES STEP UPON THE SPLIT MESA?',
      },
      {
        speaker: 'malakor',
        name: 'Malakor',
        portrait: 'malakor',
        rightPortrait: 'hero',
        expression: 'smirk',
        text: 'Spar with Bramok as long as your blades and wards endure, Vanguard. While you test your mettle on this crag, I have sky-winds to catch above the eastern spires.',
      },
      {
        speaker: 'vesper',
        name: 'Vesper',
        portrait: 'vesper',
        rightPortrait: 'hero',
        expression: 'tense',
        text: 'Don’t let Bramok crush the mesa! Everything you’ve forged, every skill you’ve tempered across Pelagos and Terravora—bring it all down on him now!',
      },
    ],
    chronicleTitle: 'Act II · The Titan of Split Mesa',
    chronicleSummary:
      'Atop Split Mesa Crag, Malakor unleashed Bramok, the Earth Harbinger, before slipping away toward the eastern sky-routes.',
  },
  {
    id: 'act2_ii25_epilogue',
    act: 'act2',
    kind: 'post_boss',
    title: 'Liberation of Terravora',
    subtitle: 'Dawn Over Terravora',
    vignette: 'terravora_dawn',
    lanternTone: 'amber',
    lines: [
      {
        speaker: 'garrik',
        name: 'Garrik Stonebrow',
        portrait: 'garrik',
        rightPortrait: 'hero',
        expression: 'injured',
        text: 'Bramok’s down. The tremor in the mesa is settling. From Sandstone Crossing to the Royal Earth Palace, the canyon beacons are finally burning gold again.',
      },
      {
        speaker: 'lyra',
        name: 'Sister Lyra',
        portrait: 'lyra',
        rightPortrait: 'vesper',
        expression: 'neutral',
        text: 'Survivors from Iron Bastion and Redrock are already marching south with water wagons and healing salves. Terravora survived.',
      },
      {
        speaker: 'rowan',
        name: 'Rowan Hale',
        portrait: 'rowan',
        rightPortrait: 'hero',
        expression: 'smirk',
        text: 'Survived and hit back like thunder. Though look up past those canyon rim clouds—Valenport sea-charts don’t cover islands that float.',
      },
      {
        speaker: 'vesper',
        name: 'Vesper',
        portrait: 'vesper',
        rightPortrait: 'hero',
        expression: 'tense',
        text: 'Malakor stole depths from Pelagos and bedrock cores from Terravora. Whatever storm he’s building next sits above the eastern horizon. Rest your steel and tend the land—the Vanguard has earned this sunrise.',
        mageText: 'Malakor stole tides from Pelagos and bedrock cores from Terravora. Whatever storm he’s weaving sits above the eastern horizon. Rest your focus and tend the land—the Vanguard has earned this sunrise.',
        choices: [
          {
            id: 'a2_end_rebuild',
            label: 'We fought hard for every league of this realm. Keep the great forges lit and the mines guarded.',
            replyLines: [
              {
                speaker: 'garrik',
                name: 'Garrik Stonebrow',
                portrait: 'garrik',
                rightPortrait: 'hero',
                expression: 'smirk',
                text: 'Every mason and smith in Terravora owes you a debt they’ll never stop paying. Whenever you sound the horn, the Stonebrow shield wall marches with you.',
              },
            ],
          },
          {
            id: 'a2_end_horizon',
            label: 'Let Malakor climb as high as he likes. We brought down a tide-saint and a mountain-titan—we’ll find him there too.',
            replyLines: [
              {
                speaker: 'vesper',
                name: 'Vesper',
                portrait: 'vesper',
                rightPortrait: 'hero',
                expression: 'neutral',
                text: 'Every lantern we lit on these cliffs still burns behind us. Whenever the next sky opens, we’ll be ready.',
              },
            ],
          },
        ],
      },
    ],
    chronicleTitle: 'Terravora Reclaimed · Dawn Over the Canyons',
    chronicleSummary:
      'Shattering Bramok atop Split Mesa Crag liberated Terravora from Sandstone Crossing to Sunforge Citadel, turning all eyes toward Malakor’s trail beyond the eastern cliffs.',
  },
  {
    id: 'act2_abyssal_maw_erratic',
    act: 'act2',
    kind: 'post_boss',
    title: 'Umbral Maelstrom · Breach Surge',
    subtitle: 'The Sea-Rift Turns Erratic',
    vignette: 'maelstrom_breach',
    lanternTone: 'violet',
    bossPortraitId: 'chaos',
    lines: [
      {
        speaker: 'vesper',
        name: 'Vesper',
        portrait: 'vesper',
        rightPortrait: 'hero',
        expression: 'tense',
        fx: 'flash_violet',
        text: 'Stop celebrating—look west toward the central ocean! My lantern just cracked red-violet! Bramok wasn’t only guarding Terravora... his anchor stone was pinioned to the central sea-rift!',
      },
      {
        speaker: 'lyra',
        name: 'Sister Lyra',
        portrait: 'lyra',
        rightPortrait: 'vesper',
        expression: 'tense',
        fx: 'shake',
        text: 'The Umbral Maelstrom is flaring wildly—pillars of black-violet lightning are tearing upward into the clouds! Something from the Deep Order is ascending straight into the Light Realm!',
      },
      {
        speaker: 'garrik',
        name: 'Garrik Stonebrow',
        portrait: 'garrik',
        rightPortrait: 'hero',
        expression: 'tense',
        text: 'The sea-bed itself is trembling under that abyssal weight... A Chaos God—Nyxor—is forcing its throne through the erratic breach! Rekindle your finest Sunforged blades, bind every runic hearthstone you can carry, and meet it at the Umbral Maelstrom!',
        choices: [
          {
            id: 'a2_maw_confront',
            label: 'Let the Chaos God ascend. We shattered Pelagos and Terravora—we’ll hold the Umbral Maelstrom.',
            replyLines: [
              {
                speaker: 'vesper',
                name: 'Vesper',
                portrait: 'vesper',
                rightPortrait: 'hero',
                expression: 'smirk',
                text: 'Then set sail straight for the churning Maelstrom across the central sea. If Nyxor wants the Light Realm, it goes through the Vanguard first!',
              },
            ],
          },
        ],
      },
    ],
    chronicleTitle: 'Erratic Umbral Maelstrom · Nyxor Ascends the Sea-Rift',
    chronicleSummary:
      'Following Bramok’s defeat, the Umbral Maelstrom erupted erratically across Astralis’s central sea—opening a blinding Light-Realm Ascension tear led by the Chaos God Nyxor.',
  },
  {
    id: 'act2_nyxor_banished',
    act: 'act2',
    kind: 'post_boss',
    title: 'Maelstrom Breach Sealed',
    subtitle: 'Veil Sovereign Driven Back',
    vignette: 'nyxor_banished',
    lanternTone: 'amber',
    lines: [
      {
        speaker: 'vesper',
        name: 'Vesper',
        portrait: 'vesper',
        rightPortrait: 'hero',
        expression: 'injured',
        fx: 'flash_violet',
        text: 'Its projection shattered across the waves! You actually forced a Chaos God back down through the Abyssal Veil before it could anchor to the Light World!',
      },
      {
        speaker: 'garrik',
        name: 'Garrik Stonebrow',
        portrait: 'garrik',
        rightPortrait: 'hero',
        expression: 'smirk',
        text: 'Look at the ocean fracture—even as Nyxor’s erratic echoes still roar up through the Maelstrom with bottomless abyssal fury, Terravora’s Sunforges and the Light Continents hold firm against the dark sky ahead.',
      },
    ],
    chronicleTitle: 'Umbral Maelstrom Pinnacle · Sovereign of the Veil Repelled',
    chronicleSummary:
      'Braving the erratic Umbral Maelstrom at the height of the storm, the Vanguard drove Nyxor’s Light-Realm Ascension back beneath the Veil.',
  },
  {
    id: 'act3_iii1_landing',
    act: 'act3',
    kind: 'intro_card',
    title: 'Act III · Chapter 1',
    subtitle: 'Western Sky Approach',
    vignette: 'aether_landing',
    lanternTone: 'cyan',
    lines: [
      {
        speaker: 'vesper',
        name: 'Vesper',
        portrait: 'vesper',
        rightPortrait: 'hero',
        expression: 'tense',
        text: 'Above the clouds at last! Those floating citadels aren’t drifting by chance—every island is chained to the northern updrafts, and the wind-cores are screaming.',
      },
      {
        speaker: 'rowan',
        name: 'Rowan Hale',
        portrait: 'rowan',
        rightPortrait: 'hero',
        expression: 'smirk',
        text: 'Good news: the harbor skiffs anchored below at Azure Quay still fly Pelagos banners. Bad news: Zephyria’s corsairs own every brass mooring ring above.',
      },
      {
        speaker: 'lyra',
        name: 'Sister Lyra',
        portrait: 'lyra',
        rightPortrait: 'vesper',
        expression: 'neutral',
        text: 'Listen beneath the gale. The wind here doesn’t carry birdsong or prayer—it carries static from a torn seam far above Cloudspire.',
        mageText: 'You feel it in your staff, don’t you? The ley-threads of Aetheris aren’t bending around the islands—they’re being pulled upward like silk toward a needle.',
      },
      {
        speaker: 'hero',
        name: 'Vanguard',
        portrait: 'hero',
        rightPortrait: 'vesper',
        expression: 'neutral',
        text: 'How do we anchor a fleet on rock that refuses to sit still?',
        choices: [
          {
            id: 'a3_land_docks',
            label: '“Secure the western sky-docks before pressing north.”',
            replyLines: [
              {
                speaker: 'rowan',
                name: 'Rowan Hale',
                portrait: 'rowan',
                rightPortrait: 'hero',
                expression: 'smirk',
                text: 'Smart steel. Cloudrest Isle and Zephyr Haven give us winch lines and fresh timber. Once the harbor holds, our whole vanguard climbs.',
              },
            ],
          },
          {
            id: 'a3_land_wind',
            label: '“Find whoever built these wind-chains and break their hold.”',
            replyLines: [
              {
                speaker: 'vesper',
                name: 'Vesper',
                portrait: 'vesper',
                rightPortrait: 'hero',
                expression: 'tense',
                text: 'That trail points straight to Zephyria beneath the Fallen Crown—but if we skip the western docks, we fight that storm with empty decks.',
              },
            ],
          },
        ],
      },
      {
        speaker: 'vesper',
        name: 'Vesper',
        portrait: 'vesper',
        rightPortrait: 'hero',
        expression: 'tense',
        fx: 'lantern_flicker',
        text: 'Then Cloudrest Isle and Zephyr Haven first. My lantern’s flame keeps tilting east—Malakor already passed this cloudline ahead of us.',
      },
    ],
    chronicleTitle: 'Act III · Ascent to Aetheris',
    chronicleSummary:
      'Following Malakor’s trail north beyond Terravora, the Vanguard breached the cloudline into the shattered sky-archipelago of Aetheris.',
  },
  {
    id: 'act3_azure_quay_pre',
    act: 'act3',
    kind: 'pre_boss',
    title: 'Act III · III-4–5',
    subtitle: 'Azure Quay Updraft Docks',
    vignette: 'azure_quay_docks',
    lanternTone: 'cyan',
    enemyName: 'Tide-Harbor Captain',
    lines: [
      {
        speaker: 'rowan',
        name: 'Rowan Hale',
        portrait: 'rowan',
        rightPortrait: 'hero',
        expression: 'tense',
        text: 'Every air-lift out of the sea lanes funnels through Azure Quay. Break the Tide-Harbor Captain and our supply fleet can climb straight into the clouds.',
      },
      {
        speaker: 'enemy',
        name: 'Tide-Harbor Captain',
        portrait: 'tide_harbor_captain',
        rightPortrait: 'vesper',
        expression: 'smirk',
        fx: 'shake',
        text: 'Turn your keels around, land-rats! Nothing sails north without paying Zephyria’s gale toll—and I collect in anchor chains and blood!',
      },
      {
        speaker: 'vesper',
        name: 'Vesper',
        portrait: 'vesper',
        rightPortrait: 'tide_harbor_captain',
        expression: 'injured',
        text: 'Those aren’t harbor guards behind him—half the dockhands are locked in iron collars! He’s bleeding both continents dry for the sky-citadels.',
      },
      {
        speaker: 'hero',
        name: 'Vanguard',
        portrait: 'hero',
        rightPortrait: 'tide_harbor_captain',
        expression: 'tense',
        text: 'Drop the lift-keys and open the updraft gates.',
        mageText: 'Step away from those wind-valves, Captain. One spark through that brass manifold and your whole quay goes adrift.',
        choices: [
          {
            id: 'a3_quay_force',
            label: '“We don’t pay tolls to pirates wearing a Sovereign’s crest.”',
            replyLines: [
              {
                speaker: 'enemy',
                name: 'Tide-Harbor Captain',
                portrait: 'tide_harbor_captain',
                rightPortrait: 'hero',
                expression: 'tense',
                text: 'Then try climbing without my winches! Harpooners, pin their bow to the sea-wall!',
              },
            ],
          },
          {
            id: 'a3_quay_warn',
            label: '“Give up the quay and your crew sails home alive.”',
            replyLines: [
              {
                speaker: 'enemy',
                name: 'Tide-Harbor Captain',
                portrait: 'tide_harbor_captain',
                rightPortrait: 'hero',
                expression: 'smirk',
                text: 'Home? If I drop this gate, Zephyria drops my ship through the clouds. Draw steel—at least I die on a deck!',
              },
            ],
          },
        ],
      },
      {
        speaker: 'rowan',
        name: 'Rowan Hale',
        portrait: 'rowan',
        rightPortrait: 'hero',
        expression: 'neutral',
        text: 'Cut the mooring cables on my mark. Azure Quay opens to the Vanguard tonight!',
      },
    ],
    chronicleTitle: 'Act III · Updrafts of Azure Quay',
    chronicleSummary:
      'The Vanguard fought through the harbor sea-wall of Azure Quay to reopen the updraft lifts joining Pelagos and Terravora to the skies.',
  },
  {
    id: 'act3_sky_pagoda_open',
    act: 'act3',
    kind: 'post_boss',
    title: 'The Hundred-Tier Spire',
    subtitle: 'Sky Pagoda · Aetheris',
    vignette: 'sky_pagoda_spire',
    lanternTone: 'cyan',
    lines: [
      {
        speaker: 'vesper',
        name: 'Vesper',
        portrait: 'vesper',
        rightPortrait: 'hero',
        expression: 'tense',
        text: 'Look up past the cloudline between Azure Quay and Stormtalon Rock. That floating pagoda isn’t a pirate fortress—it’s the storm-anchor that keeps Aetheris from drifting apart into the void.',
      },
      {
        speaker: 'lyra',
        name: 'Sister Lyra',
        portrait: 'lyra',
        rightPortrait: 'vesper',
        expression: 'neutral',
        text: 'Pelagos calmed the tides with crystal hymns. Terravora braced its mountains with iron veins. Here in Aetheris, the first Sky-Wardens braided ten gale-wings into a single spire to tame the upper winds before Halcyon Crown ever rose.',
        mageText: 'Every eave of that pagoda rings like a tuning fork. Whoever forged the ancient seals understood the Veil far better than our academies do.',
      },
      {
        speaker: 'garrik',
        name: 'Garrik Stonebrow',
        portrait: 'garrik',
        rightPortrait: 'hero',
        expression: 'tense',
        text: 'Now the tempest north of Stormtalon is tearing at its chains, and only ancient sky-sentinels still patrol those hundred tiers. If you can climb without faltering, no storm on Aetheris will break you.',
      },
      {
        speaker: 'vesper',
        name: 'Vesper',
        portrait: 'vesper',
        rightPortrait: 'hero',
        expression: 'smirk',
        text: 'One hundred tiers, ten storm-wings, zero keys—just you against the height of the sky. Take back the Abyssal Prisms, Relic Dust, and Lockstones sealed at the summit!',
      },
      {
        speaker: 'hero',
        name: 'Vanguard',
        portrait: 'hero',
        rightPortrait: 'lyra',
        expression: 'neutral',
        text: 'A hundred tiers to prove our strength—and keep the sky from fracturing.',
        mageText: 'If the first Sky-Wardens left their ward-craft inside those upper tiers, I intend to read every line of it.',
      },
    ],
    chronicleTitle: 'Act III · Anchor of the Ten Wings',
    chronicleSummary:
      'Floating above Azure Quay to tether Aetheris’s drifting isles against the void-gales of Halcyon Crown, the 100-tier Sky Pagoda challenges solo champions for Abyssal Prisms, Relic Dust, and Lockstones.',
  },
  {
    id: 'act3_stormtalon_pre',
    act: 'act3',
    kind: 'pre_boss',
    title: 'Act III · III-11',
    subtitle: 'Stormtalon Rock',
    vignette: 'stormtalon_rock',
    lanternTone: 'violet',
    enemyName: 'Stormtalon Raider',
    lines: [
      {
        speaker: 'vesper',
        name: 'Vesper',
        portrait: 'vesper',
        rightPortrait: 'hero',
        expression: 'tense',
        fx: 'shake',
        text: 'Watch the ballista nests above the cloudline—Stormtalon’s pirates have been shelling every skiff trying to reach Halcyon Crown!',
      },
      {
        speaker: 'enemy',
        name: 'Stormtalon Raider',
        portrait: 'stormtalon_raider',
        rightPortrait: 'vesper',
        expression: 'smirk',
        text: 'The skies belong to the fleet with the sharpest grapples! Cut their sails and loot their cores!',
      },
      {
        speaker: 'garrik',
        name: 'Garrik Stonebrow',
        portrait: 'garrik',
        rightPortrait: 'stormtalon_raider',
        expression: 'tense',
        text: 'Look at those iron tips on their bolts—that’s Terravora slag! Somebody’s been smuggling our forge metal up the wind-currents!',
      },
      {
        speaker: 'enemy',
        name: 'Stormtalon Raider',
        portrait: 'stormtalon_raider',
        rightPortrait: 'hero',
        expression: 'smirk',
        fx: 'lantern_flicker',
        text: 'Ask the masked envoy who paid us double to keep your banner pinned west! He didn’t care if you lived—only that you arrived late!',
      },
      {
        speaker: 'hero',
        name: 'Vanguard',
        portrait: 'hero',
        rightPortrait: 'stormtalon_raider',
        expression: 'tense',
        text: 'Malakor’s buying time for something at the Crown.',
        mageText: 'Those bolts are etched with violet counter-sigils. Malakor didn’t just hire mercenaries—he armed them to stall my arcane reserves.',
        choices: [
          {
            id: 'a3_talon_charge',
            label: '“Rush the nests before they reload another volley!”',
            replyLines: [
              {
                speaker: 'garrik',
                name: 'Garrik Stonebrow',
                portrait: 'garrik',
                rightPortrait: 'hero',
                expression: 'smirk',
                text: 'Now you speak Terravora! Shields up—we crack that ridge in one charge!',
              },
            ],
          },
          {
            id: 'a3_talon_trace',
            label: '“Keep one officer standing. I want Malakor’s route.”',
            replyLines: [
              {
                speaker: 'vesper',
                name: 'Vesper',
                portrait: 'vesper',
                rightPortrait: 'hero',
                expression: 'tense',
                text: 'Good call. Break the raider’s line and we’ll pry every chart out of his cabin.',
              },
            ],
          },
        ],
      },
    ],
    chronicleTitle: 'Act III · Breaking Stormtalon Rock',
    chronicleSummary:
      'Assaulting Stormtalon’s pirate pinnacle, the Vanguard silenced the ballista blockade guarding the eastern sky-lanes and uncovered Malakor’s smuggling trail.',
  },
  {
    id: 'act3_ch2_cloudspire_pre',
    act: 'act3',
    kind: 'pre_boss',
    title: 'Act III · Chapter 2',
    subtitle: 'Cloudspire Citadel',
    vignette: 'cloudspire_citadel',
    lanternTone: 'cyan',
    enemyName: 'Aether-Commander',
    lines: [
      {
        speaker: 'vesper',
        name: 'Vesper',
        portrait: 'vesper',
        rightPortrait: 'hero',
        expression: 'tense',
        text: 'There it is—Cloudspire Citadel, turning right above the sunken wreck of the Fallen Crown. Its brass wind-rings are pumping storm energy straight into the northern sky!',
      },
      {
        speaker: 'enemy',
        name: 'Aether-Commander',
        portrait: 'aether_commander',
        rightPortrait: 'vesper',
        expression: 'tense',
        fx: 'shake',
        text: 'Earth-walkers have no claim above the clouds! By decree of Lady Zephyria, your air-skiffs burn on these brass rings!',
      },
      {
        speaker: 'lyra',
        name: 'Sister Lyra',
        portrait: 'lyra',
        rightPortrait: 'aether_commander',
        expression: 'injured',
        text: 'Wait—that brass astrolabe isn’t powering a weapon. It’s spinning backward, draining every ounce of golden Light from the upper clouds down into the sea below!',
        mageText: 'Commander, stop the rings! You’ve inverted the harmonic conduits—Cloudspire isn’t defending Aetheris, it’s feeding a breach beneath it!',
      },
      {
        speaker: 'enemy',
        name: 'Aether-Commander',
        portrait: 'aether_commander',
        rightPortrait: 'hero',
        expression: 'neutral',
        text: 'I hold the gate. I do not question the wind-scrolls. If you want the rings still, take the key from my armor.',
      },
      {
        speaker: 'hero',
        name: 'Vanguard',
        portrait: 'hero',
        rightPortrait: 'aether_commander',
        expression: 'tense',
        text: 'Three continents have paid for blind obedience. Stand aside or fall with the gate.',
        choices: [
          {
            id: 'a3_cloud_reason',
            label: '“Look at your own astrolabe—the needle is bleeding violet!”',
            replyLines: [
              {
                speaker: 'enemy',
                name: 'Aether-Commander',
                portrait: 'aether_commander',
                rightPortrait: 'hero',
                expression: 'tense',
                text: '…I saw it turn three nights ago. Lady Zephyria swore the storm would seal itself. Prove me wrong with steel, Vanguard.',
              },
            ],
          },
          {
            id: 'a3_cloud_strike',
            label: '“No more words. We shut those rings down now.”',
            replyLines: [
              {
                speaker: 'vesper',
                name: 'Vesper',
                portrait: 'vesper',
                rightPortrait: 'hero',
                expression: 'tense',
                text: 'Watch the lightning arcs across the inner ring—strike the Commander when the gears pause!',
              },
            ],
          },
        ],
      },
    ],
    chronicleTitle: 'Act III · Siege of Cloudspire',
    chronicleSummary:
      'At the heart of Aetheris, the Vanguard stormed Cloudspire Citadel’s spinning brass rings to sever the storm-current feeding the eastern spires.',
  },
  {
    id: 'act3_cloudspire_post',
    act: 'act3',
    kind: 'post_boss',
    title: 'The Brass Rings Still',
    subtitle: 'Cloudspire Citadel Liberated',
    vignette: 'cloudspire_dawn',
    lanternTone: 'amber',
    lines: [
      {
        speaker: 'vesper',
        name: 'Vesper',
        portrait: 'vesper',
        rightPortrait: 'hero',
        expression: 'smirk',
        fx: 'flash_white',
        text: 'Cloudspire’s astrolabe is humming clear gold again! Look east—the fog barrier shielding Halcyon and Solaris just shattered!',
      },
      {
        speaker: 'enemy',
        name: 'Aether-Commander',
        portrait: 'aether_commander',
        rightPortrait: 'hero',
        expression: 'injured',
        text: 'Take my bronze ring-key. Zephyria locked the central spire so no scout could see the sea-crater directly beneath us… the clouds aren’t hiding an invasion fleet. They’re hiding a scar.',
      },
      {
        speaker: 'rowan',
        name: 'Rowan Hale',
        portrait: 'rowan',
        rightPortrait: 'vesper',
        expression: 'tense',
        text: 'First Thalassa’s reef, then Bramok’s iron rift, now this. Every ruler across Astralis is guarding a different fracture of the same mirror.',
      },
      {
        speaker: 'hero',
        name: 'Vanguard',
        portrait: 'hero',
        rightPortrait: 'vesper',
        expression: 'neutral',
        text: 'Hold the central citadel and keep the slipstream open. Halcyon, Solaris, and Tempest Eyrie are next.',
        mageText: 'Copy the brass star-charts before the dust settles. When we reach the Fallen Crown, I want to know exactly what we’re sealing.',
      },
      {
        speaker: 'lyra',
        name: 'Sister Lyra',
        portrait: 'lyra',
        rightPortrait: 'hero',
        expression: 'neutral',
        text: 'Let the garrison rest an hour under clear gold light. Whatever waits beyond Solaris will leave little room to breathe.',
      },
    ],
    chronicleTitle: 'Act III · Rings of Cloudspire Restored',
    chronicleSummary:
      'With the Aether-Commander defeated, Cloudspire Citadel’s astrolabe shifted back to gold, revealing the eastern high-altitude dominions and the truth of the scar below.',
  },
  {
    id: 'act3_ch3_halcyon_pre',
    act: 'act3',
    kind: 'pre_boss',
    title: 'Act III · Chapter 3',
    subtitle: 'Halcyon Crown',
    vignette: 'halcyon_crown',
    lanternTone: 'amber',
    enemyName: 'Gale Archon',
    lines: [
      {
        speaker: 'garrik',
        name: 'Garrik Stonebrow',
        portrait: 'garrik',
        rightPortrait: 'hero',
        expression: 'tense',
        text: 'Feels strange seeing sunlit marble floating miles above salt water. Every sky-archon up here fights like the world ends if we touch the Crown.',
      },
      {
        speaker: 'enemy',
        name: 'Gale Archon',
        portrait: 'gale_archon',
        rightPortrait: 'garrik',
        expression: 'neutral',
        text: 'It might, dwarven smith. Halcyon’s pillars are the last calm wind between the living continents and the tear above the Fallen Crown.',
      },
      {
        speaker: 'vesper',
        name: 'Vesper',
        portrait: 'vesper',
        rightPortrait: 'gale_archon',
        expression: 'tense',
        text: 'Calm? Your patrols shot down refugee skiffs from Pelagos! You don’t guard a seal by locking the rest of Astralis out of the sky!',
      },
      {
        speaker: 'enemy',
        name: 'Gale Archon',
        portrait: 'gale_archon',
        rightPortrait: 'hero',
        expression: 'smirk',
        fx: 'shake',
        text: 'Mercy drifts like chaff in a hurricane. Show me steel worthy of carrying the weight of the high winds—then pass!',
      },
      {
        speaker: 'hero',
        name: 'Vanguard',
        portrait: 'hero',
        rightPortrait: 'gale_archon',
        expression: 'tense',
        text: 'We broke Pelagos’s chains and Terravora’s stone. Your gale won’t turn us back.',
        mageText: 'Those pillars resonate cleanly when struck in counter-tempo. Watch the updrafts—break the Archon’s rhythm and the seal yields.',
        choices: [
          {
            id: 'a3_halc_vow',
            label: '“We’re not here to break the Crown—we’re here to end what’s rotting it.”',
            replyLines: [
              {
                speaker: 'enemy',
                name: 'Gale Archon',
                portrait: 'gale_archon',
                rightPortrait: 'hero',
                expression: 'neutral',
                text: 'Bold words for a mortal standing on open sky. Raise your weapon—let the pillars judge your oath.',
              },
            ],
          },
          {
            id: 'a3_halc_direct',
            label: '“Test us yourself, Archon. Winner holds Halcyon.”',
            replyLines: [
              {
                speaker: 'garrik',
                name: 'Garrik Stonebrow',
                portrait: 'garrik',
                rightPortrait: 'hero',
                expression: 'smirk',
                text: 'Steady boots, Vanguard. Let’s remind these wind-priests how heavy solid iron hits.',
              },
            ],
          },
        ],
      },
    ],
    chronicleTitle: 'Act III · Pillars of the High Slipstream',
    chronicleSummary:
      'Fighting across Halcyon Crown, the Vanguard dismantled the first eastern sky-anchor shielding the Fallen Crown.',
  },
  {
    id: 'act3_solaris_pre',
    act: 'act3',
    kind: 'pre_boss',
    title: 'Act III · III-21–24',
    subtitle: 'Solaris Sky-Citadel',
    vignette: 'solaris_citadel',
    lanternTone: 'amber',
    enemyName: 'Solaris Praetor',
    lines: [
      {
        speaker: 'enemy',
        name: 'Solaris Praetor',
        portrait: 'solaris_praetor',
        rightPortrait: 'vesper',
        expression: 'tense',
        fx: 'flash_white',
        text: 'By dawn-fire and gale-oath, none shall descend upon the Fallen Crown! Draw your steel beneath the blinding dome of Solaris!',
      },
      {
        speaker: 'lyra',
        name: 'Sister Lyra',
        portrait: 'lyra',
        rightPortrait: 'solaris_praetor',
        expression: 'injured',
        text: 'Wait—the mirrors along that dome are cracked with soot! Solaris wasn’t just holding us out… it’s been burning away shadows trying to climb *up* from the Eyrie!',
      },
      {
        speaker: 'vesper',
        name: 'Vesper',
        portrait: 'vesper',
        rightPortrait: 'hero',
        expression: 'tense',
        text: 'Solaris is the last shield locking Tempest Eyrie and the Fallen Crown! Break their Praetor and the eye of the storm opens!',
      },
      {
        speaker: 'enemy',
        name: 'Solaris Praetor',
        portrait: 'solaris_praetor',
        rightPortrait: 'hero',
        expression: 'smirk',
        text: 'You survived the ocean and the stone—now prove your banner doesn’t turn to ash beneath true sun-iron!',
      },
      {
        speaker: 'hero',
        name: 'Vanguard',
        portrait: 'hero',
        rightPortrait: 'solaris_praetor',
        expression: 'neutral',
        text: 'Keep your dawn-fire burning. We’ll finish the fight beneath the domes.',
        mageText: 'Solaris’s mirrored ceiling doubles every beam—angle your guard low and break the Praetor’s refraction stance!',
      },
    ],
    chronicleTitle: 'Act III · Dawn Over Solaris',
    chronicleSummary:
      'Beneath the golden domes of Solaris Sky-Citadel, the Vanguard overcame the Praetor’s radiant phalanx to unseal Tempest Eyrie.',
  },
  {
    id: 'act3_tempest_eyrie_pre',
    act: 'act3',
    kind: 'pre_boss',
    title: 'Act III · III-25–30',
    subtitle: 'Tempest Eyrie',
    vignette: 'tempest_eyrie',
    lanternTone: 'violet',
    enemyName: 'Storm-Seraph',
    lines: [
      {
        speaker: 'vesper',
        name: 'Vesper',
        portrait: 'vesper',
        rightPortrait: 'hero',
        expression: 'tense',
        fx: 'shake',
        text: 'Lightning is tearing right through our shields up here! The Storm-Seraph guards the northern key to Zephyria’s throne.',
      },
      {
        speaker: 'enemy',
        name: 'Storm-Seraph',
        portrait: 'storm_seraph',
        rightPortrait: 'hero',
        expression: 'neutral',
        fx: 'flash_violet',
        text: 'I am the thunder before the Sovereign’s wrath! Fall into the sea below, specks of ash!',
      },
      {
        speaker: 'garrik',
        name: 'Garrik Stonebrow',
        portrait: 'garrik',
        rightPortrait: 'storm_seraph',
        expression: 'injured',
        text: 'My ears are ringing like an anvil! Watch those feathered arcs—they’re spitting violet between every gold bolt!',
      },
      {
        speaker: 'enemy',
        name: 'Storm-Seraph',
        portrait: 'storm_seraph',
        rightPortrait: 'vesper',
        expression: 'tense',
        text: 'The Sovereign wept when the sky turned violet, yet still she kept the lock! Neither Void nor Vanguard touches her Crown!',
      },
      {
        speaker: 'hero',
        name: 'Vanguard',
        portrait: 'hero',
        rightPortrait: 'storm_seraph',
        expression: 'tense',
        text: 'Then Zephyria’s fighting the same nightmare we are—just hiding from it.',
        mageText: 'The Seraph’s wings are siphoning ambient rift-static to regenerate its shield. Sever the storm-charge with one focused volley!',
        choices: [
          {
            id: 'a3_eyrie_break',
            label: '“Bring the Seraph down—open the sky to the Crown!”',
            replyLines: [
              {
                speaker: 'vesper',
                name: 'Vesper',
                portrait: 'vesper',
                rightPortrait: 'hero',
                expression: 'smirk',
                text: 'Lantern’s locked on its silhouette through the thunderhead. All together—strike!',
              },
            ],
          },
          {
            id: 'a3_eyrie_pity',
            label: '“Tell Zephyria she doesn’t have to hold the Veil alone.”',
            replyLines: [
              {
                speaker: 'enemy',
                name: 'Storm-Seraph',
                portrait: 'storm_seraph',
                rightPortrait: 'hero',
                expression: 'injured',
                text: 'Tell her yourself—if you survive the thunder that breaks mountains!',
              },
            ],
          },
        ],
      },
    ],
    chronicleTitle: 'Act III · Thunder of Tempest Eyrie',
    chronicleSummary:
      'At Aetheris’s highest storm-peak, the Vanguard shattered the Storm-Seraph’s lightning ring before descending toward the Fallen Crown.',
  },
  {
    id: 'act3_armada_pre',
    act: 'act3',
    kind: 'pre_boss',
    title: 'Sky-Armada Stronghold',
    subtitle: 'Tempest Armada',
    vignette: 'tempest_armada',
    lanternTone: 'violet',
    enemyName: 'High Dread-Admiral Vael',
    lines: [
      {
        speaker: 'rowan',
        name: 'Rowan Hale',
        portrait: 'rowan',
        rightPortrait: 'hero',
        expression: 'smirk',
        text: 'There’s the flagship feeding every sky-raid across Aetheris! Take out Dread-Admiral Vael and their whole pirate armada breaks.',
      },
      {
        speaker: 'enemy',
        name: 'High Dread-Admiral Vael',
        portrait: 'admiral_vael',
        rightPortrait: 'vesper',
        expression: 'smirk',
        fx: 'shake',
        text: 'All broadsides on the Vanguard skiff! Nobody walks off the Tempest Armada alive—least of all a harbor hound from Pelagos!',
      },
      {
        speaker: 'rowan',
        name: 'Rowan Hale',
        portrait: 'rowan',
        rightPortrait: 'admiral_vael',
        expression: 'tense',
        text: 'You used to escort grain ships through the northern strait, Vael! What did Zephyria—or Malakor—promise you to burn your own lanes?',
      },
      {
        speaker: 'enemy',
        name: 'High Dread-Admiral Vael',
        portrait: 'admiral_vael',
        rightPortrait: 'hero',
        expression: 'tense',
        text: 'Safe skies when the Veil drops! Nobody wants to be tethered to a sinking continent when the rift opens wide! Now board or sink!',
      },
      {
        speaker: 'hero',
        name: 'Vanguard',
        portrait: 'hero',
        rightPortrait: 'admiral_vael',
        expression: 'tense',
        text: 'We don’t buy survival by burning the harbors below. Clear the deck!',
        mageText: 'Their powder-core below decks is humming with stolen abyssal salt. One clean breach disables their broadside cannons!',
      },
    ],
    chronicleTitle: 'Act III · Fall of the Tempest Armada',
    chronicleSummary:
      'Storming the floating dread-fortress of the Tempest Armada, the Vanguard routed High Dread-Admiral Vael and halted Aetheris pirate raids.',
  },
  {
    id: 'act3_ch4_zephyria_pre',
    act: 'act3',
    kind: 'pre_boss',
    title: 'Act III · Finale',
    subtitle: 'Crown of Zephyria',
    vignette: 'zephyria_crown',
    lanternTone: 'violet',
    enemyName: 'Zephyria, Sovereign of the Gale',
    lines: [
      {
        speaker: 'enemy',
        name: 'Zephyria, Sovereign of the Gale',
        portrait: 'zephyria',
        rightPortrait: 'hero',
        expression: 'smirk',
        fx: 'flash_violet',
        text: 'You drowned Thalassa’s throne and shattered Bramok’s ridge—yet you still think mortal steel can outrace the storm itself? Kneel beneath the Fallen Crown!',
      },
      {
        speaker: 'vesper',
        name: 'Vesper',
        portrait: 'vesper',
        rightPortrait: 'zephyria',
        expression: 'tense',
        fx: 'lantern_flicker',
        text: 'My lantern just froze mid-flame! Look above her wings—the storm clouds aren’t circling Aetheris. They’re circling a crack in the sky itself!',
      },
      {
        speaker: 'enemy',
        name: 'Zephyria, Sovereign of the Gale',
        portrait: 'zephyria',
        rightPortrait: 'hero',
        expression: 'injured',
        text: 'Finally you see it! Three continents built cages of tide, iron, and wind to keep the eye above this reef shut. And here you stand—breaking every lock!',
      },
      {
        speaker: 'lyra',
        name: 'Sister Lyra',
        portrait: 'lyra',
        rightPortrait: 'zephyria',
        expression: 'tense',
        text: 'Your lock is failing, Sovereign! Keeping Astralis shattered and bleeding won’t seal the Abyss—only united Light can hold what’s pressing through!',
        mageText: 'The harmonic braid above the Crown is frayed down to one thread! We have to take the gale-core from Zephyria and re-weave the seal ourselves!',
      },
      {
        speaker: 'hero',
        name: 'Vanguard',
        portrait: 'hero',
        rightPortrait: 'zephyria',
        expression: 'tense',
        text: 'We didn’t come to shatter your seal, Zephyria.',
        choices: [
          {
            id: 'a3_zeph_stand',
            label: '“We came to unite Pelagos, Terravora, and Aetheris against what’s behind you.”',
            replyLines: [
              {
                speaker: 'enemy',
                name: 'Zephyria, Sovereign of the Gale',
                portrait: 'zephyria',
                rightPortrait: 'hero',
                expression: 'tense',
                text: 'Then break me first! If you cannot survive my storm, you will not draw a single breath before His gaze!',
              },
            ],
          },
          {
            id: 'a3_zeph_end',
            label: '“Step down before the Veil swallows your own throne.”',
            replyLines: [
              {
                speaker: 'enemy',
                name: 'Zephyria, Sovereign of the Gale',
                portrait: 'zephyria',
                rightPortrait: 'hero',
                expression: 'smirk',
                fx: 'shake',
                text: 'A Sovereign never surrenders the eye of the hurricane! Draw, Vanguard—let the Fallen Crown judge the final heir of the Light!',
              },
            ],
          },
        ],
      },
      {
        speaker: 'vesper',
        name: 'Vesper',
        portrait: 'vesper',
        rightPortrait: 'hero',
        expression: 'tense',
        fx: 'shake',
        text: 'Every skill you’ve forged across Pelagos, Terravora, and Aetheris—unleash it now and break the Sovereign of the Gale!',
      },
    ],
    chronicleTitle: 'Act III · Duel Beneath the Fallen Crown',
    chronicleSummary:
      'Upon the reef-ringed ruin of the Fallen Crown beneath Cloudspire, the Vanguard confronted Zephyria, Sovereign of the Gale.',
  },
  {
    id: 'act3_ch4_zephyria_post',
    act: 'act3',
    kind: 'post_boss',
    title: 'Liberation of Aetheris',
    subtitle: 'Clear Skies Over Astralis',
    vignette: 'aetheris_clear_skies',
    lanternTone: 'amber',
    lines: [
      {
        speaker: 'vesper',
        name: 'Vesper',
        portrait: 'vesper',
        rightPortrait: 'hero',
        expression: 'smirk',
        fx: 'flash_white',
        text: 'The hurricane rings are slowing—look! Blue sky is pouring through the cloudline from Cloudrest all the way to Solaris! Aetheris is free!',
      },
      {
        speaker: 'rowan',
        name: 'Rowan Hale',
        portrait: 'rowan',
        rightPortrait: 'hero',
        expression: 'smirk',
        text: 'Every harbor town and sky-dock just lit their signal braziers gold. We actually reclaimed three continents.',
      },
      {
        speaker: 'enemy',
        name: 'Zephyria, Sovereign of the Gale',
        portrait: 'zephyria',
        rightPortrait: 'hero',
        expression: 'injured',
        text: 'You held… where even the old wardens buckled. Take the gale-crest—do not waste this breath of blue sky. Listen closely to the silence.',
      },
      {
        speaker: 'garrik',
        name: 'Garrik Stonebrow',
        portrait: 'garrik',
        rightPortrait: 'vesper',
        expression: 'neutral',
        text: 'Wait… the wind stopped dead. Not a single sail is snapping across the whole harbor. Why is my hammer humming cold?',
      },
      {
        speaker: 'vesper',
        name: 'Vesper',
        portrait: 'vesper',
        rightPortrait: 'hero',
        expression: 'tense',
        fx: 'lantern_flicker',
        text: 'Far to the south and west, the ember-horizon is glowing brighter than ever… and right above the Fallen Crown, the sky just turned the color of spilled ink.',
        mageText: 'Vanguard—look straight up! The mana across all three continents is snapping toward a single point above the reef!',
      },
    ],
    chronicleTitle: 'Act III · Aetheris Reclaimed',
    chronicleSummary:
      'With Zephyria defeated beneath the Fallen Crown, the tempest over Aetheris broke—only for an unnatural stillness to settle above the liberated sky-archipelago.',
  },
  {
    id: 'act3_nyxor_tear_epilogue',
    act: 'act3',
    kind: 'post_boss',
    title: 'The Myth Tears Open',
    subtitle: 'Beyond the Fallen Crown',
    vignette: 'nyxor_banished',
    lanternTone: 'violet',
    lines: [
      {
        speaker: 'narrator',
        name: 'Chronicle',
        portrait: 'narrator',
        expression: 'tense',
        fx: 'flash_violet',
        text: 'Above the golden domes of Aetheris, noon cracked like painted glass. A vertical seam of violet darkness tore downward from cloudline to sea.',
      },
      {
        speaker: 'malakor',
        name: 'Malakor, Rift-Mask Envoy',
        portrait: 'malakor',
        rightPortrait: 'vesper',
        expression: 'smirk',
        fx: 'shake',
        text: 'Three seals down, little lantern-bearer. Pelagos’s tide, Terravora’s stone, Aetheris’s gale—you even swept the guardians off the board for us. My master sends his gratitude.',
      },
      {
        speaker: 'enemy',
        name: 'Nyxor, Sovereign of the Veil',
        portrait: 'nyxor',
        rightPortrait: 'hero',
        expression: 'smirk',
        fx: 'flash_violet',
        text: 'So small, so bright, so stubborn. You mistook the locks for chains and called my doorway victory. Raise your lantern, Vanguard—let me see the spark before the myth burns out.',
      },
      {
        speaker: 'vesper',
        name: 'Vesper',
        portrait: 'vesper',
        rightPortrait: 'nyxor',
        expression: 'injured',
        fx: 'lantern_flicker',
        text: 'I can’t hold the flame steady—every brazier from Valenport to Solaris is leaning toward that voice! Back away from the edge!',
      },
      {
        speaker: 'enemy',
        name: 'Nyxor, Sovereign of the Veil',
        portrait: 'nyxor',
        rightPortrait: 'hero',
        expression: 'neutral',
        text: 'Keep your peace while the ember-continent awakens to the southwest. When the furnace of Pyrothar spills open, we will finish this song across the whole of Astralis.',
      },
      {
        speaker: 'hero',
        name: 'Vanguard',
        portrait: 'hero',
        rightPortrait: 'vesper',
        expression: 'tense',
        fx: 'flash_white',
        text: 'Let him watch. We reclaimed three continents from his lieutenants—when the next shore burns, we’ll be waiting.',
        mageText: 'Every rune I’ve carved across Pelagos, Terravora, and Aetheris holds the seam’s signature now. Next time Nyxor opens a door, we answer on our terms.',
        choices: [
          {
            id: 'a3_nyx_defiant',
            label: '“Raise every signal brazier gold. Tell Astralis the sky still holds.”',
            replyLines: [
              {
                speaker: 'lyra',
                name: 'Sister Lyra',
                portrait: 'lyra',
                rightPortrait: 'hero',
                expression: 'neutral',
                text: 'They are already answering, Vanguard. Look down—Pelagos, Terravora, and Aetheris burn gold as one.',
              },
            ],
          },
          {
            id: 'a3_nyx_prepare',
            label: '“Turn the fleet southwest. We forge for the ember-horizon next.”',
            replyLines: [
              {
                speaker: 'garrik',
                name: 'Garrik Stonebrow',
                portrait: 'garrik',
                rightPortrait: 'hero',
                expression: 'smirk',
                text: 'Now that’s a war cry. Give me anvil time and Abyssal Prisms—we’ll meet fire with steel forged above the clouds.',
              },
            ],
          },
        ],
      },
      {
        speaker: 'narrator',
        name: 'Chronicle',
        portrait: 'narrator',
        expression: 'neutral',
        text: 'The tear narrowed back to a pulsing violet scar above the Fallen Crown—leaving three liberated continents standing beneath an unfinished sky.',
      },
    ],
    chronicleTitle: 'Act III Finale · The Myth Tears Open',
    chronicleSummary:
      'In the hush following Zephyria’s defeat, Malakor hailed the fracture of the third seal as Nyxor himself looked down through a violet tear above the Fallen Crown—pointing toward the glowing ember-horizon ahead.',
  },
];

export const STORY_BATTLE_BARKS: Record<string, BattleBarkDef[]> = {
  'The Siegebreaker': [
    {
      id: 'bark_siege_start',
      speaker: 'vesper',
      name: 'Vesper',
      lanternTone: 'cyan',
      text: 'Hold the sea-chain! Don’t let that black ram reach the towers!',
    },
    {
      id: 'bark_siege_55',
      triggerHpPct: 55,
      speaker: 'boss',
      name: 'The Siegebreaker',
      lanternTone: 'cyan',
      text: 'The last harbor in Pelagos goes dark tonight!',
    },
  ],
  'Valkor, Void-Warden': [
    {
      id: 'bark_valkor_start',
      speaker: 'boss',
      name: 'General Valkor',
      lanternTone: 'cyan',
      text: 'I answer to the Demon King alone! Freeze in the rime!',
    },
    {
      id: 'bark_valkor_55',
      triggerHpPct: 55,
      speaker: 'vesper',
      name: 'Vesper',
      lanternTone: 'violet',
      text: 'Look at the pillars behind him. Those purple cracks aren’t his magic.',
    },
  ],
  'Pyra, Cinder Warlord': [
    {
      id: 'bark_pyra_start',
      speaker: 'boss',
      name: 'General Pyra',
      lanternTone: 'amber',
      text: 'Keep off my furnace wall! You have no idea what you’re waking!',
    },
    {
      id: 'bark_pyra_50',
      triggerHpPct: 50,
      speaker: 'vesper',
      name: 'Vesper',
      lanternTone: 'violet',
      text: 'She isn’t holding us back from Solstice. She’s holding the sea down!',
    },
  ],
  'Malakor, Rift-Mask Envoy': [
    {
      id: 'bark_malakor_55',
      triggerHpPct: 55,
      speaker: 'boss',
      name: 'Malakor',
      lanternTone: 'violet',
      text: 'Mind the depth-charts. The real prize waits in Terravora.',
    },
  ],
  'Thalassa': [
    {
      id: 'bark_thalassa_start',
      speaker: 'vesper',
      name: 'Vesper',
      lanternTone: 'violet',
      text: 'My lantern burned pure violet! Watch the surging surf!',
    },
    {
      id: 'bark_thalassa_50',
      triggerHpPct: 50,
      speaker: 'boss',
      name: 'Thalassa',
      lanternTone: 'violet',
      text: 'Marvel at the iron hammer if it comforts you, mortal.',
    },
  ],
  'Dune-Reaver': [
    {
      id: 'bark_dune_start',
      speaker: 'boss',
      name: 'Dune-Reaver',
      lanternTone: 'amber',
      text: 'Fresh boots on Terravora sand! Pay the canyon toll in shining steel!',
    },
  ],
  'Strait Breaker': [
    {
      id: 'bark_strait_start',
      speaker: 'vesper',
      name: 'Vesper',
      lanternTone: 'amber',
      text: 'Guard his heavy telegraphs and break his Stagger bar on the bridge!',
    },
    {
      id: 'bark_strait_50',
      triggerHpPct: 50,
      speaker: 'boss',
      name: 'Strait Breaker',
      lanternTone: 'violet',
      text: 'The envoy claimed this canyon with violet gold! You shall not cross!',
    },
  ],
  'Stone Marshal': [
    {
      id: 'bark_marshal_start',
      speaker: 'boss',
      name: 'Stone Marshal',
      lanternTone: 'amber',
      text: 'Eight walls stand behind my shield! None march deeper into Terravora!',
    },
    {
      id: 'bark_marshal_50',
      triggerHpPct: 50,
      speaker: 'vesper',
      name: 'Vesper',
      lanternTone: 'violet',
      text: 'He’s bracing against something far below the palace floor!',
    },
  ],
  'Ironvein Warden': [
    {
      id: 'bark_ironvein_start',
      speaker: 'boss',
      name: 'Ironvein Warden',
      lanternTone: 'violet',
      text: 'Every pickaxe in Cragspire feeds the Rift-Titan’s core!',
    },
  ],
  'Sunforge Archon': [
    {
      id: 'bark_archon_start',
      speaker: 'boss',
      name: 'Sunforge Archon',
      lanternTone: 'amber',
      text: 'Into the crucible, Vanguard! Ash and slag remember no names!',
    },
  ],
  'Bramok, Titan of the Split Mesa': [
    {
      id: 'bark_bramok_start',
      speaker: 'vesper',
      name: 'Vesper',
      lanternTone: 'violet',
      text: 'Watch the mesa fissures! Time your Guards and Shields when he raises both fists!',
    },
    {
      id: 'bark_bramok_60',
      triggerHpPct: 60,
      speaker: 'boss',
      name: 'Bramok',
      lanternTone: 'amber',
      text: 'THE EARTH REMEMBERS EVERY FRACTURE! KNEEL BEFORE THE SPLIT MESA!',
    },
    {
      id: 'bark_bramok_25',
      triggerHpPct: 25,
      speaker: 'vesper',
      name: 'Vesper',
      lanternTone: 'amber',
      text: 'His stone core is cracking! Pour everything you have into this finish!',
    },
  ],
  Nyxor: [
    {
      id: 'bark_nyxor_start',
      speaker: 'boss',
      name: 'Nyxor',
      lanternTone: 'violet',
      text: 'Your mortal lamps burn bright for a single dawn. Behold the Abyssal Veil ascending into Light!',
    },
    {
      id: 'bark_nyxor_60',
      triggerHpPct: 60,
      speaker: 'boss',
      name: 'Nyxor',
      lanternTone: 'violet',
      text: 'Every Harbinger from Pelagos to Terravora was merely my prologue. Kneel before the Fracture!',
    },
    {
      id: 'bark_nyxor_25',
      triggerHpPct: 25,
      speaker: 'vesper',
      name: 'Vesper',
      lanternTone: 'amber',
      text: 'Its Light-Realm anchor is destabilizing! Break the Veil Sovereign and seal this surge!',
    },
  ],
  Zephyria: [
    {
      id: 'bark_zephyria_start',
      speaker: 'boss',
      name: 'Zephyria',
      lanternTone: 'cyan',
      text: 'The heavens belong to the Gale! Let the Fallen Crown bury you in lightning and foam!',
    },
    {
      id: 'bark_zephyria_60',
      triggerHpPct: 60,
      speaker: 'boss',
      name: 'Zephyria',
      lanternTone: 'violet',
      text: 'Higher! Faster! No blade forged on land can pierce a tempest!',
    },
    {
      id: 'bark_zephyria_25',
      triggerHpPct: 25,
      speaker: 'vesper',
      name: 'Vesper',
      lanternTone: 'amber',
      text: 'Her wind-core is buckling! One last surge to clear the skies of Aetheris!',
    },
  ],
  'Tide-Harbor Captain': [
    { id: 'bark_tide_start', speaker: 'boss', name: 'Tide-Harbor Captain', lanternTone: 'cyan', text: 'Drop the anchors and sweep their deck!' },
  ],
  'Stormtalon Raider': [
    { id: 'bark_talon_start', speaker: 'boss', name: 'Stormtalon Raider', lanternTone: 'violet', text: 'Reload the gale-ballistas! No survivors!' },
  ],
  'Aether-Commander': [
    { id: 'bark_aether_cmd_start', speaker: 'boss', name: 'Aether-Commander', lanternTone: 'cyan', text: 'By the brass rings of Cloudspire, you fall here!' },
    { id: 'bark_aether_cmd_50', triggerHpPct: 50, speaker: 'vesper', name: 'Vesper', lanternTone: 'amber', text: 'The astrolabe ring is destabilizing—strike now!' },
  ],
  'Gale Archon': [
    { id: 'bark_gale_archon_start', speaker: 'boss', name: 'Gale Archon', lanternTone: 'amber', text: 'Halcyon’s winds obey only the Sovereign!' },
  ],
  'Solaris Praetor': [
    { id: 'bark_solaris_start', speaker: 'boss', name: 'Solaris Praetor', lanternTone: 'amber', text: 'Kneel before the golden lance of Solaris!' },
    { id: 'bark_solaris_45', triggerHpPct: 45, speaker: 'boss', name: 'Solaris Praetor', lanternTone: 'amber', text: 'Feel the burning noon of the high sky!' },
  ],
  'Storm-Seraph': [
    { id: 'bark_seraph_start', speaker: 'boss', name: 'Storm-Seraph', lanternTone: 'violet', text: 'Every bolt answers my wings!' },
  ],
  'High Dread-Admiral Vael': [
    { id: 'bark_vael_start', speaker: 'boss', name: 'High Dread-Admiral Vael', lanternTone: 'violet', text: 'Fire every cannon across the Tempest Armada!' },
  ],
};

export function findBattleBarksForUnit(name: string): BattleBarkDef[] {
  const clean = name.trim();
  if (STORY_BATTLE_BARKS[clean]) return STORY_BATTLE_BARKS[clean];
  if (clean.startsWith('Zephyria')) return STORY_BATTLE_BARKS['Zephyria'];
  if (clean.startsWith('Aether-Commander')) return STORY_BATTLE_BARKS['Aether-Commander'];
  if (clean.startsWith('Solaris Praetor')) return STORY_BATTLE_BARKS['Solaris Praetor'];
  if (clean.startsWith('Storm-Seraph')) return STORY_BATTLE_BARKS['Storm-Seraph'];
  if (clean.startsWith('Gale Archon')) return STORY_BATTLE_BARKS['Gale Archon'];
  if (clean.startsWith('Tide-Harbor Captain')) return STORY_BATTLE_BARKS['Tide-Harbor Captain'];
  if (clean.startsWith('Stormtalon')) return STORY_BATTLE_BARKS['Stormtalon Raider'];
  if (clean.startsWith('High Dread-Admiral Vael')) return STORY_BATTLE_BARKS['High Dread-Admiral Vael'];
  if (clean.startsWith('Nyxor')) return STORY_BATTLE_BARKS['Nyxor'];
  if (clean.startsWith('Thalassa')) return STORY_BATTLE_BARKS['Thalassa'];
  if (clean.startsWith('Malakor')) return STORY_BATTLE_BARKS['Malakor, Rift-Mask Envoy'];
  if (clean.startsWith('Pyra')) return STORY_BATTLE_BARKS['Pyra, Cinder Warlord'];
  if (clean.startsWith('Valkor')) return STORY_BATTLE_BARKS['Valkor, Void-Warden'];
  if (clean.startsWith('Bramok')) return STORY_BATTLE_BARKS['Bramok, Titan of the Split Mesa'];
  if (clean.startsWith('Strait Breaker')) return STORY_BATTLE_BARKS['Strait Breaker'];
  if (clean.startsWith('Stone Marshal')) return STORY_BATTLE_BARKS['Stone Marshal'];
  if (clean.startsWith('Ironvein Warden')) return STORY_BATTLE_BARKS['Ironvein Warden'];
  if (clean.startsWith('Sunforge Archon')) return STORY_BATTLE_BARKS['Sunforge Archon'];
  if (clean.startsWith('Dune-Reaver')) return STORY_BATTLE_BARKS['Dune-Reaver'];
  return [];
}

export function getHeroStoryText(line: StoryDialogueLine, heroClass: HeroClassId): string {
  if (heroClass === 'mage' && line.mageText) return line.mageText;
  return line.text;
}
