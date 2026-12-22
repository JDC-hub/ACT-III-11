import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { PixelGuideButton } from './PixelGuideButton';
import {
  CheckCircle2,
  Coins,
  Gavel,
  History,
  Lock,
  Package,
  RefreshCw,
  Search,
  Shield,
  Sparkles,
  Tag,
  XCircle,
} from 'lucide-react';
import type {
  Act2AscensionId,
  EquipSlot,
  GameState,
  GearItem,
  MaterialBag,
  Rarity,
} from '../types/game';
import {
  RARITY_CONFIG,
  getGearSetDisplayName,
  isAct1FinaleCleared,
  isAuctionTradeableGear,
} from '../data/gameData';
import {
  ACT2_CHAPTER_GATES,
  ASCENSION_COMBAT_PERKS,
  isAct2ChapterUnlocked,
  isGemsSystemUnlocked,
} from '../data/actProgressionData';
import { GearIcon } from './GameArt';
import { ResourceSprite } from './ResourceArt';
import { ClassLogo } from './ClassLogo';
import { GuideFeatureLogo } from './PixelGuideLogos';
import { MythicSetsAndGemsPanel } from './Phase2LoadoutAndGems';
import { getGemDef, parseGemToken } from '../data/phase2Systems';

export interface ClientAuctionListing {
  id: string;
  sellerId: string;
  sellerName: string;
  item: GearItem;
  priceCrystals: number;
  listedAt: number;
}

export interface ClientAuctionSaleRecord {
  id: string;
  itemName: string;
  rarity: Rarity;
  gearLevel?: number;
  priceCrystals: number;
  sellerName: string;
  buyerName: string;
  soldAt: number;
}

interface AuctionViewProps {
  state: GameState;
  sellerId: string;
  equipped: Record<EquipSlot, GearItem | null>;
  materials: MaterialBag;
  onListGearSuccess: (itemUid: string, nextListings: ClientAuctionListing[]) => void;
  onBuyGearSuccess: (item: GearItem, crystalsSpent: number) => void;
  onCancelListingSuccess: (item: GearItem) => void;
  onClaimProceedsSuccess: (crystalsGained: number) => void;
  onShowToast: (msg: string) => void;
  onSocketGem?: (slot: EquipSlot, gemId: string) => void;
  onOpenWeaponGems?: () => void;
  onSelectAscension: (id: Act2AscensionId) => void;
  onClaimAct1Readiness?: () => void;
}

type AuctionSubTab = 'browse' | 'sell' | 'mine' | 'vanguard';

