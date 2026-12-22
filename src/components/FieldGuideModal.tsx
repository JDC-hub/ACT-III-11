import React, { useState } from 'react';
import {
  Flame,
  Hammer,
  HelpCircle,
  Shield,
  Sparkles,
  Swords,
  Users,
  X,
} from 'lucide-react';
import { sound } from '../utils/sound';
import { useGameAct } from '../contexts/GameActContext';

export type FieldGuideTab = 'elements' | 'combat' | 'forge' | 'raids';

interface FieldGuideModalProps {
  open: boolean;
  onClose: () => void;
  initialTab?: FieldGuideTab;
}

const ELEMENT_MIRRORS = [
  {
    light: 'Water',
    lightHex: '#38BDF8',
    lightDesc: 'Tides, healing flow & shield breaking.',
    dark: 'Blight',
    darkHex: '#A3E635',
    darkDesc: 'Corrosive plague, poison & tainted water foes.',
  },
  {
    light: 'Earth',
    lightHex: '#F59E0B',
    lightDesc: 'Bastion shields, stone armor & stagger force.',
    dark: 'Decay',
    darkHex: '#84CC16',
    darkDesc: 'Rotting armor shred, wither & attrition.',
  },
  {
    light: 'Air',
    lightHex: '#67E8F9',
    lightDesc: 'Swift multi-hits, haste & turn-meter pressure.',
    dark: 'Void',
    darkHex: '#C084FC',
    darkDesc: 'Silence, rift tears & energy drain.',
  },
  {
    light: 'Fire',
    lightHex: '#FB7185',
    lightDesc: 'Explosive bursts, burn stacks & high crit power.',
    dark: 'Ash',
    darkHex: '#94A3B8',
    darkDesc: 'Smothering embers, weak-point scorch & blind.',
  },
];

const COMBAT_ICONS = [
  { badge: '⚡', label: 'Crit', tone: 'text-amber-300', desc: 'Critical strike dealing bonus multiplied damage.' },
  { badge: '✦', label: 'Shield Hit', tone: 'text-sky-300', desc: 'Matching element chips enemy Elemental Shield faster.' },
  { badge: '🛡', label: 'Parry / Guard', tone: 'text-emerald-300', desc: 'Tap Guard right before a telegraphed attack to slash damage & build Stagger.' },
  { badge: '💥', label: 'Stagger Break', tone: 'text-yellow-300', desc: 'Filling Break stuns the foe, cancels their cast & exposes them to massive damage.' },
  { badge: '▼', label: 'Weaken', tone: 'text-purple-300', desc: 'Lowers the target’s Attack damage output temporarily.' },
  { badge: '♥', label: 'Leech / Heal', tone: 'text-rose-300', desc: 'Restores HP based on damage dealt (capped per hit for balanced raid play).' },
  { badge: '🔥', label: 'Burn / DoT', tone: 'text-orange-300', desc: 'Deals elemental damage over time (Burn, Blight, Decay, Ash).' },
  { badge: '◎', label: 'Stun / Silence', tone: 'text-cyan-300', desc: 'Halts enemy action gauge or blocks Dark/Elemental skill casts.' },
];

