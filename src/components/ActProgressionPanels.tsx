import React from 'react';
import { Lock } from 'lucide-react';
import type { GameState } from '../types/game';
import { isPrologueCleared } from '../data/gameData';
import {
  ALL_CONTINENT_REPS,
  REP_MILESTONES,
  getContinentRepPoints,
} from '../data/actProgressionData';
import { PixelRankCrest } from './PixelGuideLogos';

// ============================================================
// Separate Tab: Continent Reputation View (Strictly Progression-Gated)
// ============================================================
export const ReputationView: React.FC<{
  state: GameState;
  onClaimRepMilestone: (continentId: string, points: number) => void;
}> = ({ state, onClaimRepMilestone }) => {
  const prologueDone = isPrologueCleared(state);
  const terraUnlocked = Boolean(state.terravoraUnlocked);

  // Only show regions the player has actually reached or unlocked
  const discoveredContinents = ALL_CONTINENT_REPS.filter((c) => {
    if (!prologueDone) return false;
    if (c.id === 'water') return true;
    if (c.id === 'earth') return terraUnlocked;
    return false;
  });

  return (
    <div className="flex-1 min-h-0 flex flex-col gap-3 overflow-y-auto p-3 rounded-2xl bg-[#161B26] border-2 border-[#0B0E14] text-white">
      <div className="flex items-center gap-2 border-b border-slate-700/80 pb-2">
        <PixelRankCrest size={22} />
        <div>
          <h2 className="text-sm font-pixel font-bold text-amber-200 uppercase">
            Regional Reputation
          </h2>
          <p className="text-[11px] text-slate-400">
            Earn standing by liberating towns, clearing ambushes, and repelling raids.
          </p>
        </div>
      </div>

      {!prologueDone ? (
        <div className="p-4 rounded-xl bg-[#121620] border border-slate-700/80 flex items-center gap-3 text-xs text-slate-300">
          <Lock className="w-5 h-5 text-amber-300 shrink-0" />
          <div>
            <div className="font-pixel font-bold text-amber-200 mb-0.5">
              Valenport Sea-Gates Barred
            </div>
            <p className="text-slate-400 leading-relaxed">
              Valenport is still cut off by the Siegebreaker&apos;s blockade. Break the siege at the docks to restore regional trade and standing across the coast.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {discoveredContinents.map((c) => {
            const pts = getContinentRepPoints(state, c.id);
            const pct = Math.min(100, Math.round((pts / 1000) * 100));
            const claimed = state.continentRepClaimed?.[c.id] ?? [];
            return (
              <div
                key={c.id}
                className="p-3 rounded-xl border-2 space-y-2 bg-[#1D2332] border-slate-700"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-pixel font-bold flex items-center gap-1.5" style={{ color: c.color }}>
                    {c.name}
                  </span>
                  <span className="text-xs font-mono-num text-slate-200">{pts} / 1000</span>
                </div>

                <div className="h-2.5 rounded-sm bg-[#0B0E14] border border-slate-700 overflow-hidden">
                  <div
                    className="h-full transition-all duration-300"
                    style={{ width: `${pct}%`, backgroundColor: c.color }}
                  />
                </div>

                <div className="text-[10px] text-slate-300">{c.perkSummary}</div>

                <div className="grid grid-cols-3 gap-1.5 pt-1">
                  {REP_MILESTONES.map((m) => {
                    const isClaimed = claimed.includes(m.points);
                    const ready = !isClaimed && pts >= m.points;
                    return (
                      <button
                        key={m.points}
                        type="button"
                        disabled={!ready}
                        onClick={() => onClaimRepMilestone(c.id, m.points)}
                        title={`${m.label} (${m.points} Rep): ${m.bonusLabel}`}
                        className={`py-1.5 px-1.5 rounded-lg text-[10px] font-bold border transition ${
                          isClaimed
                            ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300'
                            : ready
                            ? 'bg-amber-500/25 border-amber-400 text-amber-200 hover:bg-amber-500/35 animate-pulse'
                            : 'bg-[#0F131B] border-slate-800 text-slate-500 cursor-not-allowed'
                        }`}
                      >
                        <div>{isClaimed ? '✓ ' : ''}{m.label}</div>
                        <div className="text-[8px] font-mono-num opacity-80">{m.points}</div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
