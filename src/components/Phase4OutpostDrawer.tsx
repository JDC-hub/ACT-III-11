import React, { useEffect, useState } from 'react';
import { PixelGuideButton } from './PixelGuideButton';
import { Compass, ShieldAlert, Ship, Clock, CheckCircle2 } from 'lucide-react';
import type { GameState } from '../types/game';
import { ResourceSprite } from './ResourceArt';
import {
  OUTPOST_DISPATCH_TEMPLATES,
  ROVING_ENCOUNTERS,
  getTownSiegeBonusPct,
  type OutpostDispatchTemplate,
  type RovingEncounterDef,
} from '../data/phase4Systems';

interface Phase4WorldActivitiesPanelProps {
  state: GameState;
  onClaimEncounter: (enc: RovingEncounterDef) => void;
  onStartDispatch: (tpl: OutpostDispatchTemplate) => void;
  onClaimDispatch: (dispatchId: string) => void;
  onDefendTownSiege: (townId: string) => void;
}

export const Phase4WorldActivitiesPanel: React.FC<Phase4WorldActivitiesPanelProps> = ({
  state,
  onClaimEncounter,
  onStartDispatch,
  onClaimDispatch,
  onDefendTownSiege,
}) => {
  const [now, setNow] = useState(() => Date.now());
  const [claimedEncIds, setClaimedEncIds] = useState<string[]>([]);

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const dispatches = state.outpostDispatches ?? [];
  const siegeWins = state.townSiegeWins?.['valenport'] ?? 0;
  const activeBonusPct = getTownSiegeBonusPct(siegeWins);

  return (
    <div className="space-y-2.5 p-2.5 rounded-xl bg-[#10141C]/95 border border-slate-700/80 text-white">
      {/* Roving Map Encounters & Supply Convoys */}
      <div className="space-y-1.5">
        <div className="flex items-center gap-1.5 text-[10px] font-pixel font-bold text-amber-300 uppercase">
          <Ship className="w-3.5 h-3.5" />
          <span>Roving Encounters & Convoys</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
          {ROVING_ENCOUNTERS.map((enc) => {
            const done = claimedEncIds.includes(enc.id);
            return (
              <div
                key={enc.id}
                className="p-2 rounded-lg bg-[#1A202D] border border-slate-700/70 flex flex-col gap-1"
              >
                <div className="text-[10px] font-bold text-white truncate">{enc.title}</div>
                <div className="text-[9px] text-slate-400 leading-tight">{enc.description}</div>
                <div className="text-[9px] font-mono-num text-emerald-300 inline-flex items-center gap-1 flex-wrap">
                  <span className="inline-flex items-center gap-0.5 text-amber-300">
                    <ResourceSprite kind="gold" size={10} />
                    <span>+{enc.rewardGold}</span>
                  </span>
                  <span>· +{enc.rewardOre} Ore · +{enc.rewardDust} Dust · +{enc.rewardKeys} Key</span>
                </div>
                <button
                  type="button"
                  disabled={done}
                  onClick={() => {
                    setClaimedEncIds((p) => [...p, enc.id]);
                    onClaimEncounter(enc);
                  }}
                  className={`mt-auto px-2 py-1 rounded text-[9px] font-bold border transition ${
                    done
                      ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                      : 'bg-amber-500/20 border-amber-400/60 text-amber-200 hover:bg-amber-500/30'
                  }`}
                >
                  {done ? 'Cleared' : 'Intercept'}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Outpost Dispatch Missions */}
      <div className="space-y-1.5">
        <div className="flex items-center gap-1.5 text-[10px] font-pixel font-bold text-cyan-300 uppercase">
          <Compass className="w-3.5 h-3.5" />
          <span>Corps Dispatch Contracts</span>
          <PixelGuideButton guideId="expeditions" size="xs" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
          {OUTPOST_DISPATCH_TEMPLATES.map((tpl) => {
            const active = dispatches.find((d) => d.title === tpl.title);
            const remainingSec = active ? Math.max(0, Math.ceil((active.completesAt - now) / 1000)) : 0;
            const ready = Boolean(active && remainingSec === 0);
            return (
              <div
                key={tpl.id}
                className="p-2 rounded-lg bg-[#1A202D] border border-slate-700/70 flex flex-col gap-1"
              >
                <div className="text-[10px] font-bold text-white truncate">{tpl.title}</div>
                <div className="text-[9px] font-mono-num text-slate-300 inline-flex items-center gap-1 flex-wrap">
                  <span className="inline-flex items-center gap-0.5 text-amber-300">
                    <ResourceSprite kind="gold" size={10} />
                    <span>+{tpl.rewardGold}</span>
                  </span>
                  <span>
                    · +{tpl.rewardDust} Dust · +{tpl.rewardReroll} Reroll
                    {tpl.mineralLabel ? ` · +${tpl.rewardMineralAmt} ${tpl.mineralLabel}` : ''}
                  </span>
                </div>
                {active ? (
                  ready ? (
                    <button
                      type="button"
                      onClick={() => onClaimDispatch(active.id)}
                      className="mt-auto px-2 py-1 rounded text-[9px] font-bold bg-emerald-500/25 border border-emerald-400 text-emerald-200 flex items-center justify-center gap-1"
                    >
                      <CheckCircle2 className="w-3 h-3" /> Claim Rewards
                    </button>
                  ) : (
                    <div className="mt-auto px-2 py-1 rounded text-[9px] font-mono-num bg-[#0F131B] border border-slate-700 text-sky-300 flex items-center justify-center gap-1">
                      <Clock className="w-3 h-3" /> {remainingSec}s
                    </div>
                  )
                ) : (
                  <button
                    type="button"
                    onClick={() => onStartDispatch(tpl)}
                    className="mt-auto px-2 py-1 rounded text-[9px] font-bold bg-cyan-500/20 border border-cyan-400/60 text-cyan-200 hover:bg-cyan-500/30"
                  >
                    Send Corps ({Math.round(tpl.durationSec / 60)}m)
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Town Siege / Caravan Defense */}
      <div className="p-2 rounded-lg bg-[#1A202D] border border-rose-500/40 flex items-center justify-between gap-2 flex-wrap">
        <div className="flex items-center gap-2 min-w-0">
          <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0" />
          <div className="min-w-0">
            <div className="text-[10px] font-bold text-white">
              Town Siege Defense · Regional Bonus +{activeBonusPct}%
            </div>
            <div className="text-[9px] text-slate-400">
              Garrison 1 of your 5 Army Corps at key settlements to repel raids and boost defense.
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={() => onDefendTownSiege('valenport')}
          className="px-2.5 py-1 rounded text-[10px] font-bold bg-rose-500/25 border border-rose-400 text-rose-200 hover:bg-rose-500/35 shrink-0"
        >
          Repel Raid ({siegeWins} Won)
        </button>
      </div>
    </div>
  );
};
