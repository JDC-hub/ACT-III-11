import crypto from 'node:crypto';
import fs from 'node:fs';
import type { Express } from 'express';
import type { GearItem, Rarity } from '../src/types/game.ts';
import { isAuctionTradeableGear } from '../src/data/auctionTradeRules.ts';
import { clamp, sanitizeText } from '../shared/combatMath.ts';

const AUCTION_STORE_PATH = '/tmp/sxs_auction_house_v1.json';
const AUCTION_MIN_CRYSTALS = 10;
const AUCTION_MAX_CRYSTALS = 999_999;
const AUCTION_MAX_LISTINGS_PER_SELLER = 20;

interface ServerAuctionListing {
  id: string;
  sellerId: string;
  sellerName: string;
  item: GearItem;
  priceCrystals: number;
  listedAt: number;
}

interface ServerAuctionSaleRecord {
  id: string;
  itemName: string;
  rarity: Rarity;
  gearLevel?: number;
  priceCrystals: number;
  sellerName: string;
  buyerName: string;
  soldAt: number;
}

interface PersistedAuctionStore {
  listings: ServerAuctionListing[];
  pendingProceeds: Record<string, number>;
  recentSales: ServerAuctionSaleRecord[];
}

const auctionListings = new Map<string, ServerAuctionListing>();
const auctionPendingProceeds = new Map<string, number>();
let auctionRecentSales: ServerAuctionSaleRecord[] = [];

