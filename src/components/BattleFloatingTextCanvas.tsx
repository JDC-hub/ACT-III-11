import React, { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { BattleSpeed } from '../types/game';

export type FloatingPopupKind =
  | 'normal'
  | 'crit'
  | 'heal'
  | 'weak'
  | 'combo'
  | 'skill'
  | 'parry'
  | 'stagger';

export type BattleTextDensity = 'auto' | 'full' | 'min';

export interface FloatingPopupRequest {
  text: string;
  side: 'hero' | 'enemy';
  isCrit?: boolean;
  isHeal?: boolean;
  isWeak?: boolean;
  xOffset?: number;
  yOffset?: number;
  targetUid?: string;
  kind?: FloatingPopupKind;
}

export interface BattleFloatingTextCanvasHandle {
  pushPopups: (items: FloatingPopupRequest[]) => void;
  clear: () => void;
}

interface BattleFloatingTextCanvasProps {
  stageRef: React.RefObject<HTMLDivElement | null>;
  heroRef: React.RefObject<HTMLDivElement | null>;
  enemyRefs: React.MutableRefObject<Map<string, HTMLElement>>;
  battleSpeed: BattleSpeed;
  density: BattleTextDensity;
}

type PopupIconId =
  | 'crit'
  | 'weak'
  | 'weaken'
  | 'armor_break'
  | 'marked'
  | 'poison'
  | 'burn'
  | 'light_lock'
  | 'frozen'
  | 'aegis'
  | 'frenzy'
  | 'regen'
  | 'thorns'
  | 'parry'
  | 'guard'
  | 'stagger'
  | 'cleanse'
  | 'resist'
  | 'dot'
  | 'cd'
  | 'light_gain'
  | 'counter';

interface ActivePopupParticle {
  text: string;
  icon?: PopupIconId;
  x: number;
  y: number;
  vx: number;
  riseDist: number;
  color: string;
  fontSize: number;
  iconSize: number;
  halfW: number;
  halfH: number;
  maxScale: number;
  bornAt: number;
  durationMs: number;
  isHeavy: boolean;
}

const POPUP_FONT_FAMILY = "'Raster Forge', 'Pixelated Elegance', 'Pixelify Sans', sans-serif";
const POPUP_GAP = 3;
const POPUP_PAD_X = 6;
const POPUP_PAD_Y = 6;

interface ActiveCritSpark {
  x: number;
  y: number;
  prevX: number;
  prevY: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  bornAt: number;
  durationMs: number;
  lastStepAt: number;
}

interface ActiveCritFlare {
  x: number;
  y: number;
  maxRadius: number;
  rotation: number;
  coreColor: string;
  ringColor: string;
  bornAt: number;
  durationMs: number;
}

function resolveColor(item: FloatingPopupRequest): string {
  if (item.kind === 'stagger') return '#FDE68A';
  if (item.kind === 'combo') return '#F0ABFC';
  if (item.kind === 'skill') return '#C4B5FD';
  if (item.kind === 'parry') return '#7DD3FC';
  if (item.isHeal || item.kind === 'heal') return '#6EE7B7';
  if (item.isCrit || item.kind === 'crit') return '#FCD34D';
  if (item.isWeak || item.kind === 'weak') return '#67E8F9';
  if (item.side === 'hero') return '#FB7185';
  return '#FFFFFF';
}

function isLowPriorityMicroPopup(item: FloatingPopupRequest): boolean {
  if (item.kind === 'stagger' || item.kind === 'combo' || item.kind === 'parry') return false;
  if (item.isCrit || item.kind === 'crit') return false;
  const t = item.text;
  // Secondary micro-labels that create severe visual noise & clutter during 2x/3x speed
  if (
    t.includes('✦') ||
    t.includes('DOT') ||
    t.includes('BURN') ||
    t.includes('LEECH') ||
    t.includes('THORNS') ||
    t === 'SHIELD REFRESH' ||
    t.includes('CD')
  ) {
    return true;
  }
  return false;
}

// 10x10 crisp pixel-art icon definitions (each row is 10 chars, '.' = transparent)
const POPUP_ICON_SPRITES: Record<PopupIconId, { rows: string[]; map: Record<string, string> }> = {
  crit: {
    rows: [
      '....##....',
      '....##....',
      '.#..**..#.',
      '..#****#..',
      '##**WW**##',
      '##**WW**##',
      '..#****#..',
      '.#..**..#.',
      '....##....',
      '....##....',
    ],
    map: { '#': '#F59E0B', '*': '#FDE047', W: '#FFFFFF' },
  },
  weak: {
    rows: [
      '...####...',
      '...#**#...',
      '...#**#...',
      '...#**#...',
      '.###**###.',
      '..#*WW*#..',
      '...#**#...',
      '....##....',
      '....**....',
      '..........',
    ],
    map: { '#': '#0284C7', '*': '#38BDF8', W: '#E0F2FE' },
  },
  weaken: {
    rows: [
      '.....##...',
      '....#**#..',
      '...#*W#...',
      '..#**#....',
      '.#**#.....',
      '.#X..XX...',
      '..XXXX....',
      '....##....',
      '...#**#...',
      '....##....',
    ],
    map: { '#': '#4F46E5', '*': '#818CF8', W: '#E0E7FF', X: '#EF4444' },
  },
  armor_break: {
    rows: [
      '.########.',
      '#**#..#**#',
      '#**#..#**#',
      '#**#.#***#',
      '#***#..#*#',
      '.#**#.#*#.',
      '.#**..#*#.',
      '..#*#.#*..',
      '...##.#...',
      '....##....',
    ],
    map: { '#': '#B45309', '*': '#FACC15' },
  },
  marked: {
    rows: [
      '....##....',
      '..##**##..',
      '.#*#..#*#.',
      '.#..RR..#.',
      '##*RRRR*##',
      '##*RRRR*##',
      '.#..RR..#.',
      '.#*#..#*#.',
      '..##**##..',
      '....##....',
    ],
    map: { '#': '#7E22CE', '*': '#E879F9', R: '#F43F5E' },
  },
  poison: {
    rows: [
      '....##....',
      '...#**#...',
      '..#****#..',
      '.#**WW**#.',
      '.#*#**#*#.',
      '#**####**#',
      '#***WW***#',
      '.#******#.',
      '..#.##.#..',
      '..........',
    ],
    map: { '#': '#3F6212', '*': '#84CC16', W: '#ECFCCB' },
  },
  burn: {
    rows: [
      '....##....',
      '....**....',
      '...#**#...',
      '..#*YY*#..',
      '.#*YYYY*#.',
      '.#*YWWY*#.',
      '.#*YWWY*#.',
      '.#**YY**#.',
      '..##**##..',
      '..........',
    ],
    map: { '#': '#DC2626', '*': '#F97316', Y: '#FACC15', W: '#FEF9C3' },
  },
  light_lock: {
    rows: [
      '.########.',
      '..#****#..',
      '...#**#...',
      '....##....',
      '...#..#...',
      '...#..#...',
      '..#*..*#..',
      '..#****#..',
      '.########.',
      '..........',
    ],
    map: { '#': '#4338CA', '*': '#818CF8' },
  },
  frozen: {
    rows: [
      '....##....',
      '.#..WW..#.',
      '..#*##*#..',
      '...####...',
      '##W#WW#W##',
      '##W#WW#W##',
      '...####...',
      '..#*##*#..',
      '.#..WW..#.',
      '....##....',
    ],
    map: { '#': '#0EA5E9', '*': '#7DD3FC', W: '#FFFFFF' },
  },
  aegis: {
    rows: [
      '.########.',
      '#***WW***#',
      '#***WW***#',
      '#**WWWW**#',
      '#***WW***#',
      '.#**WW**#.',
      '.#******#.',
      '..#****#..',
      '...#**#...',
      '....##....',
    ],
    map: { '#': '#0369A1', '*': '#38BDF8', W: '#E0F2FE' },
  },
  frenzy: {
    rows: [
      '.#......#.',
      '#**#..#**#',
      '#**####**#',
      '.#*YYYY*#.',
      '.#Y#YY#Y#.',
      '.#YYYYYY#.',
      '.#**##**#.',
      '..#****#..',
      '...####...',
      '..........',
    ],
    map: { '#': '#9F1239', '*': '#F43F5E', Y: '#FDE047' },
  },
  regen: {
    rows: [
      '...####...',
      '...#WW#...',
      '...#WW#...',
      '####WW####',
      '#WWWWWWWW#',
      '#WWWWWWWW#',
      '####WW####',
      '...#WW#...',
      '...#WW#...',
      '...####...',
    ],
    map: { '#': '#047857', W: '#6EE7B7' },
  },
  thorns: {
    rows: [
      '....##....',
      '.#..**..#.',
      '..##**##..',
      '.#*####*#.',
      '##*#..#*##',
      '##*#..#*##',
      '.#*####*#.',
      '..##**##..',
      '.#..**..#.',
      '....##....',
    ],
    map: { '#': '#9F1239', '*': '#FB7185' },
  },
  parry: {
    rows: [
      '.#......#.',
      '#W#....#W#',
      '.#W#..#W#.',
      '..#W##W#..',
      '...#YY#...',
      '...#YY#...',
      '..#W##W#..',
      '.#W#..#W#.',
      '#W#....#W#',
      '.#......#.',
    ],
    map: { '#': '#0284C7', W: '#E0F2FE', Y: '#FDE047' },
  },
  guard: {
    rows: [
      '..######..',
      '.#******#.',
      '.#*WWWW*#.',
      '.#******#.',
      '.#*####*#.',
      '..#****#..',
      '..#****#..',
      '...#**#...',
      '....##....',
      '..........',
    ],
    map: { '#': '#475569', '*': '#CBD5E1', W: '#FFFFFF' },
  },
  stagger: {
    rows: [
      '....##....',
      '.#..YY..#.',
      '..#YYYY#..',
      '.#Y#WW#Y#.',
      '#YYWWWWYY#',
      '#YYWWWWYY#',
      '.#Y#WW#Y#.',
      '..#YYYY#..',
      '.#..YY..#.',
      '....##....',
    ],
    map: { '#': '#B45309', Y: '#FACC15', W: '#FFFFFF' },
  },
  cleanse: {
    rows: [
      '....##....',
      '....**....',
      '...*WW*...',
      '..*WWWW*..',
      '#*WW##WW*#',
      '#*WW##WW*#',
      '..*WWWW*..',
      '...*WW*...',
      '....**....',
      '....##....',
    ],
    map: { '#': '#0D9488', '*': '#5EEAD4', W: '#FFFFFF' },
  },
  resist: {
    rows: [
      '....##....',
      '...#**#...',
      '..#*WW*#..',
      '.#*W##W*#.',
      '#*W####W*#',
      '#*W####W*#',
      '.#*W##W*#.',
      '..#*WW*#..',
      '...#**#...',
      '....##....',
    ],
    map: { '#': '#334155', '*': '#94A3B8', W: '#F8FAFC' },
  },
  dot: {
    rows: [
      '....##....',
      '...#**#...',
      '..#****#..',
      '.#*WWWW*#.',
      '.#******#.',
      '.#******#.',
      '..#****#..',
      '...####...',
      '..........',
      '..........',
    ],
    map: { '#': '#581C87', '*': '#A855F7', W: '#F3E8FF' },
  },
  cd: {
    rows: [
      '..######..',
      '.#******#.',
      '#***WW***#',
      '#***WW***#',
      '#***WW***#',
      '#***WWWW*#',
      '#********#',
      '.#******#.',
      '..######..',
      '..........',
    ],
    map: { '#': '#0369A1', '*': '#38BDF8', W: '#FFFFFF' },
  },
  light_gain: {
    rows: [
      '....YY....',
      '....YY....',
      '...YWWY...',
      '..YWWWWY..',
      'YYWWWWWWYY',
      'YYWWWWWWYY',
      '..YWWWWY..',
      '...YWWY...',
      '....YY....',
      '....YY....',
    ],
    map: { Y: '#FACC15', W: '#FFFFFF' },
  },
  counter: {
    rows: [
      '..##......',
      '.#**#.....',
      '#**#######',
      '#WWWWWW**#',
      '.#**#..#*#',
      '..##...#*#',
      '.......#*#',
      '.......#*#',
      '......####',
      '..........',
    ],
    map: { '#': '#B45309', '*': '#F59E0B', W: '#FEF08A' },
  },
};

const iconCanvasCache = new Map<PopupIconId, HTMLCanvasElement>();

function getPopupIconCanvas(iconId: PopupIconId): HTMLCanvasElement | null {
  const cached = iconCanvasCache.get(iconId);
  if (cached) return cached;
  if (typeof document === 'undefined') return null;
  const spec = POPUP_ICON_SPRITES[iconId];
  if (!spec) return null;
  // 12x12 canvas with 1px dark outline baked around 10x10 sprite for crisp visibility
  const c = document.createElement('canvas');
  c.width = 12;
  c.height = 12;
  const cx = c.getContext('2d');
  if (!cx) return null;
  cx.fillStyle = '#0B0E14';
  for (let y = 0; y < spec.rows.length; y++) {
    const row = spec.rows[y];
    for (let x = 0; x < row.length; x++) {
      if (row[x] !== '.') {
        cx.fillRect(x, y + 1, 3, 1);
        cx.fillRect(x + 1, y, 1, 3);
      }
    }
  }
  for (let y = 0; y < spec.rows.length; y++) {
    const row = spec.rows[y];
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === '.') continue;
      const col = spec.map[ch];
      if (!col) continue;
      cx.fillStyle = col;
      cx.fillRect(x + 1, y + 1, 1, 1);
    }
  }
  iconCanvasCache.set(iconId, c);
  return c;
}