export const FieldGuideModal: React.FC<FieldGuideModalProps> = ({
  open,
  onClose,
  initialTab = 'elements',
}) => {
  const [tab, setTab] = useState<FieldGuideTab>(initialTab);
  const { act2Unlocked, act3Unlocked } = useGameAct();

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[88dvh] rounded-2xl bg-[#101521] border-2 border-amber-400/60 pixel-panel shadow-2xl overflow-hidden flex flex-col text-white"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 py-3 bg-[#0B0F18] border-b border-slate-800 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-amber-500/15 border border-amber-400/60 flex items-center justify-center shrink-0">
              <HelpCircle className="w-4 h-4 text-amber-300" />
            </div>
            <div className="min-w-0">
              <h2 className="text-xs sm:text-sm font-extrabold font-pixel text-amber-200 truncate">
                Adventurer Field Guide
              </h2>
              <p className="text-[10px] text-slate-400 truncate">
                {act2Unlocked
                  ? 'Elements, combat icons, forging & Chaos Descent tactics'
                  : 'Elements, combat icons, forging & party tactics'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              sound.playClick();
              onClose();
            }}
            className="w-8 h-8 rounded-xl bg-white/10 hover:bg-white/20 flex items-center justify-center shrink-0"
            aria-label="Close Field Guide"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-3 py-2 bg-[#0D121D] border-b border-slate-800 flex items-center gap-1.5 overflow-x-auto no-scrollbar shrink-0">
          {(
            [
              { id: 'elements', label: 'Elements', icon: Flame },
              { id: 'combat', label: 'Combat & Icons', icon: Swords },
              { id: 'forge', label: 'Inventory & Forge', icon: Hammer },
              { id: 'raids', label: 'Raids & Roles', icon: Users },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                sound.playClick();
                setTab(id);
              }}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold whitespace-nowrap inline-flex items-center gap-1.5 border transition ${
                tab === id
                  ? 'bg-amber-400 text-[#0B0E14] border-[#0B0E14]'
                  : 'bg-[#141A28] text-slate-300 border-slate-700 hover:text-white'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        <div className="p-4 overflow-y-auto flex-1 space-y-3">
          {tab === 'elements' && (
            <>
              <div className="rounded-xl bg-[#141A28] border border-slate-700/80 p-3 text-[11px] text-slate-300 leading-relaxed">
                Every realm draws from two opposing forces: <span className="text-amber-300 font-bold">Light</span> and <span className="text-purple-300 font-bold">Dark</span>. Untainted beasts wield their native Light element; corrupted foes add their mirror Dark sub-element!
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {ELEMENT_MIRRORS.map((pair) => (
                  <div
                    key={pair.light}
                    className="rounded-xl bg-[#0D111A] border border-slate-800 p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-extrabold font-pixel">
                      <span style={{ color: pair.lightHex }}>✦ {pair.light}</span>
                      <span className="text-slate-500 text-[10px]">↔</span>
                      <span style={{ color: pair.darkHex }}>☠ {pair.dark}</span>
                    </div>
                    <p className="text-[10px] text-sky-100/80">
                      <span className="font-bold" style={{ color: pair.lightHex }}>
                        {pair.light}:
                      </span>{' '}
                      {pair.lightDesc}
                    </p>
                    <p className="text-[10px] text-slate-300">
                      <span className="font-bold" style={{ color: pair.darkHex }}>
                        {pair.dark}:
                      </span>{' '}
                      {pair.darkDesc}
                    </p>
                  </div>
                ))}
              </div>
            </>
          )}

          {tab === 'combat' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {COMBAT_ICONS.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl bg-[#0D111A] border border-slate-800 p-2.5 flex items-start gap-2.5"
                  >
                    <div
                      className={`w-8 h-8 rounded-lg bg-[#161D2C] border border-slate-700 flex items-center justify-center text-sm font-bold shrink-0 ${item.tone}`}
                    >
                      {item.badge}
                    </div>
                    <div className="min-w-0">
                      <div className={`text-[11px] font-extrabold font-pixel ${item.tone}`}>
                        {item.label}
                      </div>
                      <p className="text-[10px] text-slate-300 leading-snug mt-0.5">
                        {item.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <div className="rounded-xl bg-amber-950/35 border border-amber-500/40 p-3 text-[11px] text-amber-100 leading-relaxed flex items-start gap-2">
                <Sparkles className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
                <span>
                  <strong className="text-amber-300">Timing Tip:</strong> Combat runs in continuous real time (1x / 2x / 3x). Save your <strong className="text-yellow-300">Ultimate</strong> for right after a <strong className="text-yellow-300">Stagger Break</strong> for maximum burst damage!
                </span>
              </div>
            </>
          )}

          {tab === 'forge' && (
            <div className="space-y-2.5 text-[11px] text-slate-300 leading-relaxed">
              <div className="rounded-xl bg-[#0D111A] border border-slate-800 p-3">
                <div className="font-pixel text-amber-200 text-xs font-extrabold mb-1">
                  1. All Resources in One Inventory
                </div>
                <p>
                  Tap the <strong className="text-white">Inventory</strong> button in the top bar or Hero screen to filter currencies, ores,{' '}
                  {act3Unlocked
                    ? 'Pelagos, Terravora & Aetheris'
                    : act2Unlocked
                    ? 'Pelagos & Terravora'
                    : 'Pelagos'}{' '}
                  materials, growth items, rare tokens, and all Set Gear Shards.
                </p>
              </div>
              <div className="rounded-xl bg-[#0D111A] border border-slate-800 p-3">
                <div className="font-pixel text-emerald-300 text-xs font-extrabold mb-1">
                  2. Forge Exact Pieces from Shards
                </div>
                <p>
                  Gear Dungeons reward whole set pieces or <strong className="text-amber-300">Set Gear Shards</strong> when no piece drops. Once you hold <strong className="text-white">100 Shards</strong> for a set, open <strong className="text-white">Inventory → Forge</strong> to choose the exact slot and class branch you want!
                </p>
              </div>
              <div className="rounded-xl bg-[#0D111A] border border-slate-800 p-3">
                <div className="font-pixel text-sky-300 text-xs font-extrabold mb-1">
                  3. Slot Levels &amp; Reforging
                </div>
                <p>
                  Upgrade equipment slot levels in the Hero tab using Gold and Ores. Use Lockstones and Reroll Crystals to perfect substats on{' '}
                  {act2Unlocked ? 'Mythic and higher' : 'Legendary and Epic'} gear.
                </p>
              </div>
            </div>
          )}

          {tab === 'raids' && (
            <div className="space-y-2.5 text-[11px] text-slate-300 leading-relaxed">
              <div className="rounded-xl bg-rose-950/35 border border-rose-500/45 p-3">
                <div className="font-pixel text-rose-200 text-xs font-extrabold mb-1 flex items-center gap-1.5">
                  <Shield className="w-4 h-4 text-rose-300" />
                  <span>{act2Unlocked ? 'Chaos Descent Is Built for Parties' : 'High-Tier Raids Favor Parties'}</span>
                </div>
                <p>
                  {act2Unlocked ? (
                    <>
                      Waves 1–9 and the Abyssal Maw boss scale aggressively in HP, DEF, and Shield Resistance. Soloing Evo 1+ without massive gear advantage will punish you—group up in <strong className="text-white">Co-op</strong>!
                    </>
                  ) : (
                    <>
                      Tougher multi-wave raids and sieges reward balanced squads with tanks, breakers, and sustain—group up in <strong className="text-white">Co-op</strong>!
                    </>
                  )}
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div className="rounded-xl bg-[#0D111A] border border-slate-800 p-2.5">
                  <div className="text-[11px] font-extrabold font-pixel text-amber-300">Vanguard</div>
                  <p className="text-[10px] text-slate-300 mt-1">
                    Holds aggro, times Parries on heavy hits, and chips boss Break gauges.
                  </p>
                </div>
                <div className="rounded-xl bg-[#0D111A] border border-slate-800 p-2.5">
                  <div className="text-[11px] font-extrabold font-pixel text-cyan-300">Arcanist / DPS</div>
                  <p className="text-[10px] text-slate-300 mt-1">
                    Breaks matching Elemental Shields and unleashes Ultimates during Stagger windows.
                  </p>
                </div>
                <div className="rounded-xl bg-[#0D111A] border border-slate-800 p-2.5">
                  <div className="text-[11px] font-extrabold font-pixel text-emerald-300">Support</div>
                  <p className="text-[10px] text-slate-300 mt-1">
                    {act2Unlocked
                      ? 'Sustains the party through raid-wide DoTs since Act II Leech is capped per hit.'
                      : 'Sustains the party through heavy raid damage and DoTs since Leech is capped per hit.'}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
