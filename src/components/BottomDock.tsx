import React from 'react';
import { EquipSlot, GearItem, HeroClassId, HeroGender, NavTab } from '../types/game';
import { useDeviceProfile } from '../hooks/useDeviceProfile';
import { HeroSprite } from './GameArt';
import { PixelLockIcon } from './PixelGachaLogos';

interface BottomDockProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  heroClass: HeroClassId;
  heroGender?: HeroGender;
  outfitId: string;
  equipped?: Record<EquipSlot, GearItem | null>;
  hasSanctuaryAlert: boolean;
  hasQuestAlert: boolean;
  hasWorldAlert?: boolean;
  prologueCleared?: boolean;
}

export const BottomDock: React.FC<BottomDockProps> = ({
  activeTab,
  onSelectTab,
  heroClass,
  heroGender = 'boy',
  outfitId,
  equipped,
  hasSanctuaryAlert,
  hasQuestAlert,
  hasWorldAlert = false,
  prologueCleared = true,
}) => {
  const { isCompactUi } = useDeviceProfile();

  const tileBoxClass = isCompactUi ? 'w-8 h-8 sm:w-9 sm:h-9' : 'w-9 h-9 sm:w-10 sm:h-10';
  const btnMinHClass = isCompactUi ? 'min-h-[44px] sm:min-h-[48px]' : 'min-h-[48px] sm:min-h-[50px]';
  const svgSize = isCompactUi ? 22 : 26;
  const labelClass = isCompactUi
    ? 'mt-0.5 text-[8.5px] sm:text-[9.5px] font-bold font-pixel tracking-tight whitespace-nowrap max-w-full truncate leading-tight'
    : 'mt-1 text-[9px] sm:text-[9.5px] font-bold font-pixel tracking-tight whitespace-nowrap max-w-full truncate leading-tight';

  const isTomeActive =
    activeTab === 'tome' ||
    activeTab === 'codex' ||
    activeTab === 'mercenaries' ||
    activeTab === 'order';

  const unselectedTileClass = 'border-2 border-transparent opacity-85 hover:opacity-100';

  return (
    <nav
      aria-label="Primary Game Navigation"
      className="fixed bottom-0 left-0 right-0 z-40 lg:static lg:mt-4"
    >
      <div
        className={`max-w-xl mx-auto lg:max-w-none bg-[#10141C]/98 backdrop-blur-sm border-t-2 lg:border-2 border-[#2B3345] lg:rounded-2xl shadow-2xl ${
          isCompactUi
            ? 'px-1 sm:px-2 pt-1 pb-[calc(4px+env(safe-area-inset-bottom))] lg:pb-1.5'
            : 'px-1 sm:px-2 pt-1.5 pb-[calc(6px+env(safe-area-inset-bottom))] lg:pb-1.5'
        }`}
      >
        <div className="grid grid-cols-7 items-center relative">
          {/* 1. Hero Character */}
          <button
            type="button"
            onClick={() => onSelectTab('character')}
            className={`flex flex-col items-center justify-center ${btnMinHClass} min-w-0 relative focus-visible:outline-none active:scale-95 transition-transform`}
          >
            <div
              className={`relative ${tileBoxClass} rounded-xl flex items-center justify-center transition-all ${
                activeTab === 'character'
                  ? 'bg-[#B9D86A]/20 border-2 border-[#B9D86A] scale-105'
                  : unselectedTileClass
              }`}
            >
              <div
                className={`${
                  isCompactUi ? 'w-6 h-6 sm:w-7 sm:h-7' : 'w-7 h-7 sm:w-8 sm:h-8'
                } overflow-hidden flex items-center justify-center pt-0.5`}
              >
                <HeroSprite
                  heroClass={heroClass}
                  gender={heroGender}
                  outfitId={outfitId}
                  equipped={equipped}
                  size={isCompactUi ? 28 : 34}
                />
              </div>
            </div>
            <span className={`${labelClass} ${activeTab === 'character' ? 'text-[#B9D86A]' : 'text-slate-400'}`}>
              Hero
            </span>
          </button>

          {/* 2. 3D Kingdom World Map */}
          <button
            type="button"
            onClick={() => onSelectTab('map')}
            className={`flex flex-col items-center justify-center ${btnMinHClass} min-w-0 relative focus-visible:outline-none active:scale-95 transition-transform ${
              !prologueCleared ? 'opacity-50' : ''
            }`}
          >
            <div
              className={`relative ${tileBoxClass} rounded-xl flex items-center justify-center transition-all ${
                activeTab === 'map'
                  ? 'bg-sky-400/20 border-2 border-sky-400 scale-105'
                  : unselectedTileClass
              }`}
            >
              <svg width={svgSize} height={svgSize} viewBox="0 0 16 16" shapeRendering="crispEdges" className="pixelated">
                <rect x="4" y="2" width="8" height="12" fill="#1E3A8A" />
                <rect x="2" y="4" width="12" height="8" fill="#1E3A8A" />
                <rect x="3" y="5" width="4" height="4" fill="#4ADE80" />
                <rect x="9" y="4" width="4" height="3" fill="#F97316" />
                <rect x="8" y="8" width="5" height="4" fill="#A855F7" />
                <rect x="6" y="6" width="3" height="3" fill="#F43F5E" />
              </svg>
              {!prologueCleared ? (
                <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded bg-[#0B0E14] border border-slate-600 flex items-center justify-center">
                  <PixelLockIcon size={10} />
                </span>
              ) : (
                hasWorldAlert && (
                  <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded bg-rose-500 border border-[#0B0E14] text-[8px] font-bold text-white flex items-center justify-center">
                    !
                  </span>
                )
              )}
            </div>
            <span className={`${labelClass} ${activeTab === 'map' ? 'text-sky-300' : 'text-slate-400'}`}>
              World
            </span>
          </button>

          {/* 3. Center Settlement Cottage */}
          <button
            type="button"
            onClick={() => onSelectTab('settlement')}
            className={`flex flex-col items-center justify-center ${btnMinHClass} min-w-0 relative focus-visible:outline-none active:scale-95 transition-transform`}
          >
            <div
              className={`relative ${tileBoxClass} rounded-xl flex items-center justify-center transition-all ${
                activeTab === 'settlement'
                  ? 'bg-pink-400/20 border-2 border-pink-400 scale-105'
                  : unselectedTileClass
              }`}
            >
              <svg
                width={svgSize}
                height={svgSize}
                viewBox="0 0 16 16"
                shapeRendering="crispEdges"
                className="pixelated"
              >
                <rect x="4" y="1" width="8" height="5" fill="#F9A8D4" />
                <rect x="3" y="2" width="10" height="3" fill="#FBCFE8" />
                <rect x="3" y="6" width="10" height="2" fill="#B45309" />
                <rect x="4" y="8" width="8" height="6" fill="#D97706" />
                <rect x="7" y="10" width="2" height="4" fill="#451A03" />
                <rect x="5" y="9" width="2" height="2" fill="#FEF08A" />
              </svg>
            </div>
            <span className={`${labelClass} ${activeTab === 'settlement' ? 'text-pink-300' : 'text-slate-400'}`}>
              Town
            </span>
          </button>

          {/* 4. Sanctuary Hub */}
          <button
            type="button"
            onClick={() => onSelectTab('sanctuary')}
            className={`flex flex-col items-center justify-center ${btnMinHClass} min-w-0 relative focus-visible:outline-none active:scale-95 transition-transform`}
          >
            <div
              className={`relative ${tileBoxClass} rounded-xl flex items-center justify-center transition-all ${
                activeTab === 'sanctuary'
                  ? 'bg-emerald-500/20 border-2 border-emerald-400 scale-105'
                  : unselectedTileClass
              }`}
            >
              <svg
                width={svgSize}
                height={svgSize}
                viewBox="0 0 16 16"
                shapeRendering="crispEdges"
                className="pixelated"
              >
                <rect x="7" y="2" width="2" height="2" fill="#FDE047" />
                <rect x="5" y="4" width="6" height="2" fill="#34D399" />
                <rect x="3" y="6" width="10" height="2" fill="#10B981" />
                <rect x="4" y="8" width="2" height="5" fill="#E2E8F0" />
                <rect x="10" y="8" width="2" height="5" fill="#E2E8F0" />
                <rect x="7" y="9" width="2" height="4" fill="#FDE68A" />
                <rect x="2" y="13" width="12" height="2" fill="#64748B" />
              </svg>
              {hasSanctuaryAlert && (
                <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded bg-rose-500 border border-[#0B0E14] text-[8px] font-bold text-white flex items-center justify-center">
                  !
                </span>
              )}
            </div>
            <span className={`${labelClass} ${activeTab === 'sanctuary' ? 'text-emerald-300' : 'text-slate-400'}`}>
              <span className="sm:hidden">Sanct</span>
              <span className="hidden sm:inline">Sanctuary</span>
            </span>
          </button>

          {/* 5. Fight Directory (Dungeons, Raids, Cathedral, Realms) */}
          <button
            type="button"
            onClick={() => onSelectTab('arena')}
            className={`flex flex-col items-center justify-center ${btnMinHClass} min-w-0 relative focus-visible:outline-none active:scale-95 transition-transform ${
              !prologueCleared ? 'opacity-50' : ''
            }`}
          >
            <div
              className={`relative ${tileBoxClass} rounded-xl flex items-center justify-center transition-all ${
                activeTab === 'arena'
                  ? 'bg-violet-400/20 border-2 border-violet-400 scale-105'
                  : unselectedTileClass
              }`}
            >
              <svg width={svgSize} height={svgSize} viewBox="0 0 16 16" shapeRendering="crispEdges" className="pixelated">
                <rect x="2" y="2" width="12" height="12" fill="#1E293B" />
                <rect x="3" y="3" width="4" height="4" fill="#38BDF8" />
                <rect x="9" y="3" width="4" height="4" fill="#A855F7" />
                <rect x="3" y="9" width="4" height="4" fill="#F59E0B" />
                <rect x="9" y="9" width="4" height="4" fill="#F43F5E" />
                <rect x="7" y="7" width="2" height="2" fill="#FEF08A" />
              </svg>
              {!prologueCleared && (
                <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded bg-[#0B0E14] border border-slate-600 flex items-center justify-center">
                  <PixelLockIcon size={10} />
                </span>
              )}
            </div>
            <span className={`${labelClass} ${activeTab === 'arena' ? 'text-violet-300' : 'text-slate-400'}`}>
              <span className="sm:hidden">Arena</span>
              <span className="hidden sm:inline">Directory</span>
            </span>
          </button>

          {/* 6. Quests & Codex Tome */}
          <button
            type="button"
            onClick={() => onSelectTab('tome')}
            className={`flex flex-col items-center justify-center ${btnMinHClass} min-w-0 relative focus-visible:outline-none active:scale-95 transition-transform`}
          >
            <div
              className={`relative ${tileBoxClass} rounded-xl flex items-center justify-center transition-all ${
                isTomeActive
                  ? 'bg-amber-300/20 border-2 border-amber-300 scale-105'
                  : unselectedTileClass
              }`}
            >
              <svg width={svgSize} height={svgSize} viewBox="0 0 16 16" shapeRendering="crispEdges" className="pixelated">
                <rect x="2" y="3" width="12" height="10" fill="#0B0E14" />
                <rect x="3" y="4" width="4" height="8" fill="#FDE68A" />
                <rect x="9" y="4" width="4" height="8" fill="#FEF3C7" />
                <rect x="7" y="4" width="2" height="8" fill="#92400E" />
                <rect x="4" y="6" width="2" height="1" fill="#65A30D" />
                <rect x="10" y="6" width="2" height="1" fill="#65A30D" />
              </svg>
              {hasQuestAlert && (
                <span className="absolute -top-0.5 -right-0.5 w-3.5 h-3.5 rounded bg-rose-500 border border-[#0B0E14] text-[8px] font-bold text-white flex items-center justify-center">
                  !
                </span>
              )}
            </div>
            <span className={`${labelClass} ${isTomeActive ? 'text-amber-200' : 'text-slate-400'}`}>
              Tome
            </span>
          </button>

          {/* 7. Battle Portal */}
          <button
            type="button"
            onClick={() => onSelectTab('portal')}
            className={`flex flex-col items-center justify-center ${btnMinHClass} min-w-0 relative focus-visible:outline-none active:scale-95 transition-transform`}
          >
            <div
              className={`relative ${tileBoxClass} rounded-xl flex items-center justify-center transition-all ${
                activeTab === 'portal'
                  ? 'bg-cyan-400/20 border-2 border-cyan-400 scale-105'
                  : unselectedTileClass
              }`}
            >
              <svg width={svgSize} height={svgSize} viewBox="0 0 16 16" shapeRendering="crispEdges" className="pixelated">
                <rect x="3" y="3" width="10" height="11" fill="#64748B" />
                <rect x="4" y="2" width="8" height="2" fill="#94A3B8" />
                <rect x="5" y="5" width="6" height="9" fill="#0EA5E9" />
                <rect x="7" y="7" width="2" height="5" fill="#E0F2FE" />
              </svg>
            </div>
            <span className={`${labelClass} ${activeTab === 'portal' ? 'text-cyan-300' : 'text-slate-400'}`}>
              Fight
            </span>
          </button>
        </div>
      </div>
    </nav>
  );
};