function parsePopupVisual(item: FloatingPopupRequest): { icon?: PopupIconId; text: string } {
  const raw = item.text.trim();
  const up = raw.toUpperCase();

  // Pure numeric or simple +/- compact damage/heal numbers
  if (/^[+-]?[\d.,]+[KMBT]?$/.test(raw)) {
    return {
      icon: item.isCrit || item.kind === 'crit' ? 'crit' : item.isWeak || item.kind === 'weak' ? 'weak' : undefined,
      text: raw,
    };
  }

  // Hero / Familiar Crit & Weak hits -> icon + compact number only
  if (up.startsWith('CRIT ') || up.startsWith('FAM CRIT ')) {
    const num = raw.replace(/^(FAM\s+)?CRIT\s+/i, '').replace(/!$/, '');
    return { icon: 'crit', text: num };
  }
  if (up.startsWith('FAM ')) {
    return { text: raw.replace(/^FAM\s+/i, '').replace(/!$/, '') };
  }
  if (up.startsWith('WEAK ')) {
    return { icon: 'weak', text: raw.replace(/^WEAK\s+/i, '').replace(/!$/, '') };
  }
  if (up.startsWith('RESIST ')) {
    return { icon: 'resist', text: raw.replace(/^RESIST\s+/i, '').replace(/!$/, '') };
  }
  if (up === 'RESISTED!') {
    return { icon: 'resist', text: '' };
  }

  // Parry / Counter / Guard
  if (up.startsWith('PARRY!')) {
    const m = raw.match(/-\s*[\d.,]+[KMBT]?/i);
    return { icon: 'parry', text: m ? m[0].replace(/\s+/g, '') : '' };
  }
  if (up.startsWith('COUNTER')) {
    const m = raw.match(/-\s*[\d.,]+[KMBT]?/i);
    return { icon: 'counter', text: m ? m[0].replace(/\s+/g, '') : '' };
  }
  if (up.startsWith('GUARD')) {
    const m = raw.match(/-[\d.,]+[KMBT]?/i);
    return { icon: 'guard', text: m ? m[0] : '' };
  }

  // Stagger / Break
  if (up.startsWith('BREAK!')) {
    const m = raw.match(/\+\d+%/);
    return { icon: 'stagger', text: m ? m[0] : '' };
  }

  // Status damage & resource micro-popups -> icon + compact number
  if (up.includes('THORNS') || up.includes('FLAME COAT')) {
    const m = raw.match(/-[\d.,]+[KMBT]?/i);
    return { icon: 'thorns', text: m ? m[0] : '' };
  }
  if (up.includes('LEECH')) {
    const m = raw.match(/\+[\d.,]+[KMBT]?/i);
    return { icon: 'regen', text: m ? m[0] : '' };
  }
  if (up.includes('BURN')) {
    const m = raw.match(/-[\d.,]+[KMBT]?/i);
    return { icon: 'burn', text: m ? m[0] : '' };
  }
  if (up.includes('DOT')) {
    const m = raw.match(/-[\d.,]+[KMBT]?/i);
    return { icon: 'dot', text: m ? m[0] : '' };
  }
  if (up.includes('SHIELD')) {
    const m = raw.match(/\+[\d.,]+[KMBT]?/i);
    return { icon: 'aegis', text: m ? m[0] : '' };
  }
  if (up.startsWith('CLEANSE')) {
    const m = raw.match(/([+×]\s*[\d.,]+[KMBT]?)/i);
    return { icon: 'cleanse', text: m ? m[1].replace(/\s+/g, '') : '' };
  }
  if (up.includes('CLEANSE')) {
    const m = raw.match(/\+[\d.,]+[KMBT]?/i);
    return { icon: 'cleanse', text: m ? m[0] : '' };
  }
  if (up.includes('CD')) {
    const m = raw.match(/-[\d.]+s/i);
    return { icon: 'cd', text: m ? m[0] : '' };
  }
  if (up.includes('✦')) {
    const m = raw.match(/[+-]?\d+%/);
    return { icon: 'light_gain', text: m ? m[0] : '' };
  }

  // Pure status/buff/debuff words -> crisp pixel icon ONLY (zero text lag!)
  if (up.includes('ARMOR BREAK') || up.includes('BRINE CRUSH') || up.includes('RUST BREAK') || up.includes('MELTED GUARD') || up.includes('SHATTERED GUARD') || up.includes('WIND SHEAR') || up.includes('SUNDERED')) {
    return { icon: 'armor_break', text: '' };
  }
  if (up.includes('WEAKEN') || up.includes('WITHER') || up.includes('BUFFETED') || up.includes('DAZZLED')) {
    return { icon: 'weaken', text: '' };
  }
  if (up.includes('MARK') || up.includes('RIFT SCAR') || up.includes('AMBUSH') || up.includes('CHAOS TETHER')) {
    return { icon: 'marked', text: '' };
  }
  if (up.includes('POISON') || up.includes('CORROSION')) {
    return { icon: 'poison', text: '' };
  }
  if (up.includes('SLOWED') || up.includes('UNDERTOW') || up.includes('VOID FAULT') || up.includes('STASIS') || up.includes('LIGHT LOCK')) {
    return { icon: 'light_lock', text: '' };
  }
  if (up.includes('FROST') || up.includes('FROZEN')) {
    return { icon: 'frozen', text: '' };
  }
  if (up.includes('BANNER GUARD')) {
    return { icon: 'guard', text: '' };
  }
  if (up.includes('AEGIS') || up.includes('WARD') || up.includes('VEIL') || up.includes('BASTION') || up.includes('CARAPACE') || up.includes('HUSK') || up.includes('BULWARK')) {
    return { icon: 'aegis', text: '' };
  }
  if (up.includes('FRENZY') || up.includes('SURGE') || up.includes('IGNITE') || up.includes('FURY') || up.includes('TAILWIND') || up.includes('WARLORD STANCE')) {
    return { icon: 'frenzy', text: '' };
  }
  if (up.includes('SOLAR CRUCIBLE')) {
    return { icon: 'burn', text: '' };
  }
  if (up.includes('REGEN') || up.includes('MEND') || up.includes('GRACE') || up.includes('CHOIR HYMN')) {
    return { icon: 'regen', text: '' };
  }

  // Fallback: strip trailing exclamation for slightly cleaner render
  if (item.isCrit || item.kind === 'crit') {
    return { icon: 'crit', text: raw.replace(/!$/, '') };
  }
  if (item.isWeak || item.kind === 'weak') {
    return { icon: 'weak', text: raw.replace(/!$/, '') };
  }
  return { text: raw };
}