export function loadAuctionStore(): void {
  try {
    if (!fs.existsSync(AUCTION_STORE_PATH)) return;
    const raw = fs.readFileSync(AUCTION_STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<PersistedAuctionStore>;
    if (Array.isArray(parsed.listings)) {
      for (const l of parsed.listings) {
        if (l && typeof l.id === 'string' && l.item && isAuctionTradeableGear(l.item).ok) {
          auctionListings.set(l.id, l);
        }
      }
    }
    if (parsed.pendingProceeds && typeof parsed.pendingProceeds === 'object') {
      for (const [k, v] of Object.entries(parsed.pendingProceeds)) {
        if (typeof v === 'number' && Number.isFinite(v) && v > 0) {
          auctionPendingProceeds.set(k, Math.floor(v));
        }
      }
    }
    if (Array.isArray(parsed.recentSales)) {
      auctionRecentSales = parsed.recentSales.slice(0, 25);
    }
  } catch {
    // Ignore corrupt cache on cold start
  }
}

function saveAuctionStore(): void {
  try {
    const payload: PersistedAuctionStore = {
      listings: Array.from(auctionListings.values()),
      pendingProceeds: Object.fromEntries(auctionPendingProceeds.entries()),
      recentSales: auctionRecentSales.slice(0, 25),
    };
    fs.writeFileSync(AUCTION_STORE_PATH, JSON.stringify(payload), 'utf8');
  } catch {
    // Ignore disk write issues in ephemeral containers
  }
}

function getSortedAuctionListings(): ServerAuctionListing[] {
  return Array.from(auctionListings.values()).sort((a, b) => b.listedAt - a.listedAt);
}


export function getAuctionListingCount(): number {
  return auctionListings.size;
}

export function registerAuctionRoutes(app: Express): void {
  app.get('/api/auction/listings', (req, res) => {
    const sellerId = String(req.query.sellerId ?? '').trim().slice(0, 80);
    res.json({
      listings: getSortedAuctionListings(),
      pendingProceeds: sellerId ? auctionPendingProceeds.get(sellerId) ?? 0 : 0,
      recentSales: auctionRecentSales.slice(0, 20),
    });
  });

  app.post('/api/auction/list', (req, res) => {
    const body = (req.body ?? {}) as {
      sellerId?: unknown;
      sellerName?: unknown;
      item?: unknown;
      priceCrystals?: unknown;
      act1FinaleCleared?: unknown;
    };
    if (body.act1FinaleCleared !== true) {
      res.status(403).json({ error: 'Finish the Act I Finale to trade in the Auction House.' });
      return;
    }
    const sellerId = typeof body.sellerId === 'string' ? body.sellerId.trim().slice(0, 80) : '';
    const sellerName =
      typeof body.sellerName === 'string' && body.sellerName.trim().length > 0
        ? body.sellerName.trim().slice(0, 28)
        : 'Traveler';
    if (sellerId.length < 4) {
      res.status(400).json({ error: 'Invalid seller identity.' });
      return;
    }
    const priceCrystals = Math.floor(Number(body.priceCrystals));
    if (
      !Number.isFinite(priceCrystals) ||
      priceCrystals < AUCTION_MIN_CRYSTALS ||
      priceCrystals > AUCTION_MAX_CRYSTALS
    ) {
      res.status(400).json({
        error: `Price must be between ${AUCTION_MIN_CRYSTALS} and ${AUCTION_MAX_CRYSTALS.toLocaleString()} Crystals.`,
      });
      return;
    }
    const rawItem = body.item as GearItem | undefined;
    if (!rawItem || typeof rawItem !== 'object' || typeof rawItem.uid !== 'string' || typeof rawItem.name !== 'string') {
      res.status(400).json({ error: 'Invalid gear item payload.' });
      return;
    }
    const tradeCheck = isAuctionTradeableGear(rawItem);
    if (!tradeCheck.ok) {
      res.status(400).json({ error: tradeCheck.reason ?? 'Item is not eligible for Auction.' });
      return;
    }
    const activeBySeller = Array.from(auctionListings.values()).filter((l) => l.sellerId === sellerId);
    if (activeBySeller.length >= AUCTION_MAX_LISTINGS_PER_SELLER) {
      res.status(400).json({ error: `Max ${AUCTION_MAX_LISTINGS_PER_SELLER} active listings per player.` });
      return;
    }
    const duplicateUid = Array.from(auctionListings.values()).some((l) => l.item.uid === rawItem.uid);
    if (duplicateUid) {
      res.status(409).json({ error: 'This gear piece is already listed.' });
      return;
    }

    const cleanItem: GearItem = {
      ...rawItem,
      locked: false,
    };
    const listing: ServerAuctionListing = {
      id: `auc_${crypto.randomBytes(6).toString('hex')}`,
      sellerId,
      sellerName,
      item: cleanItem,
      priceCrystals,
      listedAt: Date.now(),
    };
    auctionListings.set(listing.id, listing);
    saveAuctionStore();
    res.status(201).json({
      ok: true,
      listing,
      listings: getSortedAuctionListings(),
      pendingProceeds: auctionPendingProceeds.get(sellerId) ?? 0,
      recentSales: auctionRecentSales.slice(0, 20),
    });
  });

  app.post('/api/auction/buy', (req, res) => {
    const body = (req.body ?? {}) as {
      buyerId?: unknown;
      buyerName?: unknown;
      listingId?: unknown;
      buyerCrystals?: unknown;
      act1FinaleCleared?: unknown;
    };
    if (body.act1FinaleCleared !== true) {
      res.status(403).json({ error: 'Finish the Act I Finale to purchase from the Auction House.' });
      return;
    }
    const buyerId = typeof body.buyerId === 'string' ? body.buyerId.trim().slice(0, 80) : '';
    const buyerName =
      typeof body.buyerName === 'string' && body.buyerName.trim().length > 0
        ? body.buyerName.trim().slice(0, 28)
        : 'Adventurer';
    const listingId = typeof body.listingId === 'string' ? body.listingId.trim() : '';
    const buyerCrystals = Math.floor(Number(body.buyerCrystals ?? 0));
    if (buyerId.length < 4 || !listingId) {
      res.status(400).json({ error: 'Invalid purchase request.' });
      return;
    }
    const listing = auctionListings.get(listingId);
    if (!listing) {
      res.status(404).json({ error: 'Listing was already purchased or cancelled.' });
      return;
    }
    if (listing.sellerId === buyerId) {
      res.status(400).json({ error: 'You cannot buy your own listing. Cancel it to retrieve your gear.' });
      return;
    }
    if (!Number.isFinite(buyerCrystals) || buyerCrystals < listing.priceCrystals) {
      res.status(400).json({ error: `Need ${listing.priceCrystals.toLocaleString()} Crystals (Star Shards).` });
      return;
    }

    auctionListings.delete(listingId);
    auctionPendingProceeds.set(
      listing.sellerId,
      (auctionPendingProceeds.get(listing.sellerId) ?? 0) + listing.priceCrystals
    );
    auctionRecentSales = [
      {
        id: `sale_${crypto.randomBytes(5).toString('hex')}`,
        itemName: listing.item.name,
        rarity: listing.item.rarity,
        gearLevel: listing.item.gearLevel,
        priceCrystals: listing.priceCrystals,
        sellerName: listing.sellerName,
        buyerName,
        soldAt: Date.now(),
      },
      ...auctionRecentSales,
    ].slice(0, 25);
    saveAuctionStore();

    res.json({
      ok: true,
      item: listing.item,
      priceCrystals: listing.priceCrystals,
      listingId,
      listings: getSortedAuctionListings(),
      pendingProceeds: auctionPendingProceeds.get(buyerId) ?? 0,
      recentSales: auctionRecentSales.slice(0, 20),
    });
  });

  app.post('/api/auction/cancel', (req, res) => {
    const body = (req.body ?? {}) as { sellerId?: unknown; listingId?: unknown };
    const sellerId = typeof body.sellerId === 'string' ? body.sellerId.trim().slice(0, 80) : '';
    const listingId = typeof body.listingId === 'string' ? body.listingId.trim() : '';
    const listing = auctionListings.get(listingId);
    if (!listing) {
      res.status(404).json({ error: 'Listing no longer exists.' });
      return;
    }
    if (listing.sellerId !== sellerId) {
      res.status(403).json({ error: 'Only the listing owner can cancel this auction.' });
      return;
    }
    auctionListings.delete(listingId);
    saveAuctionStore();
    res.json({
      ok: true,
      item: listing.item,
      listings: getSortedAuctionListings(),
      pendingProceeds: auctionPendingProceeds.get(sellerId) ?? 0,
      recentSales: auctionRecentSales.slice(0, 20),
    });
  });

  app.post('/api/auction/claim', (req, res) => {
    const body = (req.body ?? {}) as { sellerId?: unknown };
    const sellerId = typeof body.sellerId === 'string' ? body.sellerId.trim().slice(0, 80) : '';
    if (sellerId.length < 4) {
      res.status(400).json({ error: 'Invalid seller identity.' });
      return;
    }
    const amount = auctionPendingProceeds.get(sellerId) ?? 0;
    if (amount > 0) {
      auctionPendingProceeds.delete(sellerId);
      saveAuctionStore();
    }
    res.json({
      ok: true,
      claimedCrystals: amount,
      pendingProceeds: 0,
      listings: getSortedAuctionListings(),
      recentSales: auctionRecentSales.slice(0, 20),
    });
  });

}