export const AuctionView: React.FC<AuctionViewProps> = ({
  state,
  sellerId,
  equipped,
  materials,
  onListGearSuccess,
  onBuyGearSuccess,
  onCancelListingSuccess,
  onClaimProceedsSuccess,
  onShowToast,
  onSocketGem,
  onOpenWeaponGems,
  onSelectAscension,
  onClaimAct1Readiness,
}) => {
  const act1FinaleDone = isAct1FinaleCleared(state);
  const terraUnlocked = Boolean(state.terravoraUnlocked);
  const gemsUnlocked = isGemsSystemUnlocked(state);

  const [subTab, setSubTab] = useState<AuctionSubTab>('browse');
  const [listings, setListings] = useState<ClientAuctionListing[]>([]);
  const [pendingProceeds, setPendingProceeds] = useState<number>(0);
  const [recentSales, setRecentSales] = useState<ClientAuctionSaleRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [slotFilter, setSlotFilter] = useState<'all' | EquipSlot>('all');
  const [rarityFilter, setRarityFilter] = useState<'all' | 'legendary' | 'mythic'>('all');
  const [priceInputs, setPriceInputs] = useState<Record<string, string>>({});

  const sellerDisplayName = useMemo(() => {
    const cls = state.heroClass === 'mage' ? 'Arcanist' : 'Vanguard';
    return `${cls} Lv.${state.level}`;
  }, [state.heroClass, state.level]);

  const fetchListings = useCallback(
    async (silent = false) => {
      if (!act1FinaleDone) return;
      if (!silent) setLoading(true);
      try {
        const res = await fetch(
          `/api/auction/listings?sellerId=${encodeURIComponent(sellerId)}`
        );
        if (!res.ok) return;
        const data = (await res.json()) as {
          listings?: ClientAuctionListing[];
          pendingProceeds?: number;
          recentSales?: ClientAuctionSaleRecord[];
        };
        if (Array.isArray(data.listings)) setListings(data.listings);
        if (typeof data.pendingProceeds === 'number') setPendingProceeds(data.pendingProceeds);
        if (Array.isArray(data.recentSales)) setRecentSales(data.recentSales);
      } catch {
        // Ignore transient poll errors
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [act1FinaleDone, sellerId]
  );

  useEffect(() => {
    if (!act1FinaleDone) return;
    void fetchListings(false);
    const id = window.setInterval(() => {
      void fetchListings(true);
    }, 6000);
    return () => window.clearInterval(id);
  }, [act1FinaleDone, fetchListings]);

  const handleListItem = async (item: GearItem) => {
    const check = isAuctionTradeableGear(item);
    if (!check.ok) {
      onShowToast(check.reason ?? 'Item cannot be traded on Auction.');
      return;
    }
    const rawPrice = Number(priceInputs[item.uid] ?? '');
    const priceCrystals = Math.floor(rawPrice);
    if (!Number.isFinite(priceCrystals) || priceCrystals < 10 || priceCrystals > 999999) {
      onShowToast('Enter a Crystal price between 10 and 999,999.');
      return;
    }
    setBusyId(item.uid);
    try {
      const res = await fetch('/api/auction/list', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sellerId,
          sellerName: sellerDisplayName,
          item,
          priceCrystals,
          act1FinaleCleared: act1FinaleDone,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        onShowToast(data.error ?? 'Failed to list item.');
        return;
      }
      if (Array.isArray(data.listings)) setListings(data.listings);
      if (Array.isArray(data.recentSales)) setRecentSales(data.recentSales);
      onListGearSuccess(item.uid, data.listings ?? []);
      setPriceInputs((prev) => {
        const next = { ...prev };
        delete next[item.uid];
        return next;
      });
      onShowToast(`Listed ${item.name} for ${priceCrystals.toLocaleString()} Crystals!`);
    } catch {
      onShowToast('Auction server connection failed.');
    } finally {
      setBusyId(null);
    }
  };

  const handleBuyListing = async (listing: ClientAuctionListing) => {
    if (listing.sellerId === sellerId) {
      onShowToast('Cancel your own listing from My Listings to retrieve it.');
      return;
    }
    if (state.starShards < listing.priceCrystals) {
      onShowToast(
        `Need ${listing.priceCrystals.toLocaleString()} Crystals (you have ${state.starShards.toLocaleString()}).`
      );
      return;
    }
    setBusyId(listing.id);
    try {
      const res = await fetch('/api/auction/buy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          buyerId: sellerId,
          buyerName: sellerDisplayName,
          listingId: listing.id,
          buyerCrystals: state.starShards,
          act1FinaleCleared: act1FinaleDone,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok || !data.item) {
        onShowToast(data.error ?? 'Purchase failed.');
        await fetchListings(true);
        return;
      }
      if (Array.isArray(data.listings)) setListings(data.listings);
      if (Array.isArray(data.recentSales)) setRecentSales(data.recentSales);
      onBuyGearSuccess(data.item as GearItem, data.priceCrystals ?? listing.priceCrystals);
    } catch {
      onShowToast('Auction server connection failed.');
    } finally {
      setBusyId(null);
    }
  };

  const handleCancelListing = async (listing: ClientAuctionListing) => {
    setBusyId(listing.id);
    try {
      const res = await fetch('/api/auction/cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sellerId, listingId: listing.id }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok || !data.item) {
        onShowToast(data.error ?? 'Could not cancel listing.');
        await fetchListings(true);
        return;
      }
      if (Array.isArray(data.listings)) setListings(data.listings);
      onCancelListingSuccess(data.item as GearItem);
    } catch {
      onShowToast('Auction server connection failed.');
    } finally {
      setBusyId(null);
    }
  };

  const handleClaimProceeds = async () => {
    if (pendingProceeds <= 0) return;
    setBusyId('claim_proceeds');
    try {
      const res = await fetch('/api/auction/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sellerId }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        onShowToast(data.error ?? 'Could not claim Crystal proceeds.');
        return;
      }
      const gained = Number(data.claimedCrystals ?? 0);
      setPendingProceeds(0);
      if (gained > 0) {
        onClaimProceedsSuccess(gained);
      } else {
        onShowToast('No pending Crystal proceeds to claim.');
      }
    } catch {
      onShowToast('Auction server connection failed.');
    } finally {
      setBusyId(null);
    }
  };

  const filteredBrowseListings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return listings.filter((l) => {
      if (slotFilter !== 'all' && l.item.slot !== slotFilter) return false;
      if (rarityFilter === 'legendary' && l.item.rarity !== 'legendary') return false;
      if (
        rarityFilter === 'mythic' &&
        l.item.rarity !== 'mythic' &&
        l.item.rarity !== 'ancient' &&
        l.item.rarity !== 'divine' &&
        l.item.rarity !== 'immortal'
      ) {
        return false;
      }
      if (q) {
        const setName = l.item.setId ? getGearSetDisplayName(l.item.setId).toLowerCase() : '';
        const matches =
          l.item.name.toLowerCase().includes(q) ||
          l.sellerName.toLowerCase().includes(q) ||
          setName.includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [listings, rarityFilter, searchQuery, slotFilter]);

  const myActiveListings = useMemo(
    () => listings.filter((l) => l.sellerId === sellerId),
    [listings, sellerId]
  );

  const sortedInventoryForSell = useMemo(() => {
    return [...state.inventory].sort((a, b) => {
      const aOk = isAuctionTradeableGear(a).ok ? 1 : 0;
      const bOk = isAuctionTradeableGear(b).ok ? 1 : 0;
      if (aOk !== bOk) return bOk - aOk;
      return (b.gearLevel ?? 0) - (a.gearLevel ?? 0);
    });
  }, [state.inventory]);

  if (!act1FinaleDone) {
    return (
      <div className="flex-1 min-h-0 flex items-center justify-center p-4">
        <div className="max-w-md w-full rounded-2xl bg-[#141925] border-2 border-amber-400/50 pixel-panel p-5 text-center space-y-3 text-white">
          <div className="w-12 h-12 mx-auto rounded-xl bg-amber-500/15 border border-amber-400/60 flex items-center justify-center">
            <Lock className="w-6 h-6 text-amber-300" />
          </div>
          <h2 className="text-base font-extrabold font-pixel text-amber-200">
            Auction House Sealed
          </h2>
          <p className="text-xs text-slate-300 leading-relaxed">
            Clear the <b className="text-sky-200">Act I Finale (Pelagos)</b> to open the cross-realm Auction House. Trade{' '}
            <b className="text-orange-300">eligible Legendary+</b> gear with other players using{' '}
            <b className="text-cyan-200">Crystals (Star Shards)</b>.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 min-h-0 flex flex-col gap-2.5 overflow-hidden">
      {/* Top Header & Crystal Balance */}
      <div className="shrink-0 rounded-2xl bg-[#141925] border-2 border-[#0B0E14] pixel-panel p-3 text-white flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-500/15 border border-amber-400/60 flex items-center justify-center shrink-0">
              <Gavel className="w-5 h-5 text-amber-300" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-extrabold font-pixel text-amber-200 flex items-center gap-2 flex-wrap">
                <span>Grand Auction House</span>
                <PixelGuideButton guideId="auction" size="xs" />
                <span className="text-[10px] font-mono-num px-1.5 py-0.5 rounded bg-[#0B0E14] border border-orange-400/50 text-orange-300">
                  Act II Late · Legendary+ Only
                </span>
              </h2>
              <p className="text-[11px] text-slate-300 truncate">
                Trade Act II Late gear with players using Crystals (converted to Prayer Seals in Sanctuary).
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="px-3 py-1.5 rounded-xl bg-[#0B0E14] border border-cyan-400/50 flex items-center gap-2 text-xs font-mono-num">
              <ResourceSprite kind="starShards" size={16} />
              <div>
                <div className="text-[9px] text-slate-400 leading-none">Crystals (Star Shards)</div>
                <div className="text-sm font-extrabold text-cyan-200 leading-tight">
                  {state.starShards.toLocaleString()}
                </div>
              </div>
            </div>

            {pendingProceeds > 0 && (
              <button
                type="button"
                disabled={busyId === 'claim_proceeds'}
                onClick={() => void handleClaimProceeds()}
                className="pixel-btn px-3 py-1.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 border-2 border-[#0B0E14] text-[#0B0E14] text-xs font-extrabold flex items-center gap-1.5 animate-pulse"
              >
                <ResourceSprite kind="starShards" size={15} />
                <span>Claim +{pendingProceeds.toLocaleString()}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => void fetchListings(false)}
              title="Refresh market listings"
              className="p-2 rounded-xl bg-[#1B2232] hover:bg-[#252E42] border border-slate-700 text-slate-200"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-amber-300' : ''}`} />
            </button>
          </div>
        </div>

        {/* Sub-Tabs */}
        <div className="flex items-center gap-1.5 flex-wrap pt-1 border-t border-slate-800">
          <button
            type="button"
            onClick={() => setSubTab('browse')}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 border transition ${
              subTab === 'browse'
                ? 'bg-amber-400 text-[#0B0E14] border-[#0B0E14]'
                : 'bg-[#10141C] text-slate-300 border-slate-800 hover:text-white'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            <span>Browse ({listings.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('sell')}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 border transition ${
              subTab === 'sell'
                ? 'bg-amber-400 text-[#0B0E14] border-[#0B0E14]'
                : 'bg-[#10141C] text-slate-300 border-slate-800 hover:text-white'
            }`}
          >
            <Tag className="w-3.5 h-3.5" />
            <span>Sell Gear</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('mine')}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 border transition ${
              subTab === 'mine'
                ? 'bg-amber-400 text-[#0B0E14] border-[#0B0E14]'
                : 'bg-[#10141C] text-slate-300 border-slate-800 hover:text-white'
            }`}
          >
            <Package className="w-3.5 h-3.5" />
            <span>My Listings ({myActiveListings.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setSubTab('vanguard')}
            className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 border transition ${
              subTab === 'vanguard'
                ? 'bg-purple-400 text-[#0B0E14] border-[#0B0E14]'
                : 'bg-[#10141C] text-slate-300 border-slate-800 hover:text-white'
            }`}
          >
            <Shield className="w-3.5 h-3.5" />
            <span>Ascension &amp; Gems</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 min-h-0 overflow-y-auto rounded-2xl bg-[#161B26] border-2 border-[#0B0E14] p-3 text-white space-y-3">
        {subTab === 'browse' && (
          <>
            {/* Filters */}
            <div className="flex items-center gap-2 flex-wrap">
              <div className="relative flex-1 min-w-[180px]">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search item, set, or seller..."
                  className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-[#0D111A] border border-slate-700 text-xs text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                />
              </div>
              <select
                value={slotFilter}
                onChange={(e) => setSlotFilter(e.target.value as 'all' | EquipSlot)}
                className="px-2.5 py-1.5 rounded-xl bg-[#0D111A] border border-slate-700 text-xs font-bold text-slate-200 focus:outline-none focus:border-amber-400"
              >
                <option value="all">All Slots</option>
                <option value="weapon">Weapon</option>
                <option value="offhand">Offhand</option>
                <option value="helm">Helm</option>
                <option value="armor">Armor</option>
                <option value="boots">Boots</option>
              </select>
              <select
                value={rarityFilter}
                onChange={(e) => setRarityFilter(e.target.value as 'all' | 'legendary' | 'mythic')}
                className="px-2.5 py-1.5 rounded-xl bg-[#0D111A] border border-slate-700 text-xs font-bold text-slate-200 focus:outline-none focus:border-amber-400"
              >
                <option value="all">All Legendary+</option>
                <option value="legendary">Legendary</option>
                <option value="mythic">Mythic+</option>
              </select>
            </div>

            {filteredBrowseListings.length === 0 ? (
              <div className="p-8 rounded-2xl bg-[#10141C] border border-slate-800 text-center space-y-2">
                <Gavel className="w-8 h-8 text-slate-500 mx-auto" />
                <div className="text-sm font-extrabold font-pixel text-slate-300">
                  No Active Player Listings Match
                </div>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  List your spare Act II Late Legendary or Mythic gear in the Sell Gear tab to trade with other adventurers for Crystals.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {filteredBrowseListings.map((listing) => {
                  const item = listing.item;
                  const rar = RARITY_CONFIG[item.rarity];
                  const isMine = listing.sellerId === sellerId;
                  const canAfford = state.starShards >= listing.priceCrystals;
                  return (
                    <div
                      key={listing.id}
                      className={`rounded-xl bg-[#10141C] border-2 p-3 flex flex-col justify-between gap-2.5 ${rar.ring}`}
                    >
                      <div className="flex items-start gap-3">
                        <div className={`relative w-13 h-13 rounded-xl bg-[#090C12] border-2 flex items-center justify-center shrink-0 ${rar.ring}`}>
                          <GearIcon
                            slot={item.slot}
                            variant={item.styleVariant}
                            tier={item.tier}
                            name={item.name}
                            size={40}
                          />
                          {item.slot === 'weapon' && (item.gems?.length ?? 0) > 0 && (
                            <span className="absolute -bottom-1 -left-1 p-[2px] rounded bg-[#0B0E14] border border-slate-600 flex flex-col-reverse items-center gap-[1px]">
                              {(item.gems ?? []).slice(0, 3).map((tok, idx) => {
                                const parsed = parseGemToken(tok);
                                const gem = getGemDef(parsed?.id);
                                return (
                                  <span
                                    key={idx}
                                    className="w-1.5 h-1.5 rounded-full"
                                    style={{ backgroundColor: gem ? gem.color : '#334155' }}
                                  />
                                );
                              })}
                            </span>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2 flex-wrap text-[10px] font-mono-num">
                            <span className="font-bold" style={{ color: rar.hex }}>
                              {rar.label.toUpperCase()} · Lv.{item.gearLevel ?? 60}
                            </span>
                            <span className="text-slate-400">Seller: {listing.sellerName}</span>
                          </div>
                          <div className="text-xs sm:text-sm font-extrabold font-pixel text-white truncate mt-0.5">
                            {item.name}
                          </div>
                          <div className="text-[10px] text-slate-400 flex items-center gap-2 flex-wrap mt-0.5">
                            <span className="uppercase">{item.slot}</span>
                            {item.classVariant !== 'neutral' && (
                              <span className="text-amber-300 font-bold capitalize">· {item.classVariant}</span>
                            )}
                            {item.setId && (
                              <span className="text-cyan-300">· {getGearSetDisplayName(item.setId)}</span>
                            )}
                          </div>
                          <div className="text-[10px] font-mono-num text-slate-200 mt-1 flex flex-wrap gap-x-2.5">
                            {item.baseAtk > 0 && <span>ATK +{item.baseAtk}</span>}
                            {item.baseDef > 0 && <span>DEF +{item.baseDef}</span>}
                            {item.baseHp > 0 && <span>HP +{item.baseHp}</span>}
                            {item.baseSpd > 0 && <span>SPD +{item.baseSpd}</span>}
                          </div>
                          {item.substats && item.substats.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-1.5">
                              {item.substats.map((s, idx) => (
                                <span
                                  key={`${s.id}_${idx}`}
                                  className="px-1.5 py-0.5 rounded bg-[#182030] border border-slate-700 text-[9px] font-mono-num text-emerald-300"
                                >
                                  {s.label} +{s.value}%
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-800/90">
                        <div className="inline-flex items-center gap-1.5 text-sm font-extrabold font-mono-num text-cyan-200">
                          <ResourceSprite kind="starShards" size={16} />
                          <span>{listing.priceCrystals.toLocaleString()}</span>
                        </div>
                        {isMine ? (
                          <button
                            type="button"
                            disabled={busyId === listing.id}
                            onClick={() => void handleCancelListing(listing)}
                            className="px-3 py-1.5 rounded-xl bg-rose-950/80 hover:bg-rose-900 border border-rose-500/60 text-rose-200 text-xs font-extrabold flex items-center gap-1"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Cancel Listing</span>
                          </button>
                        ) : (
                          <button
                            type="button"
                            disabled={!canAfford || busyId === listing.id}
                            onClick={() => void handleBuyListing(listing)}
                            className={`pixel-btn px-3.5 py-1.5 rounded-xl border-2 border-[#0B0E14] text-xs font-extrabold flex items-center gap-1.5 ${
                              canAfford
                                ? 'bg-cyan-400 hover:bg-cyan-300 text-[#0B0E14]'
                                : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                            }`}
                          >
                            <Coins className="w-3.5 h-3.5" />
                            <span>{canAfford ? 'Buy Gear' : 'Low Crystals'}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}

        {subTab === 'sell' && (
          <div className="space-y-2.5">
            <div className="p-2.5 rounded-xl bg-[#0D111A] border border-slate-800 text-[11px] text-slate-300 flex items-center justify-between gap-2 flex-wrap">
              <span>
                Only unequipped, unlocked <b className="text-orange-300">Legendary+</b> gear from{' '}
                <b className="text-amber-300">Act II Late</b> (Verdant Ley-Weaver, Tecton Marshal, Astral-Geode, Slag-Monarch, Helion Eclipse, Solkar Colossus) can be listed.
              </span>
              <span className="font-mono-num text-cyan-300 font-bold">
                Bag: {state.inventory.length} items
              </span>
            </div>

            {sortedInventoryForSell.length === 0 ? (
              <div className="p-6 rounded-xl bg-[#10141C] border border-slate-800 text-center text-xs text-slate-400">
                Your gear bag is empty. Clear Terravora Dungeons to find tradeable Act II Late Legendary+ gear!
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                {sortedInventoryForSell.map((item) => {
                  const rar = RARITY_CONFIG[item.rarity];
                  const eligibility = isAuctionTradeableGear(item);
                  return (
                    <div
                      key={item.uid}
                      className={`rounded-xl bg-[#10141C] border p-2.5 flex flex-col justify-between gap-2 ${
                        eligibility.ok ? 'border-amber-400/55' : 'border-slate-800 opacity-70'
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className={`w-11 h-11 rounded-xl bg-[#090C12] border flex items-center justify-center shrink-0 ${rar.ring}`}>
                          <GearIcon
                            slot={item.slot}
                            variant={item.styleVariant}
                            tier={item.tier}
                            name={item.name}
                            size={34}
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-[10px] font-mono-num font-bold flex items-center gap-1.5 flex-wrap">
                            <span style={{ color: rar.hex }}>{rar.label.toUpperCase()}</span>
                            <span className="text-slate-500">·</span>
                            <span className="text-slate-300">T{item.tier} Lv.{item.gearLevel ?? 1}</span>
                            {eligibility.ok ? (
                              <span className="text-emerald-300">· Tradeable</span>
                            ) : (
                              <span className="text-rose-300">· {eligibility.reason}</span>
                            )}
                          </div>
                          <div className="text-xs font-extrabold font-pixel text-white truncate">
                            {item.name}
                          </div>
                          <div className="text-[10px] font-mono-num text-slate-400 flex flex-wrap gap-x-2">
                            {item.baseAtk > 0 && <span>ATK {item.baseAtk}</span>}
                            {item.baseDef > 0 && <span>DEF {item.baseDef}</span>}
                            {item.baseHp > 0 && <span>HP {item.baseHp}</span>}
                            {item.baseSpd > 0 && <span>SPD {item.baseSpd}</span>}
                          </div>
                        </div>
                      </div>

                      {eligibility.ok && (
                        <div className="flex items-center gap-2 pt-2 border-t border-slate-800">
                          <div className="relative flex-1">
                            <input
                              type="number"
                              min={10}
                              max={999999}
                              value={priceInputs[item.uid] ?? ''}
                              onChange={(e) =>
                                setPriceInputs((prev) => ({
                                  ...prev,
                                  [item.uid]: e.target.value,
                                }))
                              }
                              placeholder="Crystals (min 10)"
                              className="w-full px-2.5 py-1.5 rounded-lg bg-[#090C12] border border-slate-700 text-xs font-mono-num text-cyan-200 placeholder:text-slate-500 focus:outline-none focus:border-amber-400"
                            />
                          </div>
                          <button
                            type="button"
                            disabled={busyId === item.uid}
                            onClick={() => void handleListItem(item)}
                            className="pixel-btn px-3 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 border-2 border-[#0B0E14] text-[#0B0E14] text-xs font-extrabold shrink-0"
                          >
                            {busyId === item.uid ? 'Listing...' : 'List Item'}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {subTab === 'mine' && (
          <div className="space-y-3">
            <div className="rounded-xl bg-[#0D111A] border border-emerald-500/40 p-3 flex items-center justify-between gap-3 flex-wrap">
              <div>
                <div className="text-xs font-extrabold font-pixel text-emerald-300">
                  Unclaimed Crystal Proceeds
                </div>
                <div className="text-[11px] text-slate-300">
                  Crystals earned when other players purchase your listed gear.
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 text-base font-extrabold font-mono-num text-cyan-200">
                  <ResourceSprite kind="starShards" size={18} />
                  <span>{pendingProceeds.toLocaleString()}</span>
                </span>
                <button
                  type="button"
                  disabled={pendingProceeds <= 0 || busyId === 'claim_proceeds'}
                  onClick={() => void handleClaimProceeds()}
                  className="pixel-btn px-3.5 py-1.5 rounded-xl bg-emerald-400 hover:bg-emerald-300 border-2 border-[#0B0E14] text-[#0B0E14] text-xs font-extrabold disabled:opacity-40"
                >
                  Claim Crystals
                </button>
              </div>
            </div>

            <div>
              <div className="text-xs font-extrabold font-pixel text-amber-200 mb-2">
                Your Active Listings ({myActiveListings.length}/20)
              </div>
              {myActiveListings.length === 0 ? (
                <div className="p-4 rounded-xl bg-[#10141C] border border-slate-800 text-xs text-slate-400 text-center">
                  You have no active listings right now.
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {myActiveListings.map((listing) => {
                    const rar = RARITY_CONFIG[listing.item.rarity];
                    return (
                      <div
                        key={listing.id}
                        className={`rounded-xl bg-[#10141C] border-2 p-2.5 flex items-center justify-between gap-2 ${rar.ring}`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <GearIcon
                            slot={listing.item.slot}
                            variant={listing.item.styleVariant}
                            tier={listing.item.tier}
                            name={listing.item.name}
                            size={34}
                          />
                          <div className="min-w-0">
                            <div className="text-xs font-extrabold font-pixel text-white truncate">
                              {listing.item.name}
                            </div>
                            <div className="text-[11px] font-mono-num text-cyan-200 flex items-center gap-1">
                              <ResourceSprite kind="starShards" size={12} />
                              <span>{listing.priceCrystals.toLocaleString()}</span>
                            </div>
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={busyId === listing.id}
                          onClick={() => void handleCancelListing(listing)}
                          className="px-2.5 py-1.5 rounded-lg bg-rose-950/80 hover:bg-rose-900 border border-rose-500/50 text-rose-200 text-[11px] font-extrabold shrink-0"
                        >
                          Cancel
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {recentSales.length > 0 && (
              <div>
                <div className="text-xs font-extrabold font-pixel text-slate-300 mb-2 flex items-center gap-1.5">
                  <History className="w-3.5 h-3.5 text-cyan-300" />
                  <span>Recent Realm Sales</span>
                </div>
                <div className="space-y-1.5">
                  {recentSales.slice(0, 10).map((sale) => (
                    <div
                      key={sale.id}
                      className="px-3 py-2 rounded-xl bg-[#10141C] border border-slate-800 flex items-center justify-between gap-2 text-[11px]"
                    >
                      <div className="min-w-0 truncate">
                        <span style={{ color: RARITY_CONFIG[sale.rarity].hex }} className="font-bold">
                          {sale.itemName}
                        </span>
                        <span className="text-slate-400">
                          {' '}
                          ({sale.sellerName} → {sale.buyerName})
                        </span>
                      </div>
                      <span className="inline-flex items-center gap-1 font-mono-num font-bold text-cyan-200 shrink-0">
                        <ResourceSprite kind="starShards" size={13} />
                        <span>{sale.priceCrystals.toLocaleString()}</span>
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {subTab === 'vanguard' && (
          <div className="space-y-3">
            {terraUnlocked && onClaimAct1Readiness && !state.act1ReadinessClaimed && (
              <div className="p-3 rounded-xl bg-[#1D2332] border border-amber-500/40 flex items-center justify-between gap-2">
                <span className="text-xs font-pixel font-bold text-amber-300">
                  Terravora Expedition Prep Cache
                </span>
                <button
                  type="button"
                  onClick={onClaimAct1Readiness}
                  className="px-3 py-1 rounded-lg bg-amber-500 hover:bg-amber-400 text-[#121620] text-xs font-bold"
                >
                  Claim Prep Cache
                </button>
              </div>
            )}

            {terraUnlocked ? (
              <>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs font-pixel font-bold text-cyan-300 uppercase">
                    <GuideFeatureLogo featureId="terra_gear_gems" size={18} />
                    <span>Weapon Gems (Sunforge Core)</span>
                  </div>
                  {!gemsUnlocked ? (
                    <div className="p-3 rounded-xl bg-[#1D2332] border border-slate-700 text-xs text-slate-300">
                      Weapon Gems unlock at <b>Sunforge Core (Terravora Ch.4 · Lv.50 / Stage 126)</b> and
                      socket exclusively in your <b>Weapon</b> inside the Gear tab.
                    </div>
                  ) : (
                    <MythicSetsAndGemsPanel
                      state={state}
                      equipped={equipped}
                      materials={materials}
                      onSocketGem={onSocketGem}
                      onOpenWeaponGems={onOpenWeaponGems}
                    />
                  )}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                    {ACT2_CHAPTER_GATES.map((g) => {
                      const unlocked = isAct2ChapterUnlocked(state, g.chapter);
                      return (
                        <div
                          key={g.chapter}
                          className={`p-2 rounded-lg border text-[10px] ${
                            unlocked
                              ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-100'
                              : 'bg-[#121620] border-slate-800 text-slate-400'
                          }`}
                        >
                          <div className="font-bold flex items-center gap-1">
                            {unlocked ? (
                              <CheckCircle2 className="w-3 h-3 text-emerald-300 shrink-0" />
                            ) : (
                              <Lock className="w-3 h-3 shrink-0" />
                            )}
                            <span className="truncate">{g.title}</span>
                          </div>
                          <div className="text-[9px] opacity-80 mt-0.5">{g.features.join(' · ')}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <span className="text-xs font-pixel font-bold text-purple-300 flex items-center gap-1.5 uppercase">
                      <GuideFeatureLogo featureId="terra_ascension" size={18} /> Vanguard Class Ascension
                    </span>
                    {state.ascendedClass && (
                      <span className="text-[10px] font-bold text-amber-300 inline-flex items-center gap-1">
                        <Lock className="w-3 h-3" /> Permanent Choice
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
                    {(['knight', 'assassin', 'cleric', 'sorcerer'] as Act2AscensionId[]).map((id) => {
                      const perk = ASCENSION_COMBAT_PERKS[id];
                      const isSelected = state.ascendedClass === id;
                      const matchesHeroClass =
                        (state.heroClass === 'swordsman' && (id === 'knight' || id === 'assassin')) ||
                        (state.heroClass === 'mage' && (id === 'cleric' || id === 'sorcerer'));
                      const lockedByChoice = Boolean(state.ascendedClass && state.ascendedClass !== id);
                      const disabled = !matchesHeroClass || Boolean(state.ascendedClass);
                      return (
                        <button
                          key={id}
                          type="button"
                          disabled={disabled}
                          onClick={() => onSelectAscension(id)}
                          className={`min-h-[64px] p-2.5 rounded-xl border-2 text-left transition ${
                            isSelected
                              ? 'bg-amber-500/20 border-amber-400 text-white'
                              : lockedByChoice || !matchesHeroClass
                              ? 'bg-[#10141C] border-slate-800/80 text-slate-500 opacity-60 cursor-not-allowed'
                              : 'bg-[#1D2332] border-slate-700 hover:border-amber-400 text-slate-200'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1 text-[11px] font-bold">
                            <span className="inline-flex items-center gap-1.5 min-w-0">
                              <ClassLogo classId={id} size={18} />
                              <span style={{ color: isSelected || (!lockedByChoice && matchesHeroClass) ? perk.color : undefined }}>
                                {perk.name}
                              </span>
                            </span>
                            <span className="text-[8px] px-1.5 py-0.5 rounded bg-[#0B0E14] text-slate-300 inline-flex items-center gap-0.5 shrink-0">
                              {(lockedByChoice || !matchesHeroClass) && <Lock className="w-2.5 h-2.5" />}
                              <span>
                                {isSelected
                                  ? 'ACTIVE'
                                  : lockedByChoice
                                  ? 'LOCKED'
                                  : !matchesHeroClass
                                  ? 'OTHER CLASS'
                                  : perk.badge}
                              </span>
                            </span>
                          </div>
                          <div className="text-[10px] font-bold text-white mt-1 flex items-center gap-1">
                            <Shield className="w-3 h-3" style={{ color: perk.color }} />
                            {perk.perkTitle}
                          </div>
                          <div className="text-[9px] text-slate-400 leading-snug mt-0.5">{perk.perkDesc}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </>
            ) : (
              <div className="p-4 rounded-xl bg-[#10141C] border border-slate-800 text-xs text-slate-300">
                Cross the Eastern Horizon into Terravora to unlock Vanguard Class Ascension and Weapon Gems.
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