export const BattleFloatingTextCanvas = forwardRef<
  BattleFloatingTextCanvasHandle,
  BattleFloatingTextCanvasProps
>(({ stageRef, heroRef, enemyRefs, battleSpeed, density }, ref) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const particlesRef = useRef<ActivePopupParticle[]>([]);
  const sparksRef = useRef<ActiveCritSpark[]>([]);
  const flaresRef = useRef<ActiveCritFlare[]>([]);
  const rafIdRef = useRef<number>(0);
  const runningRef = useRef<boolean>(false);
  const speedRef = useRef<BattleSpeed>(battleSpeed);
  speedRef.current = battleSpeed;
  const densityRef = useRef<BattleTextDensity>(density);
  densityRef.current = density;

  // Cached stage geometry, refreshed cleanly only when a batch pushes (never per-frame)
  const sizeRef = useRef<{ w: number; h: number; dpr: number }>({ w: 0, h: 0, dpr: 1 });

  const stopLoop = () => {
    if (rafIdRef.current) {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = 0;
    }
    runningRef.current = false;
  };

  const startLoop = () => {
    if (runningRef.current || document.hidden) return;
    runningRef.current = true;

    const tick = (now: number) => {
      const canvas = canvasRef.current;
      const list = particlesRef.current;
      const sparks = sparksRef.current;
      const flares = flaresRef.current;
      if (
        !canvas ||
        (list.length === 0 && sparks.length === 0 && flares.length === 0) ||
        document.hidden
      ) {
        if (canvas) {
          const ctx = canvas.getContext('2d');
          ctx?.clearRect(0, 0, canvas.width, canvas.height);
        }
        runningRef.current = false;
        rafIdRef.current = 0;
        return;
      }

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        runningRef.current = false;
        rafIdRef.current = 0;
        return;
      }

      const { w, h, dpr } = sizeRef.current;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // 1. Render Critical Hit Starburst Flares (behind sparks & text)
      const aliveFlares: ActiveCritFlare[] = [];
      for (let i = 0; i < flares.length; i++) {
        const f = flares[i];
        const elapsed = now - f.bornAt;
        if (elapsed >= f.durationMs) continue;
        aliveFlares.push(f);

        const t = Math.max(0, Math.min(1, elapsed / f.durationMs));
        const easeOut = 1 - (1 - t) * (1 - t);
        const radius = f.maxRadius * (0.28 + 0.72 * easeOut);
        const alpha = t < 0.2 ? 0.95 : Math.max(0, (1 - t) / 0.8);

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(Math.round(f.x), Math.round(f.y));
        ctx.rotate(f.rotation + t * 0.45);

        // Crisp 4-point starburst diamond + thin shock ring
        const rOuter = radius;
        const rInner = Math.max(2, radius * 0.22);
        ctx.beginPath();
        for (let p = 0; p < 8; p++) {
          const ang = (p * Math.PI) / 4;
          const rad = p % 2 === 0 ? rOuter : rInner;
          const sx = Math.cos(ang) * rad;
          const sy = Math.sin(ang) * rad;
          if (p === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.closePath();
        ctx.fillStyle = f.ringColor;
        ctx.fill();

        // Bright white hot inner diamond
        ctx.beginPath();
        const rCore = rOuter * 0.52;
        const rCoreIn = rInner * 0.58;
        for (let p = 0; p < 8; p++) {
          const ang = (p * Math.PI) / 4;
          const rad = p % 2 === 0 ? rCore : rCoreIn;
          const sx = Math.cos(ang) * rad;
          const sy = Math.sin(ang) * rad;
          if (p === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.closePath();
        ctx.fillStyle = f.coreColor;
        ctx.fill();

        // Crisp expanding spark shockwave ring
        ctx.strokeStyle = f.ringColor;
        ctx.lineWidth = Math.max(1, 2.2 * (1 - t));
        ctx.beginPath();
        ctx.arc(0, 0, radius * 0.88, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }
      flaresRef.current = aliveFlares;

      // 2. Render Critical Hit Spark Particles (radial streaks + pixel embers)
      const aliveSparks: ActiveCritSpark[] = [];
      for (let i = 0; i < sparks.length; i++) {
        const sp = sparks[i];
        const elapsed = now - sp.bornAt;
        if (elapsed >= sp.durationMs) continue;
        aliveSparks.push(sp);

        const dt = Math.min(0.05, Math.max(0.001, (now - sp.lastStepAt) / 1000));
        sp.lastStepAt = now;
        sp.prevX = sp.x;
        sp.prevY = sp.y;
        const drag = Math.pow(0.08, dt);
        sp.vx *= drag;
        sp.vy = sp.vy * drag + 165 * dt;
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;

        const t = Math.max(0, Math.min(1, elapsed / sp.durationMs));
        const alpha = t < 0.15 ? 1 : Math.max(0, (1 - t) / 0.85);
        const curSize = Math.max(1.5, sp.size * (1 - t * 0.55));

        ctx.save();
        ctx.globalAlpha = alpha;
        // Directional velocity spark streak
        ctx.strokeStyle = sp.color;
        ctx.lineWidth = curSize;
        ctx.lineCap = 'square';
        ctx.beginPath();
        ctx.moveTo(sp.prevX - sp.vx * 0.016, sp.prevY - sp.vy * 0.016);
        ctx.lineTo(sp.x, sp.y);
        ctx.stroke();

        // Crisp white-hot pixel head
        ctx.fillStyle = t < 0.38 ? '#FFFFFF' : sp.color;
        const head = Math.max(2, curSize);
        ctx.fillRect(Math.round(sp.x - head * 0.5), Math.round(sp.y - head * 0.5), head, head);
        ctx.restore();
      }
      sparksRef.current = aliveSparks;

      // 3. Render Floating Damage Numbers & Crisp Pixelated Status Icons (on top)
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#0B0E14';
      ctx.imageSmoothingEnabled = false;

      const alive: ActivePopupParticle[] = [];
      for (let i = 0; i < list.length; i++) {
        const p = list[i];
        const elapsed = now - p.bornAt;
        if (elapsed >= p.durationMs) continue;
        alive.push(p);

        const t = Math.max(0, Math.min(1, elapsed / p.durationMs));
        const easeOut = 1 - (1 - t) * (1 - t);
        const alpha = t < 0.14 ? t / 0.14 : t > 0.72 ? Math.max(0, (1 - t) / 0.28) : 1;
        const popScale =
          t < 0.18
            ? 0.86 + (t / 0.18) * (p.isHeavy ? 0.28 : 0.18)
            : 1 + Math.max(0, 0.14 * (1 - (t - 0.18) / 0.35));

        const iconCanvas = p.icon ? getPopupIconCanvas(p.icon) : null;
        const hasText = p.text.length > 0;
        const iconSize = p.iconSize;
        const strokeWidth = p.isHeavy ? 3.5 : 2.5;
        let textW = 0;

        if (hasText) {
          ctx.font = `800 ${p.fontSize}px ${POPUP_FONT_FAMILY}`;
          textW = ctx.measureText(p.text).width;
        }

        // Clamp rendered position using actual scaled dimensions so text never leaves the stage
        const renderedHalfW = ((iconCanvas ? iconSize + (hasText ? POPUP_GAP : 0) : 0) + textW + strokeWidth) * 0.5 * popScale;
        const renderedHalfH = Math.max(iconCanvas ? iconSize : 0, hasText ? p.fontSize * 1.15 : 0, strokeWidth) * 0.5 * popScale;
        const minRenderX = POPUP_PAD_X + renderedHalfW;
        const maxRenderX = Math.max(minRenderX, w - POPUP_PAD_X - renderedHalfW);
        const minRenderY = POPUP_PAD_Y + renderedHalfH;
        const maxRenderY = Math.max(minRenderY, h - POPUP_PAD_Y - renderedHalfH);
        const px = Math.round(Math.max(minRenderX, Math.min(maxRenderX, p.x + p.vx * easeOut)));
        const py = Math.round(Math.max(minRenderY, Math.min(maxRenderY, p.y - p.riseDist * easeOut)));

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(px, py);
        if (popScale !== 1) ctx.scale(popScale, popScale);

        if (iconCanvas && !hasText) {
          // Pure icon popup — zero strokeText/fillText overhead!
          ctx.drawImage(iconCanvas, Math.round(-iconSize / 2), Math.round(-iconSize / 2), iconSize, iconSize);
        } else if (iconCanvas && hasText) {
          const totalW = iconSize + POPUP_GAP + textW;
          const startX = Math.round(-totalW / 2);
          ctx.drawImage(iconCanvas, startX, Math.round(-iconSize / 2), iconSize, iconSize);
          ctx.lineWidth = strokeWidth;
          ctx.strokeText(p.text, startX + iconSize + POPUP_GAP, 1);
          ctx.fillStyle = p.color;
          ctx.fillText(p.text, startX + iconSize + POPUP_GAP, 1);
        } else {
          ctx.textAlign = 'center';
          ctx.lineWidth = strokeWidth;
          ctx.strokeText(p.text, 0, 0);
          ctx.fillStyle = p.color;
          ctx.fillText(p.text, 0, 0);
          ctx.textAlign = 'left';
        }
        ctx.restore();
      }

      particlesRef.current = alive;
      if (
        (alive.length > 0 || aliveSparks.length > 0 || aliveFlares.length > 0) &&
        !document.hidden
      ) {
        rafIdRef.current = requestAnimationFrame(tick);
      } else {
        if (alive.length === 0 && aliveSparks.length === 0 && aliveFlares.length === 0) {
          ctx.clearRect(0, 0, w, h);
        }
        runningRef.current = false;
        rafIdRef.current = 0;
      }
    };

    rafIdRef.current = requestAnimationFrame(tick);
  };

  useImperativeHandle(
    ref,
    () => ({
      clear: () => {
        particlesRef.current = [];
        sparksRef.current = [];
        flaresRef.current = [];
        stopLoop();
        const canvas = canvasRef.current;
        if (canvas) {
          const ctx = canvas.getContext('2d');
          ctx?.clearRect(0, 0, canvas.width, canvas.height);
        }
      },
      pushPopups: (rawItems: FloatingPopupRequest[]) => {
        if (rawItems.length === 0 || document.hidden) return;
        const stageEl = stageRef.current;
        const canvas = canvasRef.current;
        if (!stageEl || !canvas) return;

        const curSpeed = speedRef.current;
        const curDensity = densityRef.current;

        // Filter noisy secondary micro-popups under 2x/3x speed or Minimal mode
        let items = rawItems;
        if (curDensity === 'min') {
          items = items.filter((it) => !isLowPriorityMicroPopup(it));
          if (items.length === 0) return;
        } else if (curDensity === 'auto' && curSpeed >= 2) {
          const existingCount = particlesRef.current.length;
          items = items.filter((it) => {
            if (!isLowPriorityMicroPopup(it)) return true;
            // Allow status effects occasionally at 2x if screen is uncluttered; drop at 3x when busy
            if (curSpeed >= 3) return false;
            return existingCount < 6;
          });
          if (items.length === 0) return;
        }

        // Coalesce burst multi-hits per target when Auto & 3x so numbers stay super readable
        if (curDensity === 'auto' && curSpeed >= 3 && items.length > 4) {
          const kept: FloatingPopupRequest[] = [];
          const perTargetCount = new Map<string, number>();
          for (const it of items) {
            const key = it.targetUid ?? it.side;
            const seen = perTargetCount.get(key) ?? 0;
            if (seen < 2 || it.isCrit || it.kind === 'stagger' || it.kind === 'combo') {
              kept.push(it);
              perTargetCount.set(key, seen + 1);
            }
          }
          items = kept;
        }

        // Measure stage + anchors once for this batch
        const stageRect = stageEl.getBoundingClientRect();
        if (stageRect.width <= 0 || stageRect.height <= 0) return;

        const maxDpr = curSpeed >= 3 ? 1.25 : 1.75;
        const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
        const targetW = Math.round(stageRect.width * dpr);
        const targetH = Math.round(stageRect.height * dpr);
        if (canvas.width !== targetW || canvas.height !== targetH) {
          canvas.width = targetW;
          canvas.height = targetH;
        }
        sizeRef.current = { w: stageRect.width, h: stageRect.height, dpr };

        const heroRect = heroRef.current?.getBoundingClientRect();
        const heroX = heroRect
          ? heroRect.left - stageRect.left + heroRect.width * 0.5
          : stageRect.width * 0.2;
        const heroY = heroRect
          ? heroRect.top - stageRect.top + 8
          : stageRect.height * 0.52;
        const heroImpactY = heroRect
          ? heroRect.top - stageRect.top + heroRect.height * 0.42
          : stageRect.height * 0.64;

        const enemyAnchors = new Map<
          string,
          { x: number; y: number; impactY: number }
        >();
        const now = performance.now();
        const baseDurationMs =
          curSpeed >= 3 ? 370 : curSpeed === 2 ? 520 : 760;
        const sparkDurationMs =
          curSpeed >= 3 ? 250 : curSpeed === 2 ? 320 : 410;
        const flareDurationMs =
          curSpeed >= 3 ? 170 : curSpeed === 2 ? 220 : 280;
        const critBurstSpawnedForTarget = new Set<string>();

        const measureCtx = canvas.getContext('2d');
        const isNarrowStage = stageRect.width < 420;
        const maxPopupWidth = Math.max(88, Math.min(200, stageRect.width * 0.44));

        for (let i = 0; i < items.length; i++) {
          const item = items[i];
          let baseX = heroX;
          let baseY = heroY;
          let impactY = heroImpactY;

          if (item.side === 'enemy') {
            let anchor = item.targetUid ? enemyAnchors.get(item.targetUid) : undefined;
            if (!anchor && item.targetUid) {
              const el = enemyRefs.current.get(item.targetUid);
              if (el) {
                const er = el.getBoundingClientRect();
                anchor = {
                  x: er.left - stageRect.left + er.width * 0.5,
                  y: er.top - stageRect.top + 10,
                  impactY: er.top - stageRect.top + er.height * 0.42,
                };
                enemyAnchors.set(item.targetUid, anchor);
              }
            }
            if (anchor) {
              baseX = anchor.x;
              baseY = anchor.y;
              impactY = anchor.impactY;
            } else {
              baseX = stageRect.width * 0.74;
              baseY = stageRect.height * 0.48;
              impactY = stageRect.height * 0.62;
            }
          }

          const isHeavy = Boolean(
            item.isCrit || item.kind === 'stagger' || item.kind === 'crit'
          );
          const visual = parsePopupVisual(item);
          const hasText = visual.text.length > 0;
          const strokeWidth = isHeavy ? 3.5 : 2.5;
          let fontSize =
            item.kind === 'stagger'
              ? isNarrowStage ? 14 : 15
              : item.isCrit
              ? isNarrowStage ? 13 : 14
              : item.kind === 'combo' || item.isWeak
              ? isNarrowStage ? 12 : 13
              : isNarrowStage ? 11 : 12;
          const iconSize = visual.icon
            ? isHeavy
              ? isNarrowStage ? 15 : 17
              : hasText
              ? isNarrowStage ? 13 : 14
              : isNarrowStage ? 18 : 20
            : 0;
          const iconBlockW = visual.icon ? iconSize + (hasText ? POPUP_GAP : 0) : 0;

          // Shrink font cleanly if a fallback text popup would otherwise overflow the stage
          let totalW = iconBlockW + strokeWidth;
          if (hasText && measureCtx) {
            measureCtx.font = `800 ${fontSize}px ${POPUP_FONT_FAMILY}`;
            let textW = measureCtx.measureText(visual.text).width;
            totalW = iconBlockW + textW + strokeWidth;
            if (totalW > maxPopupWidth && fontSize > 9) {
              const ratio = Math.max(0.55, (maxPopupWidth - iconBlockW - strokeWidth) / Math.max(1, textW));
              fontSize = Math.max(9, Math.floor(fontSize * ratio));
              measureCtx.font = `800 ${fontSize}px ${POPUP_FONT_FAMILY}`;
              textW = measureCtx.measureText(visual.text).width;
              totalW = iconBlockW + textW + strokeWidth;
            }
          } else if (hasText) {
            totalW = iconBlockW + visual.text.length * fontSize * 0.72 + strokeWidth;
          }

          const maxScale = isHeavy ? 1.14 : 1.04;
          const halfW = totalW * 0.5;
          const halfH = Math.max(iconSize, hasText ? fontSize * 1.15 : 0, strokeWidth) * 0.5;
          const safeHalfW = halfW * maxScale;
          const safeHalfH = halfH * maxScale;

          const desiredRise = curSpeed >= 3 ? 24 : 30;
          const minX = POPUP_PAD_X + safeHalfW;
          const maxX = Math.max(minX, stageRect.width - POPUP_PAD_X - safeHalfW);
          const topBound = POPUP_PAD_Y + safeHalfH;
          const bottomBound = Math.max(topBound, stageRect.height - POPUP_PAD_Y - safeHalfH);
          const maxRiseAvailable = Math.max(10, bottomBound - topBound - 6);
          const riseDist = Math.min(desiredRise, maxRiseAvailable);

          // Stack stagger offset subtly if particles already spawned nearby recently
          const jitterX = item.xOffset ?? Math.round((Math.random() - 0.5) * 20);
          const jitterY = item.yOffset ?? Math.round((Math.random() - 0.5) * 10);

          const clampedX = Math.max(minX, Math.min(maxX, baseX + jitterX));
          const clampedY = Math.max(topBound + riseDist, Math.min(bottomBound, baseY + jitterY));
          let vx = Math.round((Math.random() - 0.5) * 12);
          if (clampedX + vx < minX) vx = Math.ceil(minX - clampedX);
          if (clampedX + vx > maxX) vx = Math.floor(maxX - clampedX);

          particlesRef.current.push({
            text: visual.text,
            icon: visual.icon,
            x: clampedX,
            y: clampedY,
            vx,
            riseDist,
            color: resolveColor(item),
            fontSize,
            iconSize,
            halfW,
            halfH,
            maxScale,
            bornAt: now,
            durationMs: isHeavy ? Math.round(baseDurationMs * 1.15) : baseDurationMs,
            isHeavy,
          });

          // Animated Critical Hit Spark Particle Effect directly over struck target
          if (item.isCrit || item.kind === 'crit') {
            const targetKey = `${item.side}:${item.targetUid ?? 'default'}`;
            const alreadyBurst = critBurstSpawnedForTarget.has(targetKey);
            critBurstSpawnedForTarget.add(targetKey);

            const sx = Math.max(24, Math.min(stageRect.width - 24, baseX + (Math.random() - 0.5) * 10));
            const sy = Math.max(24, Math.min(stageRect.height - 20, impactY + (Math.random() - 0.5) * 8));
            const isHeroTarget = item.side === 'hero';
            const palette = isHeroTarget
              ? ['#FFFFFF', '#FDE047', '#FB7185', '#F97316']
              : ['#FFFFFF', '#FEF08A', '#FACC15', '#FB923C'];

            if (!alreadyBurst) {
              flaresRef.current.push({
                x: sx,
                y: sy,
                maxRadius: curSpeed >= 3 ? 20 : 25,
                rotation: Math.random() * Math.PI * 0.5,
                coreColor: '#FFFFFF',
                ringColor: isHeroTarget ? '#FB7185' : '#FACC15',
                bornAt: now,
                durationMs: flareDurationMs,
              });
            }

            const sparkCount = alreadyBurst ? 3 : curSpeed >= 3 ? 8 : 12;
            const speedMult = curSpeed >= 3 ? 1.32 : curSpeed === 2 ? 1.15 : 1;
            for (let s = 0; s < sparkCount; s++) {
              const angle =
                (s / sparkCount) * Math.PI * 2 + (Math.random() - 0.5) * 0.48;
              const speed = (95 + Math.random() * 145) * speedMult;
              sparksRef.current.push({
                x: sx,
                y: sy,
                prevX: sx,
                prevY: sy,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed - 22,
                size: 2 + Math.random() * 2.2,
                color: palette[s % palette.length],
                bornAt: now,
                durationMs: Math.round(sparkDurationMs * (0.78 + Math.random() * 0.42)),
                lastStepAt: now,
              });
            }
          }
        }

        const cap = curDensity === 'min' ? 10 : curSpeed >= 3 ? 12 : curSpeed === 2 ? 16 : 22;
        if (particlesRef.current.length > cap) {
          particlesRef.current = particlesRef.current.slice(-cap);
        }
        const sparkCap = curSpeed >= 3 ? 44 : 72;
        if (sparksRef.current.length > sparkCap) {
          sparksRef.current = sparksRef.current.slice(-sparkCap);
        }
        const flareCap = curSpeed >= 3 ? 5 : 8;
        if (flaresRef.current.length > flareCap) {
          flaresRef.current = flaresRef.current.slice(-flareCap);
        }

        startLoop();
      },
    }),
    [enemyRefs, heroRef, stageRef]
  );

  useEffect(() => {
    const onVis = () => {
      if (document.hidden) {
        stopLoop();
      } else if (
        particlesRef.current.length > 0 ||
        sparksRef.current.length > 0 ||
        flaresRef.current.length > 0
      ) {
        startLoop();
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      stopLoop();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none z-30"
    />
  );
});

BattleFloatingTextCanvas.displayName = 'BattleFloatingTextCanvas';
