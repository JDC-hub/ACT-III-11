import React, { useEffect, useRef } from 'react';
import { HeroClassId, HeroGender } from '../types/game';
import { StoryBeatDef, StoryCutsceneFx, StoryVignetteId } from '../data/storyData';
import { LanternTone } from './GameArt';

interface CutsceneCanvasProps {
  beat: StoryBeatDef;
  heroClass: HeroClassId;
  heroGender?: HeroGender;
  shotIndex: number;
  paused: boolean;
  activeFx?: StoryCutsceneFx;
}

// Low-resolution crisp pixel-art canvas scaled cleanly via CSS pixelated rendering
const PW = 320;
const PH = 180;

function pxRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string
) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function drawPixelHero(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  heroClass: HeroClassId,
  heroGender: HeroGender = 'boy'
) {
  const bob = Math.floor(t * 2) % 2 === 0 ? 0 : -1;
  const trim = heroClass === 'mage' ? '#60A5FA' : '#B9D86A';
  // Shadow
  pxRect(ctx, x - 5, y + 1, 10, 2, 'rgba(0,0,0,0.45)');
  if (heroGender === 'girl') {
    // Flowing Girl Hair Behind Cloak
    pxRect(ctx, x - 5, y - 20 + bob, 10, 12, '#334155');
  }
  // Gear-agnostic Valenport Vanguard Cloak
  pxRect(ctx, x - 5, y - 14 + bob, 10, 14, '#1F2937');
  pxRect(ctx, x - 4, y - 14 + bob, 8, 2, trim);
  // Hood & Face
  pxRect(ctx, x - 4, y - 22 + bob, 8, 8, '#111827');
  pxRect(ctx, x - 2, y - 20 + bob, 5, 5, '#E2B49A');
  pxRect(ctx, x + 1, y - 19 + bob, 1, 1, '#F8FAFC');
}

function drawPixelVesper(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  t: number,
  tone: LanternTone
) {
  const bob = Math.floor(t * 2 + 1) % 2 === 0 ? 0 : -1;
  const flame =
    tone === 'violet' ? '#C084FC' : tone === 'cyan' ? '#38BDF8' : '#FBBF24';
  pxRect(ctx, x - 5, y + 1, 10, 2, 'rgba(0,0,0,0.45)');
  pxRect(ctx, x - 4, y - 13 + bob, 8, 13, '#1E1B4B');
  pxRect(ctx, x - 3, y - 20 + bob, 6, 7, '#E7C1AE');
  pxRect(ctx, x - 4, y - 22 + bob, 8, 3, '#312E81');
  // Storm Lantern held out
  pxRect(ctx, x + 4, y - 13 + bob, 4, 6, '#0F172A');
  pxRect(ctx, x + 5, y - 12 + bob, 2, 4, flame);
  // Pixel glow halo
  ctx.fillStyle =
    tone === 'violet'
      ? 'rgba(192,132,252,0.18)'
      : tone === 'cyan'
      ? 'rgba(56,189,248,0.18)'
      : 'rgba(251,191,36,0.18)';
  ctx.fillRect(Math.round(x), Math.round(y - 17 + bob), 12, 12);
}

function drawPixelAlly(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  coat: string,
  trim: string,
  hair: string
) {
  pxRect(ctx, x - 5, y + 1, 10, 2, 'rgba(0,0,0,0.45)');
  pxRect(ctx, x - 4, y - 13, 8, 13, coat);
  pxRect(ctx, x - 3, y - 13, 6, 2, trim);
  pxRect(ctx, x - 3, y - 20, 6, 7, '#D6A68D');
  pxRect(ctx, x - 4, y - 22, 8, 3, hair);
}

function drawPixelEnemy(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  armor: string,
  accent: string,
  tall = false
) {
  const h = tall ? 22 : 16;
  pxRect(ctx, x - 7, y + 1, 14, 2, 'rgba(0,0,0,0.5)');
  pxRect(ctx, x - 6, y - h, 12, h, armor);
  pxRect(ctx, x - 5, y - h - 7, 10, 7, '#1F2937');
  pxRect(ctx, x - 6, y - h - 10, 2, 4, accent);
  pxRect(ctx, x + 4, y - h - 10, 2, 4, accent);
  pxRect(ctx, x - 3, y - h - 4, 2, 1, accent);
  pxRect(ctx, x + 1, y - h - 4, 2, 1, accent);
}

export const CutsceneCanvas: React.FC<CutsceneCanvasProps> = ({
  beat,
  heroClass,
  heroGender = 'boy',
  shotIndex,
  paused,
  activeFx,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fxStartRef = useRef<number>(0);

  useEffect(() => {
    if (activeFx) {
      fxStartRef.current = performance.now();
    }
  }, [activeFx, shotIndex, beat.id]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let elapsed = 0;
    let lastTs = performance.now();

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTs) / 1000);
      lastTs = now;
      if (!paused) elapsed += dt;

      ctx.imageSmoothingEnabled = false;
      const t = elapsed;
      const v: StoryVignetteId = beat.vignette;

      // Pixel camera shake if shake fx triggered recently
      const fxAge = (now - fxStartRef.current) / 1000;
      let shakeX = 0;
      let shakeY = 0;
      if (activeFx === 'shake' && fxAge < 0.45) {
        const mag = Math.ceil((1 - fxAge / 0.45) * 4);
        shakeX = Math.floor(Math.sin(now * 0.09) * mag);
        shakeY = Math.floor(Math.cos(now * 0.11) * mag);
      }

      ctx.save();
      ctx.translate(shakeX, shakeY);

      // Sky & Atmosphere by Vignette
      const isDawn = v === 'storm_wall';
      const isCave = v === 'smugglers_cove' || v === 'reef_vaults' || v === 'cathedral';
      const isCrimson = v === 'cinder_harbor' || v === 'redhand_keep';

      pxRect(
        ctx,
        0,
        0,
        PW,
        PH,
        isDawn
          ? '#1E293B'
          : isCrimson
          ? '#1B0B0E'
          : isCave
          ? '#0B101D'
          : '#09101E'
      );

      // Pixel Sky Gradient Bands
      if (isDawn) {
        pxRect(ctx, 0, 0, PW, 45, '#1E3A5F');
        pxRect(ctx, 0, 45, PW, 35, '#334155');
        pxRect(ctx, 0, 80, PW, 25, '#9A5B25');
        pxRect(ctx, 0, 105, PW, 20, '#D97706');
      } else if (isCrimson) {
        pxRect(ctx, 0, 0, PW, 60, '#18090D');
        pxRect(ctx, 0, 60, PW, 45, '#2E1114');
      } else {
        pxRect(ctx, 0, 0, PW, 55, '#070C17');
        pxRect(ctx, 0, 55, PW, 50, '#0F182B');
      }

      // Dynamic Lantern Tone (supports 8-frame violet flicker in Reef Vaults)
      let effectiveTone = beat.lanternTone;
      if (
        v === 'reef_vaults' &&
        activeFx === 'lantern_flicker' &&
        fxAge < 0.75 &&
        Math.floor(fxAge * 16) % 2 === 0
      ) {
        effectiveTone = 'violet';
      }

      // ==================== SCENE BACKDROPS ====================
      if (v === 'astralis_genesis') {
        // Storybook High-Fantasy Animated Genesis Sequence (5 distinct shots via shotIndex)
        if (shotIndex === 0) {
          // Shot 0: Unknown Maker weaving Astralis (Light above, Dark in Upside Down)
          pxRect(ctx, 0, 0, PW, PH, '#040714');
          pxRect(ctx, 0, 26, PW, PH - 52, '#070E24');
          // Twinkling cosmos stars
          for (let s = 0; s < 36; s++) {
            const sx = (s * 43 + 11) % PW;
            const sy = (s * 29 + 7) % PH;
            const twinkle = Math.sin(t * 3 + s) > 0.25;
            pxRect(ctx, sx, sy, twinkle ? 2 : 1, twinkle ? 2 : 1, s % 3 === 0 ? '#FEF08A' : '#CBD5E1');
          }
          // Unseen cosmic maker beams descending from above
          const shimmer = Math.round(Math.sin(t * 2.4) * 2);
          pxRect(ctx, 146, 0, 28, 34, 'rgba(253,224,71,0.14)');
          pxRect(ctx, 154, 0, 12, 42, 'rgba(254,240,138,0.28)');
          pxRect(ctx, 159, 0, 2, 46 + shimmer, '#FEF9C3');
          // Outer celestial halo rings
          const cx = 160;
          const cy = 96;
          const r = 46;
          for (let dy = -r; dy <= r; dy++) {
            const halfW = Math.floor(Math.sqrt(r * r - dy * dy));
            if (dy < 0) {
              // Top Hemisphere: Radiant Light Realm
              const isBand = (dy + Math.floor(t * 6)) % 9 === 0;
              pxRect(ctx, cx - halfW, cy + dy, halfW * 2, 1, dy < -28 ? '#7DD3FC' : isBand ? '#34D399' : '#0EA5E9');
            } else if (dy <= 2) {
              // Golden Equator Seam
              pxRect(ctx, cx - halfW - 3, cy + dy, halfW * 2 + 6, 1, '#FBBF24');
            } else {
              // Bottom Hemisphere: Mirrored Upside-Down Dark Realm
              const isCrystal = (dy - Math.floor(t * 5)) % 10 === 0;
              pxRect(ctx, cx - halfW, cy + dy, halfW * 2, 1, dy > 30 ? '#1E1B4B' : isCrystal ? '#7E22CE' : '#31104F');
            }
          }
          // Topside Light Citadel & Clouds + Underside Inverted Spires
          pxRect(ctx, 142, 72, 36, 12, '#34D399');
          pxRect(ctx, 154, 60, 12, 14, '#FEF08A');
          pxRect(ctx, 158, 55, 4, 5, '#FFFFFF');
          pxRect(ctx, 126 + shimmer, 64, 14, 4, '#E0F2FE');
          pxRect(ctx, 182 - shimmer, 68, 12, 4, '#E0F2FE');
          // Inverted Upside-Down Spires
          pxRect(ctx, 144, 108, 32, 10, '#4C1D95');
          pxRect(ctx, 155, 118, 10, 14, '#A855F7');
          pxRect(ctx, 158, 132, 4, 6, '#E879F9');
        } else if (shotIndex === 1) {
          // Shot 1: Light divides (Water, Earth, Air, Fire) & Dark divides (Blight, Decay, Void, Ash)
          pxRect(ctx, 0, 0, PW, 90, '#0C1E3E');
          pxRect(ctx, 0, 38, PW, 52, '#164E63');
          pxRect(ctx, 0, 90, PW, 90, '#120824');
          pxRect(ctx, 0, 90, PW, 42, '#240B3B');
          // Horizon Golden Seam
          pxRect(ctx, 0, 89, PW, 2, '#FBBF24');
          // Sunlit continent silhouette above & mirrored obsidian spires below
          pxRect(ctx, 84, 72, 152, 17, '#10B981');
          pxRect(ctx, 128, 60, 64, 12, '#059669');
          pxRect(ctx, 152, 48, 16, 12, '#FDE047');
          pxRect(ctx, 84, 91, 152, 17, '#3B0764');
          pxRect(ctx, 128, 108, 64, 12, '#581C87');
          pxRect(ctx, 152, 120, 16, 12, '#C084FC');

          const lightColors = ['#38BDF8', '#34D399', '#E0F2FE', '#FB7185'];
          const lightCores = ['#E0F2FE', '#FEF08A', '#FFFFFF', '#FDE047'];
          const darkColors = ['#22C55E', '#D97706', '#A855F7', '#F97316'];
          const darkCores = ['#BBF7D0', '#FDE68A', '#F3E8FF', '#FED7AA'];
          for (let i = 0; i < 4; i++) {
            const xBase = 52 + i * 72;
            const bobY = Math.round(Math.sin(t * 2.5 + i * 1.3) * 5);
            // Light orb above
            const ly = 36 + bobY;
            pxRect(ctx, xBase - 8, ly - 8, 16, 16, lightColors[i]);
            pxRect(ctx, xBase - 4, ly - 4, 8, 8, lightCores[i]);
            // Elemental sparkle trail to seam
            pxRect(ctx, xBase, ly + 10, 2, 34 - bobY, 'rgba(255,255,255,0.22)');
            // Dark orb below (Upside Down)
            const dy = 140 - bobY;
            pxRect(ctx, xBase - 8, dy - 8, 16, 16, darkColors[i]);
            pxRect(ctx, xBase - 4, dy - 4, 8, 8, darkCores[i]);
            pxRect(ctx, xBase, 92, 2, dy - 102, 'rgba(216,180,254,0.2)');
          }
        } else if (shotIndex === 2) {
          // Shot 2: Thriving Light Kingdoms & Forgotten Chaos Myths in the Upper Stars
          pxRect(ctx, 0, 0, PW, 50, '#09152E');
          pxRect(ctx, 0, 50, PW, 54, '#1D4ED8');
          pxRect(ctx, 0, 84, PW, 26, '#F59E0B');
          pxRect(ctx, 0, 110, PW, 70, '#0284C7');
          // Shimmering waves
          for (let w = 0; w < 10; w++) {
            const wx = ((w * 38 + Math.floor(t * 14)) % (PW + 24)) - 12;
            pxRect(ctx, wx, 124 + (w % 3) * 14, 18, 2, '#BAE6FD');
          }
          // Sunlit Marble Harbor Kingdom
          pxRect(ctx, 16, 62, 74, 48, '#E2E8F0');
          pxRect(ctx, 28, 36, 22, 26, '#F8FAFC');
          pxRect(ctx, 32, 24, 14, 12, '#FBBF24');
          pxRect(ctx, 108, 78, 88, 32, '#CBD5E1');
          pxRect(ctx, 140, 56, 24, 22, '#F8FAFC');
          pxRect(ctx, 146, 44, 12, 12, '#38BDF8');
          // Merchant ship gliding peacefully
          const shipX = 214 + Math.round(Math.sin(t * 1.1) * 8);
          pxRect(ctx, shipX, 112, 34, 9, '#78350F');
          pxRect(ctx, shipX + 14, 92, 2, 20, '#451A03');
          pxRect(ctx, shipX + 16, 94, 12, 14, '#FEF9C3');
          // Faint distant Chaos Crown Constellations (Myths no one believed)
          const mythAlpha = 0.25 + 0.25 * Math.sin(t * 1.7);
          ctx.fillStyle = `rgba(192,132,252,${mythAlpha.toFixed(2)})`;
          for (let c = 0; c < 3; c++) {
            const mx = 74 + c * 82;
            ctx.fillRect(mx - 6, 16, 12, 2);
            ctx.fillRect(mx - 4, 12, 2, 4);
            ctx.fillRect(mx, 10, 2, 6);
            ctx.fillRect(mx + 4, 12, 2, 4);
          }
        } else if (shotIndex === 3) {
          // Shot 3: The Umbral Maelstrom Tears Open the Sea; Great Demon King & Generals Surge Forth
          pxRect(ctx, 0, 0, PW, 74, '#070B19');
          pxRect(ctx, 0, 74, PW, 36, '#1B1136');
          pxRect(ctx, 0, 110, PW, 70, '#071630');
          // Spiraling Umbral Maelstrom Vortex in the central sea
          const mx = 194;
          const my = 122;
          const pulse = Math.round(Math.sin(t * 5) * 4);
          pxRect(ctx, mx - 68 - pulse, my - 10, 136 + pulse * 2, 24, '#3B0764');
          pxRect(ctx, mx - 50 + pulse, my - 6, 100 - pulse * 2, 16, '#7E22CE');
          pxRect(ctx, mx - 32, my - 3, 64, 10, '#C084FC');
          pxRect(ctx, mx - 14, my - 1, 28, 5, '#F5D0FE');
          // Vertical beam from Maelstrom into stormy clouds
          pxRect(ctx, mx - 10, 0, 20, 118, 'rgba(168,85,247,0.22)');
          pxRect(ctx, mx - 3, 0, 6, 118, 'rgba(240,171,252,0.45)');
          // Great Demon King & Dread Generals rising from the portal
          const floatY = Math.round(Math.sin(t * 2.6) * 2);
          // Great Demon King (tall horned silhouette)
          pxRect(ctx, mx - 12, 62 + floatY, 24, 34, '#0F0920');
          pxRect(ctx, mx - 9, 48 + floatY, 18, 14, '#1E1B4B');
          pxRect(ctx, mx - 12, 40 + floatY, 4, 10, '#E879F9');
          pxRect(ctx, mx + 8, 40 + floatY, 4, 10, '#E879F9');
          pxRect(ctx, mx - 5, 53 + floatY, 3, 2, '#F43F5E');
          pxRect(ctx, mx + 2, 53 + floatY, 3, 2, '#F43F5E');
          // Demon Generals flanking (Frost & Ember)
          drawPixelEnemy(ctx, mx - 46, 112, '#0C4A6E', '#38BDF8', false);
          drawPixelEnemy(ctx, mx + 46, 112, '#450A0A', '#F97316', false);
          // Dark war galleys approaching shore on left
          pxRect(ctx, 42, 116, 42, 10, '#1E1B4B');
          pxRect(ctx, 60, 92, 2, 24, '#0F172A');
          pxRect(ctx, 62, 95, 14, 15, '#581C87');
        } else {
          // Shot 4: Valenport Harbor Lighthouse & Hero Called to Defend Astralis
          pxRect(ctx, 0, 0, PW, 46, '#1E293B');
          pxRect(ctx, 0, 46, PW, 34, '#334155');
          pxRect(ctx, 0, 80, PW, 28, '#B45309');
          pxRect(ctx, 0, 108, PW, 72, '#0B2447');
          // Lighthouse Beacon & Beam
          pxRect(ctx, 20, 34, 24, 80, '#F1F5F9');
          pxRect(ctx, 23, 20, 18, 14, '#1E293B');
          pxRect(ctx, 26, 23, 12, 8, '#FDE047');
          // Sweeping golden lighthouse ray
          const beamY = 24 + Math.round(Math.sin(t * 1.4) * 8);
          ctx.fillStyle = 'rgba(254,240,138,0.16)';
          ctx.beginPath();
          ctx.moveTo(44, 26);
          ctx.lineTo(PW, beamY - 14);
          ctx.lineTo(PW, beamY + 28);
          ctx.closePath();
          ctx.fill();
          // Distant diminishing storm over sea
          pxRect(ctx, 246, 86, 52, 8, '#581C87');
          pxRect(ctx, 258, 88, 28, 4, '#C084FC');
          // Marble Valenport Seawall & Hero standing watch beside Vesper
          pxRect(ctx, 0, 114, 178, 66, '#334155');
          pxRect(ctx, 0, 110, 178, 5, '#FBBF24');
          drawPixelVesper(ctx, 84, 110, t, effectiveTone);
          drawPixelHero(ctx, 118, 110, t, heroClass, heroGender);
          // Rising golden embers of hope
          for (let e = 0; e < 14; e++) {
            const ex = 64 + ((e * 19 + Math.floor(t * 14)) % 140);
            const ey = 114 - ((Math.floor(t * 28) + e * 11) % 72);
            pxRect(ctx, ex, ey, 2, 2, e % 2 === 0 ? '#FEF08A' : '#38BDF8');
          }
        }
      } else if (v === 'blight_gate' || v === 'courtyard') {
        // Distant firelit Valenport skyline & crenellated bell towers
        pxRect(ctx, 0, 84, PW, 28, '#2B1418');
        pxRect(ctx, 0, 96, PW, 16, '#451A14');
        // Left & Right bastion towers with crenellations and glowing windows
        pxRect(ctx, 18, 42, 38, 70, '#12192A');
        pxRect(ctx, 16, 38, 10, 5, '#1E293B');
        pxRect(ctx, 32, 38, 10, 5, '#1E293B');
        pxRect(ctx, 48, 38, 10, 5, '#1E293B');
        pxRect(ctx, 30, 58, 6, 10, '#F59E0B');

        pxRect(ctx, 244, 34, 42, 78, '#12192A');
        pxRect(ctx, 242, 30, 10, 5, '#1E293B');
        pxRect(ctx, 260, 30, 10, 5, '#1E293B');
        pxRect(ctx, 278, 30, 10, 5, '#1E293B');
        pxRect(ctx, 260, 50, 7, 11, '#EA580C');

        // Central Cathedral / Keep spire
        pxRect(ctx, 134, 18, 46, 94, '#182236');
        pxRect(ctx, 148, 6, 18, 12, '#1E293B');
        pxRect(ctx, 155, 2, 4, 5, '#FBBF24');
        pxRect(ctx, 144, 30, 10, 14, '#F59E0B');
        pxRect(ctx, 160, 30, 10, 14, '#D97706');

        // Rising city fire embers
        for (let f = 0; f < 14; f++) {
          const fx = 28 + ((f * 27 + Math.floor(t * 14)) % 270);
          const fy = 104 - ((Math.floor(t * 24) + f * 11) % 66);
          pxRect(ctx, fx, fy, 1, 1, f % 2 === 0 ? '#FDBA74' : '#F97316');
        }

        // Stone bridge parapet, pillars & wet cobblestones
        pxRect(ctx, 0, 112, PW, 68, '#1B2538');
        pxRect(ctx, 0, 106, PW, 6, '#334155');
        for (let p = 0; p < PW; p += 32) {
          pxRect(ctx, p, 102, 8, 11, '#475569');
          pxRect(ctx, p + 1, 101, 6, 2, '#64748B');
        }
        for (let row = 0; row < 4; row++) {
          for (let col = 0; col < 14; col++) {
            pxRect(
              ctx,
              col * 24 + (row % 2) * 10,
              120 + row * 12,
              16,
              2,
              'rgba(100,116,139,0.22)'
            );
          }
        }

        // Iron cistern grate oozing Blight slime
        const pulse = Math.floor(t * 4) % 2;
        pxRect(ctx, 194, 124, 48, 12, '#042F2E');
        pxRect(ctx, 192, 122, 52, 2, '#475569');
        for (let g = 198; g < 240; g += 7) {
          pxRect(ctx, g, 124, 2, 12, '#334155');
        }
        pxRect(ctx, 196 + pulse * 3, 127, 14, 4, '#22C55E');
        pxRect(ctx, 218 - pulse * 2, 126, 12, 4, '#4ADE80');

        if (v === 'courtyard') {
          drawPixelAlly(ctx, 105, 132, '#57534E', '#F59E0B', '#78350F');
          drawPixelAlly(ctx, 84, 132, '#E0F2FE', '#38BDF8', '#475569');
        } else {
          drawPixelAlly(ctx, 110, 132, '#1E3A5F', '#FBBF24', '#CBD5E1');
        }
        drawPixelVesper(ctx, 64, 134, t, effectiveTone);
        drawPixelHero(ctx, 132, 134, t, heroClass, heroGender);

        // Pixel Rain
        for (let i = 0; i < 36; i++) {
          const rx = (i * 23 + Math.floor(t * 95)) % PW;
          const ry = (i * 19 + Math.floor(t * 145)) % 140;
          pxRect(ctx, rx, ry, 1, 5, 'rgba(148,163,184,0.45)');
        }
      } else if (v === 'corsair_docks' || v === 'reef_vaults') {
        // Flooded Vaults / Market Colonnade
        pxRect(ctx, 0, 96, PW, 84, '#0B1324');
        // Stone Arches
        for (let a = 0; a < 4; a++) {
          pxRect(ctx, a * 88 + 12, 24, 14, 110, '#1E293B');
          pxRect(ctx, a * 88 + 26, 24, 62, 10, '#1E293B');
        }
        if (v === 'reef_vaults') {
          // Untouched gold piles + chart table
          pxRect(ctx, 210, 62, 46, 38, '#020617');
          pxRect(ctx, 218, 86, 12, 10, '#FBBF24');
          pxRect(ctx, 234, 88, 14, 8, '#FDE047');
          // Map table
          pxRect(ctx, 168, 112, 40, 14, '#78350F');
          pxRect(ctx, 174, 110, 26, 4, '#BAE6FD');
          drawPixelEnemy(ctx, 224, 130, '#3F3F46', '#E879F9', false); // Malakor
        } else {
          drawPixelAlly(ctx, 148, 132, '#292524', '#0EA5E9', '#451A03'); // Rowan
          drawPixelAlly(ctx, 218, 132, '#4C1D95', '#FBBF24', '#3F3F46'); // Orlov
        }
        drawPixelVesper(ctx, 74, 134, t, effectiveTone);
        drawPixelHero(ctx, 104, 134, t, heroClass, heroGender);
      } else if (v === 'outskirts' || v === 'lighthouse') {
        // Sea & Harbor Chain Towers
        pxRect(ctx, 0, 106, PW, 74, '#040B1A');
        for (let w = 0; w < 14; w++) {
          const wx = (w * 28 + Math.floor(t * 24)) % PW;
          pxRect(ctx, wx, 114 + (w % 3) * 12, 12, 1, '#38BDF8');
        }
        // Left seawall & chain winch
        pxRect(ctx, 0, 88, 112, 92, '#1E293B');
        pxRect(ctx, 0, 88, 112, 3, '#64748B');
        // Right chain tower
        pxRect(ctx, 265, 58, 36, 122, '#1E293B');
        // Harbor chain
        for (let c = 110; c < 265; c += 8) {
          const sag = Math.floor(Math.sin(((c - 110) / 155) * Math.PI) * 8);
          pxRect(ctx, c, 98 + sag, 6, 3, '#94A3B8');
        }
        if (v === 'lighthouse') {
          // Black dreadnought with cyan prow
          const shipX = 165 + Math.floor(Math.sin(t * 2) * 3);
          pxRect(ctx, shipX, 82, 86, 32, '#0F172A');
          pxRect(ctx, shipX - 10, 96, 14, 12, '#22D3EE');
          pxRect(ctx, shipX + 34, 46, 5, 36, '#1E293B');
          drawPixelEnemy(ctx, shipX + 14, 82, '#0F172A', '#22D3EE', true);
          drawPixelAlly(ctx, 94, 88, '#1E3A5F', '#FBBF24', '#CBD5E1');
        }
        drawPixelVesper(ctx, 48, 88, t, effectiveTone);
        drawPixelHero(ctx, 72, 88, t, heroClass, heroGender);
      } else if (v === 'mistwatch' || v === 'smugglers_cove' || v === 'coral_shrine') {
        if (v === 'smugglers_cove') {
          // Sea cave vault with hanging stalactites, glowing lantern crates, and moored skiff
          pxRect(ctx, 0, 0, PW, 114, '#0D0C14');
          pxRect(ctx, 0, 0, PW, 26, '#1C1917');
          for (let s = 0; s < 10; s++) {
            const sx = 14 + s * 31;
            const sh = 12 + (s % 3) * 8;
            pxRect(ctx, sx, 22, 10, sh, '#292524');
            pxRect(ctx, sx + 3, 22 + sh, 4, 8, '#1C1917');
          }
          // Cave water & lantern reflections
          pxRect(ctx, 0, 114, PW, 66, '#082F49');
          const glow = Math.floor(t * 3) % 2;
          pxRect(ctx, 188, 96, 62, 18, '#451A03');
          pxRect(ctx, 212, 68, 3, 28, '#292524');
          pxRect(ctx, 215, 72, 14, 18, '#94A3B8');
          pxRect(ctx, 160, 120, 18, 2, glow ? '#FBBF24' : '#F59E0B');
          pxRect(ctx, 224, 132, 24, 2, '#38BDF8');
          // Timber smuggler pier & stacked crates
          pxRect(ctx, 0, 122, 192, 58, '#292524');
          pxRect(ctx, 0, 120, 192, 3, '#78350F');
          pxRect(ctx, 16, 106, 20, 14, '#78350F');
          pxRect(ctx, 38, 110, 16, 10, '#92400E');
          pxRect(ctx, 26, 98, 12, 8, '#B45309');
          pxRect(ctx, 46, 102, 4, 5, '#FDE047');
        } else if (v === 'coral_shrine') {
          // Moonlit turquoise lagoon with glowing coral arches & sunken obelisk
          pxRect(ctx, 0, 0, PW, 74, '#06152B');
          pxRect(ctx, 0, 74, PW, 36, '#0B3A54');
          pxRect(ctx, 242, 16, 18, 18, '#E0F2FE');
          pxRect(ctx, 246, 20, 10, 10, '#F8FAFC');
          // Coral shrine pillars & arch
          pxRect(ctx, 174, 48, 14, 74, '#0F766E');
          pxRect(ctx, 248, 48, 14, 74, '#0F766E');
          pxRect(ctx, 174, 42, 88, 10, '#14B8A6');
          pxRect(ctx, 210, 26, 16, 16, '#2DD4BF');
          pxRect(ctx, 214, 30, 8, 8, '#CCFBF1');
          // Glowing pink & teal coral clusters
          pxRect(ctx, 184, 106, 12, 16, '#FB7185');
          pxRect(ctx, 238, 102, 10, 20, '#F472B6');
          pxRect(ctx, 0, 108, PW, 72, '#042F2E');
          for (let w = 0; w < 12; w++) {
            const wx = (w * 30 + Math.floor(t * 16)) % PW;
            pxRect(ctx, wx, 128 + (w % 3) * 12, 16, 2, w % 2 ? '#5EEAD4' : '#38BDF8');
          }
          pxRect(ctx, 0, 122, 186, 58, '#1E293B');
          pxRect(ctx, 0, 120, 186, 3, '#2DD4BF');
          // Bioluminescent motes
          for (let m = 0; m < 12; m++) {
            const mx = 160 + ((m * 17 + Math.floor(t * 8)) % 140);
            const my = 112 - ((Math.floor(t * 18) + m * 9) % 68);
            pxRect(ctx, mx, my, 2, 2, m % 2 ? '#99F6E4' : '#FBCFE8');
          }
        } else {
          // Mistwatch: coastal watchtower cliff in rolling silver fog
          pxRect(ctx, 0, 0, PW, 68, '#0F172A');
          pxRect(ctx, 0, 68, PW, 40, '#1E3A5F');
          const fog = Math.floor(t * 6) % 40;
          pxRect(ctx, 10 + fog, 76, 86, 8, 'rgba(203,213,225,0.22)');
          pxRect(ctx, 190 - fog, 88, 96, 10, 'rgba(203,213,225,0.2)');
          // Distant sea-stacks
          pxRect(ctx, 212, 62, 28, 46, '#1E293B');
          pxRect(ctx, 256, 48, 38, 60, '#0F172A');
          // Watchtower silhouette
          pxRect(ctx, 184, 34, 24, 78, '#334155');
          pxRect(ctx, 180, 28, 32, 6, '#475569');
          pxRect(ctx, 192, 42, 8, 10, '#F59E0B');
          pxRect(ctx, 0, 108, PW, 72, '#071526');
          pxRect(ctx, 0, 122, 220, 58, '#1E293B');
          pxRect(ctx, 0, 120, 220, 3, '#64748B');
        }
        drawPixelVesper(ctx, 64, 122, t, effectiveTone);
        drawPixelHero(ctx, 92, 122, t, heroClass, heroGender);
        drawPixelAlly(ctx, 124, 122, '#292524', '#0EA5E9', '#451A03');
        drawPixelAlly(ctx, 150, 122, '#E0F2FE', '#38BDF8', '#475569');
      } else if (v === 'cathedral' || v === 'frost_spire') {
        // Ice arches / Glacial Peak + hairline violet cracks
        pxRect(ctx, 0, 118, PW, 62, '#0F1E33');
        pxRect(ctx, 28, 16, 26, 102, '#1E3A5F');
        pxRect(ctx, 250, 12, 34, 106, '#1E3A5F');
        pxRect(ctx, 145, 22, 30, 62, '#38BDF8');
        if (v === 'frost_spire') {
          // Hairline violet fracture on rear pillar
          pxRect(ctx, 262, 26, 1, 22, '#A855F7');
          pxRect(ctx, 263, 44, 1, 18, '#E879F9');
          drawPixelEnemy(ctx, 212, 122, '#1E293B', '#38BDF8', true);
        } else {
          // Frozen choir silhouettes
          pxRect(ctx, 198, 96, 8, 22, '#7DD3FC');
          pxRect(ctx, 222, 98, 8, 20, '#BAE6FD');
          drawPixelAlly(ctx, 142, 122, '#E0F2FE', '#38BDF8', '#475569');
        }
        drawPixelVesper(ctx, 74, 122, t, effectiveTone);
        drawPixelHero(ctx, 106, 122, t, heroClass, heroGender);
        // Falling pixel snow
        for (let s = 0; s < 24; s++) {
          const sx = (s * 31 + Math.floor(t * 28)) % PW;
          const sy = (s * 21 + Math.floor(t * 42)) % 140;
          pxRect(ctx, sx, sy, 2, 2, '#E0F2FE');
        }
      } else if (v === 'redhand_keep' || v === 'cinder_harbor') {
        pxRect(ctx, 0, 120, PW, 60, '#1C1917');
        // Iron furnace wall on right
        pxRect(ctx, 188, 54, 112, 74, '#27272A');
        pxRect(ctx, 196, 68, 22, 46, '#F97316');
        pxRect(ctx, 232, 68, 22, 46, '#EA580C');
        if (v === 'cinder_harbor') {
          drawPixelEnemy(ctx, 196, 54, '#450A0A', '#F97316', false);
        } else {
          drawPixelAlly(ctx, 206, 122, '#3F3F46', '#DC2626', '#27272A');
        }
        drawPixelVesper(ctx, 72, 122, t, effectiveTone);
        drawPixelHero(ctx, 104, 122, t, heroClass, heroGender);
        drawPixelAlly(ctx, 134, 122, '#57534E', '#F59E0B', '#78350F');
        // Rising embers
        for (let e = 0; e < 22; e++) {
          const ex = 150 + ((e * 17 + Math.floor(t * 24)) % 160);
          const ey = 130 - ((Math.floor(t * 48) + e * 14) % 120);
          pxRect(ctx, ex, ey, 2, 2, e % 2 === 0 ? '#FDE047' : '#F97316');
        }
      } else if (v === 'drowned_crown' || v === 'abyss_rift') {
        pxRect(ctx, 0, 112, PW, 68, '#030612');
        // Distant Umbral Maelstrom vortex in NE horizon
        const spin = Math.floor(t * 4) % 2;
        pxRect(ctx, 256, 36, 32, 12, '#581C87');
        pxRect(ctx, 262 + spin * 2, 39, 18, 6, '#E879F9');
        // Ruined lighthouse / seawall
        pxRect(ctx, 0, 104, 148, 76, '#1E293B');
        if (v === 'drowned_crown') {
          const hover = Math.round(Math.sin(t * 2.5) * 2);
          drawPixelEnemy(ctx, 212, 116 + hover, '#1E1B4B', '#C084FC', true);
        } else {
          // Malakor's Torn Violet Rift
          const rW = Math.min(8, 2 + Math.floor(Math.abs(Math.sin(t * 3)) * 6));
          pxRect(ctx, 226 - rW / 2, 40, rW, 74, '#E879F9');
          pxRect(ctx, 225, 44, 2, 66, '#FDF4FF');
          drawPixelEnemy(ctx, 198, 108, '#3F3F46', '#E879F9', false);
        }
        drawPixelVesper(ctx, 56, 104, t, effectiveTone);
        drawPixelHero(ctx, 88, 104, t, heroClass, heroGender);
      } else if (v === 'terra_landing' || v === 'canyon_gorge') {
        // Ochre sunset sky, layered sandstone mesas, cranes/braziers, drifting red dust
        pxRect(ctx, 0, 0, PW, 44, '#1C110B');
        pxRect(ctx, 0, 44, PW, 34, '#431D0F');
        pxRect(ctx, 0, 78, PW, 30, '#7C2D12');
        // Distant low sun behind canyon haze
        pxRect(ctx, 146, 56, 28, 24, '#EA580C');
        pxRect(ctx, 152, 62, 16, 14, '#FBBF24');
        // Far ridge silhouette
        pxRect(ctx, 74, 62, 64, 46, '#5C220D');
        pxRect(ctx, 186, 54, 52, 54, '#5C220D');
        // Foreground sandstone mesas with horizontal strata
        pxRect(ctx, 0, 32, 66, 86, '#7C2D12');
        pxRect(ctx, 10, 22, 46, 12, '#9A3412');
        pxRect(ctx, 0, 56, 66, 4, '#B45309');
        pxRect(ctx, 228, 20, 92, 98, '#7C2D12');
        pxRect(ctx, 244, 10, 62, 12, '#B45309');
        pxRect(ctx, 228, 46, 92, 4, '#9A3412');
        if (v === 'canyon_gorge') {
          // Deep abyssal chasm, fortified bridge arch, armored siege-walker & dust storm
          pxRect(ctx, 0, 114, PW, 66, '#09060C');
          pxRect(ctx, 24, 114, 14, 66, '#292524');
          pxRect(ctx, 272, 114, 14, 66, '#292524');
          pxRect(ctx, 0, 102, PW, 12, '#57534E');
          pxRect(ctx, 0, 99, PW, 3, '#D97706');
          // Bridge lanterns & violet runic barricade
          pxRect(ctx, 164, 86, 4, 16, '#44403C');
          pxRect(ctx, 165, 84, 2, 3, '#C084FC');
          drawPixelEnemy(ctx, 212, 102, '#292524', '#C084FC', true);
          drawPixelAlly(ctx, 122, 102, '#292524', '#0EA5E9', '#451A03');
        } else {
          // Sandstone Crossing pier, wooden masonry crane, unlit watch-braziers & ocean
          pxRect(ctx, 0, 116, PW, 64, '#0C1628');
          for (let w = 0; w < 8; w++) {
            const wx = (w * 42 + Math.floor(t * 14)) % PW;
            pxRect(ctx, wx, 130 + (w % 3) * 10, 18, 2, '#9A3412');
          }
          pxRect(ctx, 0, 104, 198, 22, '#78350F');
          pxRect(ctx, 0, 102, 198, 3, '#B45309');
          // Cold masonry crane & dark brazier
          pxRect(ctx, 164, 62, 5, 42, '#44403C');
          pxRect(ctx, 144, 64, 38, 4, '#57534E');
          pxRect(ctx, 146, 68, 2, 16, '#78716C');
          pxRect(ctx, 26, 16, 6, 8, '#292524');
          drawPixelAlly(ctx, 126, 104, '#57534E', '#F59E0B', '#78350F');
        }
        drawPixelVesper(ctx, 56, 104, t, effectiveTone);
        drawPixelHero(ctx, 86, 104, t, heroClass, heroGender);
        // Drifting ochre dust motes
        for (let d = 0; d < 18; d++) {
          const dx = (d * 29 + Math.floor(t * 22)) % PW;
          const dy = 52 + ((d * 17) % 62);
          pxRect(ctx, dx, dy, 2, 1, 'rgba(251,191,36,0.38)');
        }
      } else if (v === 'iron_bastion') {
        // Three stepped granite rings & emerald-gold Royal Earth Palace dome at dusk
        pxRect(ctx, 0, 0, PW, 52, '#0B1318');
        pxRect(ctx, 0, 52, PW, 36, '#132A26');
        // Faint distant canyon moon & stars
        pxRect(ctx, 42, 18, 12, 12, '#A7F3D0');
        pxRect(ctx, 260, 22, 2, 2, '#E2E8F0');
        pxRect(ctx, 286, 34, 2, 2, '#FEF08A');
        // Palace dome & spire
        pxRect(ctx, 114, 22, 92, 86, '#1E293B');
        pxRect(ctx, 134, 8, 52, 16, '#065F46');
        pxRect(ctx, 148, 2, 24, 8, '#FBBF24');
        // Lit palace windows
        for (let wx = 128; wx <= 184; wx += 18) {
          pxRect(ctx, wx, 34, 6, 10, '#F59E0B');
        }
        // Three concentric granite rampart rings with Demon violet banners
        pxRect(ctx, 12, 54, 296, 56, '#273449');
        pxRect(ctx, 36, 70, 248, 40, '#334155');
        for (let bx = 32; bx < PW - 24; bx += 64) {
          pxRect(ctx, bx, 58, 6, 18, '#581C87');
          pxRect(ctx, bx + 2, 58, 2, 12, '#E879F9');
        }
        pxRect(ctx, 0, 110, PW, 70, '#1E293B');
        pxRect(ctx, 0, 106, PW, 4, '#10B981');
        drawPixelEnemy(ctx, 216, 110, '#064E3B', '#FBBF24', true);
        drawPixelVesper(ctx, 56, 110, t, effectiveTone);
        drawPixelHero(ctx, 86, 110, t, heroClass, heroGender);
        drawPixelAlly(ctx, 118, 110, '#57534E', '#F59E0B', '#78350F');
      } else if (v === 'royal_earth_palace') {
        // Interior vaulted granite throne hall with emerald-amber stained glass & violet pulse
        pxRect(ctx, 0, 0, PW, PH, '#0B1014');
        pxRect(ctx, 0, 20, PW, 92, '#172026');
        // Massive fluted stone columns
        for (let c = 0; c < 4; c++) {
          const cx = 18 + c * 88;
          pxRect(ctx, cx, 0, 18, 118, '#29353D');
          pxRect(ctx, cx + 4, 0, 4, 118, '#3B4B56');
          pxRect(ctx, cx - 2, 106, 22, 10, '#475569');
        }
        // Tall stained glass emerald-and-gold lancet windows
        for (let w = 0; w < 3; w++) {
          const wx = 54 + w * 88;
          pxRect(ctx, wx, 18, 30, 68, '#064E3B');
          pxRect(ctx, wx + 4, 24, 22, 56, '#10B981');
          pxRect(ctx, wx + 12, 18, 6, 68, '#FBBF24');
          pxRect(ctx, wx, 46, 30, 4, '#FBBF24');
        }
        // Royal dais & violet-veined throne
        pxRect(ctx, 192, 98, 92, 18, '#334155');
        pxRect(ctx, 206, 86, 64, 12, '#475569');
        pxRect(ctx, 224, 48, 28, 38, '#1E293B');
        pxRect(ctx, 232, 54, 12, 24, '#A855F7');
        // Marble throne floor with emerald carpet runner
        pxRect(ctx, 0, 114, PW, 66, '#1E293B');
        pxRect(ctx, 0, 126, PW, 16, '#065F46');
        pxRect(ctx, 0, 125, PW, 2, '#FBBF24');
        pxRect(ctx, 0, 142, PW, 2, '#FBBF24');
        drawPixelEnemy(ctx, 212, 114, '#064E3B', '#E879F9', true);
        drawPixelVesper(ctx, 56, 114, t, effectiveTone);
        drawPixelHero(ctx, 88, 114, t, heroClass, heroGender);
        drawPixelAlly(ctx, 120, 114, '#57534E', '#F59E0B', '#78350F');
        // Floating violet-gold dust motes
        for (let m = 0; m < 16; m++) {
          const mx = (m * 23 + Math.floor(t * 10)) % PW;
          const my = 110 - ((Math.floor(t * 14) + m * 13) % 88);
          pxRect(ctx, mx, my, 2, 2, m % 2 === 0 ? '#E879F9' : '#FDE047');
        }
      } else if (v === 'bastion_dawn_vaults') {
        // Unlocked Iron Bastion courtyard & open Gem vault at golden sunrise
        pxRect(ctx, 0, 0, PW, 42, '#1E3A5F');
        pxRect(ctx, 0, 42, PW, 38, '#D97706');
        pxRect(ctx, 0, 80, PW, 32, '#FBBF24');
        // Warm sunbeams crossing courtyard
        ctx.fillStyle = 'rgba(254,240,138,0.16)';
        ctx.beginPath();
        ctx.moveTo(220, 0);
        ctx.lineTo(300, 0);
        ctx.lineTo(180, 120);
        ctx.lineTo(80, 120);
        ctx.closePath();
        ctx.fill();
        // Open stone vault archway glowing emerald
        pxRect(ctx, 184, 42, 92, 74, '#334155');
        pxRect(ctx, 200, 58, 60, 58, '#022C22');
        pxRect(ctx, 210, 86, 12, 28, '#10B981');
        pxRect(ctx, 226, 76, 14, 38, '#34D399');
        pxRect(ctx, 244, 90, 10, 24, '#6EE7B7');
        // Artisan forge tents & amber lanterns
        pxRect(ctx, 24, 72, 46, 40, '#78350F');
        pxRect(ctx, 18, 66, 58, 8, '#065F46');
        pxRect(ctx, 88, 62, 4, 52, '#475569');
        pxRect(ctx, 86, 58, 8, 6, '#FEF08A');
        pxRect(ctx, 0, 114, PW, 66, '#334155');
        pxRect(ctx, 0, 112, PW, 3, '#FBBF24');
        drawPixelVesper(ctx, 56, 114, t, effectiveTone);
        drawPixelHero(ctx, 88, 114, t, heroClass, heroGender);
        drawPixelAlly(ctx, 122, 114, '#E0F2FE', '#38BDF8', '#475569');
        drawPixelAlly(ctx, 152, 114, '#57534E', '#F59E0B', '#78350F');
      } else if (v === 'cragspire_mines') {
        // Deep subterranean quartz cavern with wooden trestle lifts & violet crystal veins
        pxRect(ctx, 0, 0, PW, PH, '#0C0914');
        pxRect(ctx, 0, 24, PW, 94, '#181422');
        // Cavern rock walls & stepped mine shafts
        pxRect(ctx, 0, 0, 44, 120, '#272030');
        pxRect(ctx, 266, 0, 54, 120, '#272030');
        pxRect(ctx, 56, 0, 210, 18, '#1F1929');
        // Pulsing violet bedrock crystal veins
        const veinGlow = Math.floor(t * 4) % 2 === 0;
        pxRect(ctx, 18, 34, 8, 30, veinGlow ? '#C084FC' : '#9333EA');
        pxRect(ctx, 278, 22, 10, 42, veinGlow ? '#E879F9' : '#A855F7');
        pxRect(ctx, 214, 72, 14, 42, '#7E22CE');
        pxRect(ctx, 218, 76, 6, 34, '#E879F9');
        pxRect(ctx, 234, 84, 10, 30, '#A855F7');
        // Timber scaffolding & ore lift cable car
        pxRect(ctx, 124, 18, 4, 96, '#78350F');
        pxRect(ctx, 174, 18, 4, 96, '#78350F');
        pxRect(ctx, 124, 48, 54, 4, '#92400E');
        pxRect(ctx, 124, 80, 54, 4, '#92400E');
        const liftY = 44 + Math.round(Math.sin(t * 1.4) * 18);
        pxRect(ctx, 140, 18, 2, liftY - 18, '#94A3B8');
        pxRect(ctx, 134, liftY, 22, 14, '#57534E');
        pxRect(ctx, 138, liftY + 2, 14, 6, '#C084FC');
        // Mine floor rails
        pxRect(ctx, 0, 114, PW, 66, '#1C1917');
        pxRect(ctx, 0, 112, PW, 3, '#64748B');
        drawPixelEnemy(ctx, 214, 114, '#27272A', '#E879F9', true);
        drawPixelVesper(ctx, 56, 114, t, effectiveTone);
        drawPixelHero(ctx, 88, 114, t, heroClass, heroGender);
        // Floating crystal dust
        for (let m = 0; m < 16; m++) {
          const mx = 100 + ((m * 19 + Math.floor(t * 12)) % 190);
          const my = 110 - ((Math.floor(t * 20) + m * 11) % 88);
          pxRect(ctx, mx, my, 2, 2, m % 2 ? '#F0ABFC' : '#C084FC');
        }
      } else if (v === 'sunforge_foundry') {
        // Molten crucibles, basalt pillars, glowing forge pipes & lava river
        pxRect(ctx, 0, 0, PW, 85, '#1A0B0B');
        pxRect(ctx, 0, 48, PW, 36, '#3B110E');
        // Massive basalt columns & glowing copper slag pipes
        pxRect(ctx, 18, 12, 28, 104, '#1F2937');
        pxRect(ctx, 260, 8, 34, 108, '#1F2937');
        pxRect(ctx, 46, 32, 152, 6, '#78350F');
        pxRect(ctx, 46, 34, 152, 2, '#EA580C');
        // Roaring central crucible
        pxRect(ctx, 192, 38, 62, 76, '#27272A');
        pxRect(ctx, 206, 52, 34, 58, '#EA580C');
        pxRect(ctx, 214, 64, 18, 44, '#FACC15');
        pxRect(ctx, 219, 76, 8, 28, '#FEF9C3');
        // Molten lava trough below walkway
        pxRect(ctx, 0, 114, PW, 66, '#1C1917');
        pxRect(ctx, 0, 140, PW, 14, '#EA580C');
        const lavaShift = Math.floor(t * 12) % 24;
        pxRect(ctx, 18 + lavaShift, 144, 48, 4, '#FACC15');
        pxRect(ctx, 160 - lavaShift, 142, 62, 5, '#FACC15');
        drawPixelEnemy(ctx, 212, 114, '#450A0A', '#FACC15', true);
        drawPixelVesper(ctx, 64, 114, t, effectiveTone);
        drawPixelHero(ctx, 96, 114, t, heroClass, heroGender);
        drawPixelAlly(ctx, 128, 114, '#57534E', '#F59E0B', '#78350F');
        for (let e = 0; e < 28; e++) {
          const ex = 120 + ((e * 19 + Math.floor(t * 28)) % 190);
          const ey = 128 - ((Math.floor(t * 50) + e * 12) % 116);
          pxRect(ctx, ex, ey, 2, 2, e % 2 === 0 ? '#FEF08A' : '#FB923C');
        }
      } else if (v === 'split_mesa') {
        // Split canyon mesa glowing with gold & violet tectonic fractures
        pxRect(ctx, 0, 0, PW, 52, '#14091E');
        pxRect(ctx, 0, 52, PW, 58, '#3B1528');
        pxRect(ctx, 0, 36, 116, 76, '#44403C');
        pxRect(ctx, 204, 28, 116, 84, '#44403C');
        // Glowing tectonic cracks along cliff faces
        pxRect(ctx, 42, 66, 36, 2, '#C084FC');
        pxRect(ctx, 240, 58, 44, 2, '#F59E0B');
        // Central erupting cleft beam
        const pulseW = 6 + (Math.floor(t * 3) % 4);
        pxRect(ctx, 158 - pulseW / 2 - 8, 0, pulseW + 16, 112, 'rgba(192,132,252,0.16)');
        pxRect(ctx, 158 - pulseW / 2, 34, pulseW, 78, '#C084FC');
        pxRect(ctx, 157, 38, 2, 74, '#FDE047');
        pxRect(ctx, 0, 112, PW, 68, '#292524');
        pxRect(ctx, 0, 110, PW, 3, '#A855F7');
        drawPixelEnemy(ctx, 212, 112, '#292524', '#F59E0B', true);
        drawPixelVesper(ctx, 64, 112, t, effectiveTone);
        drawPixelHero(ctx, 96, 112, t, heroClass, heroGender);
        drawPixelAlly(ctx, 128, 112, '#57534E', '#F59E0B', '#78350F');
      } else if (v === 'terravora_dawn') {
        // Panoramic golden sunrise over reclaimed Terravora with floating eastern sky-islands in the distance
        pxRect(ctx, 0, 0, PW, 34, '#1E3A8A');
        pxRect(ctx, 0, 34, PW, 34, '#0284C7');
        pxRect(ctx, 0, 68, PW, 28, '#F59E0B');
        pxRect(ctx, 0, 96, PW, 20, '#FDE68A');
        // Distant floating sky-islands (Aetheris silhouette tease)
        pxRect(ctx, 216, 26, 44, 6, '#E0F2FE');
        pxRect(ctx, 226, 32, 24, 6, '#64748B');
        pxRect(ctx, 268, 18, 26, 5, '#F0F9FF');
        pxRect(ctx, 274, 23, 14, 4, '#64748B');
        // Sweeping reclaimed mesas & golden signal beacons burning brightly
        pxRect(ctx, 0, 82, 86, 44, '#9A3412');
        pxRect(ctx, 108, 72, 92, 54, '#B45309');
        pxRect(ctx, 218, 78, 102, 48, '#9A3412');
        const beacon = Math.floor(t * 4) % 2 === 0;
        pxRect(ctx, 42, 76, 4, 6, '#292524');
        pxRect(ctx, 41, 72, 6, 4, beacon ? '#FEF08A' : '#F59E0B');
        pxRect(ctx, 152, 66, 4, 6, '#292524');
        pxRect(ctx, 151, 62, 6, 4, beacon ? '#FEF08A' : '#F59E0B');
        pxRect(ctx, 268, 72, 4, 6, '#292524');
        pxRect(ctx, 267, 68, 6, 4, beacon ? '#FEF08A' : '#F59E0B');
        // Foreground cliff overlook
        pxRect(ctx, 0, 114, PW, 66, '#57534E');
        pxRect(ctx, 0, 111, PW, 4, '#D97706');
        drawPixelVesper(ctx, 56, 112, t, effectiveTone);
        drawPixelHero(ctx, 88, 112, t, heroClass, heroGender);
        drawPixelAlly(ctx, 120, 112, '#57534E', '#F59E0B', '#78350F');
        drawPixelAlly(ctx, 150, 112, '#E0F2FE', '#38BDF8', '#475569');
      } else if (v === 'maelstrom_breach') {
        // Turbulent western cliff overlooking the erupting Umbral Maelstrom & vertical lightning pillars
        pxRect(ctx, 0, 0, PW, 74, '#090616');
        pxRect(ctx, 0, 74, PW, 36, '#1E1138');
        pxRect(ctx, 0, 110, PW, 70, '#071630');
        // Gigantic spiraling violet sea-vortex
        const pulse = Math.round(Math.sin(t * 6) * 5);
        pxRect(ctx, 214 - 72 - pulse, 112, 144 + pulse * 2, 24, '#3B0764');
        pxRect(ctx, 214 - 50 + pulse, 116, 100 - pulse * 2, 14, '#7E22CE');
        pxRect(ctx, 214 - 28, 120, 56, 8, '#E879F9');
        // Blinding sky-tearing lightning pillars
        pxRect(ctx, 206, 0, 16, 118, 'rgba(192,132,252,0.28)');
        pxRect(ctx, 212, 0, 4, 118, '#FDF4FF');
        if (Math.floor(t * 8) % 3 === 0) {
          pxRect(ctx, 156, 0, 3, 98, '#E879F9');
          pxRect(ctx, 274, 0, 3, 104, '#C084FC');
        }
        // Dark headland cliff where party stands watch
        pxRect(ctx, 0, 104, 134, 76, '#1E293B');
        pxRect(ctx, 0, 101, 134, 4, '#64748B');
        drawPixelVesper(ctx, 48, 101, t, effectiveTone);
        drawPixelHero(ctx, 78, 101, t, heroClass, heroGender);
        drawPixelAlly(ctx, 106, 101, '#57534E', '#F59E0B', '#78350F');
      } else if (v === 'nyxor_banished') {
        // Calming twilight sea where the abyssal breach seals into fading gold-violet embers
        pxRect(ctx, 0, 0, PW, 52, '#0F172A');
        pxRect(ctx, 0, 52, PW, 36, '#312E81');
        pxRect(ctx, 0, 88, PW, 24, '#B45309');
        pxRect(ctx, 0, 112, PW, 68, '#082F49');
        // Shrinking sealing rift ring
        const rShrink = 10 + Math.round(Math.sin(t * 2) * 3);
        pxRect(ctx, 224 - rShrink, 52 - rShrink / 2, rShrink * 2, rShrink, '#A855F7');
        pxRect(ctx, 224 - 4, 50, 8, 4, '#FEF08A');
        // Calm reflective wave bands
        for (let w = 0; w < 10; w++) {
          const wx = (w * 34 + Math.floor(t * 10)) % PW;
          pxRect(ctx, wx, 122 + (w % 3) * 14, 20, 2, w % 2 ? '#FDE68A' : '#C084FC');
        }
        pxRect(ctx, 0, 106, 146, 74, '#334155');
        pxRect(ctx, 0, 103, 146, 4, '#FBBF24');
        drawPixelVesper(ctx, 54, 103, t, effectiveTone);
        drawPixelHero(ctx, 86, 103, t, heroClass, heroGender);
        drawPixelAlly(ctx, 116, 103, '#57534E', '#F59E0B', '#78350F');
      } else if (v === 'aether_landing') {
        // High sky-sea clouds, floating alabaster docks, waterfall cascade, soaring sky-skiff
        pxRect(ctx, 0, 0, PW, 118, '#082F49');
        pxRect(ctx, 0, 48, PW, 54, '#0284C7');
        pxRect(ctx, 0, 102, PW, 78, '#0C4A6E');
        const drift = Math.floor(t * 8) % 60;
        pxRect(ctx, 12 + drift * 0.4, 28, 52, 9, '#E0F2FE');
        pxRect(ctx, 188 - drift * 0.3, 20, 68, 11, '#F0F9FF');
        pxRect(ctx, 116 + drift * 0.2, 68, 42, 6, '#BAE6FD');
        // Floating western dock isle + cascading mist-waterfall
        pxRect(ctx, 18, 106, 134, 14, '#4ADE80');
        pxRect(ctx, 24, 120, 122, 14, '#64748B');
        pxRect(ctx, 54, 134, 62, 16, '#334155');
        pxRect(ctx, 132, 116, 6, 48, '#7DD3FC');
        // Drifting sky-skiff passing between islands
        const skiffX = 166 + Math.round(Math.sin(t * 1.1) * 10);
        pxRect(ctx, skiffX, 82, 28, 7, '#78350F');
        pxRect(ctx, skiffX + 12, 66, 2, 16, '#451A03');
        pxRect(ctx, skiffX + 14, 68, 10, 12, '#F0F9FF');
        // Distant Cloudspire silhouette
        pxRect(ctx, 214, 54, 68, 30, '#CBD5E1');
        pxRect(ctx, 228, 36, 40, 20, '#F8FAFC');
        pxRect(ctx, 240, 24, 16, 14, '#FBBF24');
        drawPixelVesper(ctx, 52, 106, t, effectiveTone);
        drawPixelHero(ctx, 84, 106, t, heroClass, heroGender);
        drawPixelAlly(ctx, 118, 106, '#0F172A', '#38BDF8', '#E2E8F0');
      } else if (v === 'azure_quay_docks') {
        // Towering coastal updraft lifts, rising cyan wind-ribbons, Pelagos bannered skiffs
        pxRect(ctx, 0, 0, PW, 52, '#0369A1');
        pxRect(ctx, 0, 52, PW, 62, '#0EA5E9');
        pxRect(ctx, 0, 114, PW, 66, '#075985');
        // Rising vertical updraft ribbons
        for (let u = 0; u < 6; u++) {
          const ux = 148 + u * 26;
          const uy = 112 - ((Math.floor(t * 58) + u * 22) % 98);
          pxRect(ctx, ux, uy, 2, 18, 'rgba(224,242,254,0.65)');
        }
        // Timber updraft winch tower on right
        pxRect(ctx, 232, 30, 44, 88, '#475569');
        pxRect(ctx, 224, 24, 60, 8, '#78350F');
        pxRect(ctx, 246, 46, 16, 14, '#FBBF24');
        // Moored Pelagos skiff below with blue banner
        pxRect(ctx, 164, 104, 48, 12, '#78350F');
        pxRect(ctx, 184, 78, 3, 26, '#451A03');
        pxRect(ctx, 187, 80, 18, 16, '#38BDF8');
        // Floating dock platform
        pxRect(ctx, 0, 112, 152, 68, '#334155');
        pxRect(ctx, 0, 109, 152, 4, '#38BDF8');
        drawPixelEnemy(ctx, 212, 112, '#0C4A6E', '#38BDF8', true);
        drawPixelVesper(ctx, 50, 112, t, effectiveTone);
        drawPixelHero(ctx, 82, 112, t, heroClass, heroGender);
        drawPixelAlly(ctx, 114, 112, '#292524', '#0EA5E9', '#451A03');
      } else if (v === 'sky_pagoda_spire') {
        // Iconic floating 5-tier alabaster & teal Sky Pagoda above sunlit cumulus sea
        pxRect(ctx, 0, 0, PW, 54, '#0C4A6E');
        pxRect(ctx, 0, 54, PW, 58, '#0284C7');
        pxRect(ctx, 0, 112, PW, 68, '#E0F2FE');
        // Cumulus cloud layers
        const cDrift = Math.floor(t * 6) % 36;
        pxRect(ctx, 0 + cDrift * 0.3, 104, 110, 16, '#F0F9FF');
        pxRect(ctx, 212 - cDrift * 0.3, 98, 118, 20, '#F0F9FF');
        // 5-tier soaring floating Sky Pagoda center-right
        const bob = Math.round(Math.sin(t * 1.8) * 2);
        pxRect(ctx, 178, 102 + bob, 86, 12, '#475569');
        pxRect(ctx, 198, 114 + bob, 46, 12, '#334155');
        const tiers = [
          { y: 86, w: 64 },
          { y: 70, w: 54 },
          { y: 55, w: 44 },
          { y: 41, w: 34 },
          { y: 28, w: 24 },
        ];
        tiers.forEach((tr) => {
          pxRect(ctx, 221 - tr.w / 2, tr.y + bob, tr.w, 12, '#F8FAFC');
          pxRect(ctx, 221 - tr.w / 2 - 5, tr.y + bob - 3, tr.w + 10, 4, '#0D9488');
          pxRect(ctx, 218, tr.y + bob + 4, 6, 6, '#FBBF24');
        });
        pxRect(ctx, 219, 14 + bob, 4, 14, '#FBBF24');
        // Foreground floating stone terrace
        pxRect(ctx, 0, 110, 148, 24, '#94A3B8');
        pxRect(ctx, 0, 107, 148, 4, '#14B8A6');
        drawPixelVesper(ctx, 50, 107, t, effectiveTone);
        drawPixelHero(ctx, 82, 107, t, heroClass, heroGender);
        drawPixelAlly(ctx, 114, 107, '#57534E', '#F59E0B', '#78350F');
        // Rising golden motes
        for (let m = 0; m < 14; m++) {
          const mx = 164 + ((m * 15) % 120);
          const my = 114 - ((Math.floor(t * 24) + m * 12) % 92);
          pxRect(ctx, mx, my, 2, 2, '#FEF08A');
        }
      } else if (v === 'stormtalon_rock') {
        // Jagged pirate pinnacle fortified with ballista towers, tattered crimson sails & grapple ropes
        pxRect(ctx, 0, 0, PW, 68, '#111827');
        pxRect(ctx, 0, 68, PW, 44, '#312E81');
        // Lightning flash in storm clouds
        if (Math.floor(t * 5) % 5 === 0) {
          pxRect(ctx, 258, 0, 2, 92, '#E0F2FE');
        }
        // Jagged floating rock spire
        pxRect(ctx, 166, 48, 128, 66, '#27272A');
        pxRect(ctx, 184, 24, 34, 40, '#3F3F46');
        pxRect(ctx, 242, 30, 32, 36, '#3F3F46');
        // Pirate grapple towers & crimson banners
        pxRect(ctx, 198, 8, 4, 20, '#78350F');
        pxRect(ctx, 202, 10, 16, 12, '#DC2626');
        pxRect(ctx, 174, 44, 16, 4, '#92400E'); // ballista arm
        // Moored corsair skiff
        pxRect(ctx, 138, 64, 28, 8, '#451A03');
        pxRect(ctx, 148, 46, 2, 18, '#292524');
        pxRect(ctx, 150, 48, 12, 12, '#991B1B');
        // Boarding plank deck
        pxRect(ctx, 0, 112, PW, 68, '#1C1917');
        pxRect(ctx, 0, 109, PW, 4, '#78350F');
        drawPixelEnemy(ctx, 214, 109, '#450A0A', '#F43F5E', true);
        drawPixelVesper(ctx, 52, 109, t, effectiveTone);
        drawPixelHero(ctx, 84, 109, t, heroClass, heroGender);
      } else if (v === 'cloudspire_citadel') {
        // Spinning brass astrolabe rings & marble sky-citadel nave in storm-blue twilight
        pxRect(ctx, 0, 0, PW, 62, '#091A30');
        pxRect(ctx, 0, 62, PW, 44, '#0E3A5F');
        pxRect(ctx, 0, 106, PW, 74, '#1E293B');
        pxRect(ctx, 0, 102, PW, 4, '#38BDF8');
        // Flanking marble buttresses
        pxRect(ctx, 28, 52, 22, 50, '#CBD5E1');
        pxRect(ctx, 270, 52, 22, 50, '#CBD5E1');
        // Alabaster cathedral & gilded dome
        pxRect(ctx, 104, 26, 112, 76, '#E2E8F0');
        pxRect(ctx, 130, 10, 60, 18, '#FBBF24');
        pxRect(ctx, 154, 2, 12, 10, '#38BDF8');
        for (let wx = 122; wx <= 190; wx += 22) {
          pxRect(ctx, wx, 42, 8, 18, '#0284C7');
        }
        const ringOff = Math.floor(Math.sin(t * 2.2) * 3);
        pxRect(ctx, 88, 48 + ringOff, 144, 3, '#FBBF24');
        pxRect(ctx, 98, 62 - ringOff, 124, 2, '#7DD3FC');
        drawPixelEnemy(ctx, 218, 102, '#1E3A8A', '#7DD3FC', true);
        drawPixelVesper(ctx, 54, 102, t, effectiveTone);
        drawPixelHero(ctx, 88, 102, t, heroClass, heroGender);
      } else if (v === 'cloudspire_dawn') {
        // Liberated Cloudspire Citadel bathed in radiant cerulean-gold sunlight as fog breaks
        pxRect(ctx, 0, 0, PW, 48, '#0284C7');
        pxRect(ctx, 0, 48, PW, 44, '#38BDF8');
        pxRect(ctx, 0, 92, PW, 16, '#FDE68A');
        // Breaking eastern fog bank receding right
        pxRect(ctx, 248, 36, 72, 64, 'rgba(241,245,249,0.25)');
        // Radiant golden astrolabe citadel
        pxRect(ctx, 108, 28, 104, 74, '#F8FAFC');
        pxRect(ctx, 132, 12, 56, 18, '#FACC15');
        pxRect(ctx, 154, 4, 12, 10, '#FEF9C3');
        pxRect(ctx, 88, 52, 144, 3, '#FBBF24');
        pxRect(ctx, 100, 64, 120, 2, '#FDE047');
        pxRect(ctx, 0, 106, PW, 74, '#334155');
        pxRect(ctx, 0, 102, PW, 4, '#FBBF24');
        drawPixelVesper(ctx, 56, 102, t, effectiveTone);
        drawPixelHero(ctx, 90, 102, t, heroClass, heroGender);
        drawPixelAlly(ctx, 124, 102, '#0F172A', '#38BDF8', '#E2E8F0');
        // Falling gold sparkles
        for (let g = 0; g < 16; g++) {
          const gx = 60 + ((g * 19) % 210);
          const gy = (g * 17 + Math.floor(t * 16)) % 98;
          pxRect(ctx, gx, gy, 2, 2, '#FEF08A');
        }
      } else if (v === 'halcyon_crown') {
        // High-altitude sunlit marble garden ringed by floating brass star-arcs & wind blossoms
        pxRect(ctx, 0, 0, PW, 54, '#0369A1');
        pxRect(ctx, 0, 54, PW, 56, '#38BDF8');
        // Floating golden star-arcs arching overhead
        pxRect(ctx, 64, 24, 192, 3, '#FBBF24');
        pxRect(ctx, 92, 14, 136, 2, '#FEF08A');
        // White-gold obelisks framing garden terrace
        pxRect(ctx, 36, 48, 12, 60, '#F8FAFC');
        pxRect(ctx, 38, 40, 8, 8, '#FBBF24');
        pxRect(ctx, 272, 42, 14, 66, '#F8FAFC');
        pxRect(ctx, 275, 34, 8, 8, '#FBBF24');
        // Marble terrace & turquoise reflection pool
        pxRect(ctx, 0, 108, PW, 72, '#E2E8F0');
        pxRect(ctx, 0, 105, PW, 4, '#FBBF24');
        pxRect(ctx, 118, 122, 86, 12, '#0EA5E9');
        drawPixelEnemy(ctx, 212, 105, '#1E3A8A', '#FDE047', true);
        drawPixelVesper(ctx, 54, 105, t, effectiveTone);
        drawPixelHero(ctx, 88, 105, t, heroClass, heroGender);
        drawPixelAlly(ctx, 122, 105, '#57534E', '#F59E0B', '#78350F');
        // Drifting pale blossom petals
        for (let p = 0; p < 16; p++) {
          const px = (p * 27 + Math.floor(t * 28)) % PW;
          const py = 26 + ((p * 19 + Math.floor(t * 14)) % 82);
          pxRect(ctx, px, py, 2, 1, p % 2 ? '#FFFFFF' : '#FBCFE8');
        }
      } else if (v === 'solaris_citadel') {
        // Sunlit golden marble domes & radiant dawn horizon
        pxRect(ctx, 0, 0, PW, 54, '#1E1B4B');
        pxRect(ctx, 0, 54, PW, 36, '#92400E');
        pxRect(ctx, 0, 90, PW, 18, '#F59E0B');
        pxRect(ctx, 134, 34, 52, 52, '#FDE047');
        pxRect(ctx, 148, 48, 24, 24, '#FEF9C3');
        // Twin domed Solaris flanking towers
        pxRect(ctx, 48, 50, 44, 56, '#E2E8F0');
        pxRect(ctx, 56, 36, 28, 14, '#F59E0B');
        pxRect(ctx, 226, 46, 48, 60, '#E2E8F0');
        pxRect(ctx, 234, 32, 32, 14, '#F59E0B');
        pxRect(ctx, 0, 108, PW, 72, '#1E293B');
        pxRect(ctx, 0, 105, PW, 4, '#FDE68A');
        pxRect(ctx, 22, 48, 12, 58, '#F8FAFC');
        pxRect(ctx, 286, 48, 12, 58, '#F8FAFC');
        drawPixelEnemy(ctx, 214, 105, '#78350F', '#FDE047', true);
        drawPixelVesper(ctx, 54, 105, t, effectiveTone);
        drawPixelHero(ctx, 88, 105, t, heroClass, heroGender);
        drawPixelAlly(ctx, 122, 105, '#475569', '#FBBF24', '#CBD5E1');
      } else if (v === 'tempest_eyrie') {
        // High jagged storm-peak inside swirling cyclone with twin lightning pylons
        pxRect(ctx, 0, 0, PW, 68, '#090D24');
        pxRect(ctx, 0, 68, PW, 44, '#1E1B4B');
        // Twin glowing lightning pylons arcing energy
        pxRect(ctx, 178, 34, 10, 76, '#334155');
        pxRect(ctx, 248, 34, 10, 76, '#334155');
        pxRect(ctx, 179, 26, 8, 10, '#38BDF8');
        pxRect(ctx, 249, 26, 8, 10, '#C084FC');
        const arc = Math.floor(t * 10) % 2 === 0;
        pxRect(ctx, 187, arc ? 28 : 34, 62, 2, '#E0F2FE');
        pxRect(ctx, 187, arc ? 32 : 28, 62, 2, '#C084FC');
        // Storm-peak crag platform
        pxRect(ctx, 0, 110, PW, 70, '#0F172A');
        pxRect(ctx, 0, 107, PW, 4, '#7DD3FC');
        drawPixelEnemy(ctx, 214, 107, '#1E1B4B', '#38BDF8', true);
        drawPixelVesper(ctx, 52, 107, t, effectiveTone);
        drawPixelHero(ctx, 86, 107, t, heroClass, heroGender);
        // Slanting gale rain streaks
        for (let r = 0; r < 32; r++) {
          const rx = (r * 25 + Math.floor(t * 140)) % PW;
          const ry = (r * 17 + Math.floor(t * 120)) % 130;
          pxRect(ctx, rx, ry, 5, 1, 'rgba(186,230,253,0.45)');
        }
      } else if (v === 'tempest_armada') {
        // Massive floating iron-and-violet dreadnought fortress flagship & escort war-galleons
        pxRect(ctx, 0, 0, PW, 74, '#0F0A1A');
        pxRect(ctx, 0, 74, PW, 44, '#2E1065');
        // Dreadnought main hull in upper sky
        const sway = Math.round(Math.sin(t * 1.6) * 2);
        pxRect(ctx, 132, 34 + sway, 152, 32, '#1E1B4B');
        pxRect(ctx, 118, 44 + sway, 20, 16, '#3B0764'); // armored prow
        // Glowing broadside gun-ports
        for (let gp = 148; gp <= 264; gp += 18) {
          pxRect(ctx, gp, 50 + sway, 6, 4, '#F59E0B');
        }
        // Conning tower & purple beacon spire
        pxRect(ctx, 204, 14 + sway, 32, 22, '#0F172A');
        pxRect(ctx, 216, 4 + sway, 6, 10, '#E879F9');
        // Smaller escort sky-galleon left
        pxRect(ctx, 42, 46 - sway, 46, 12, '#27272A');
        pxRect(ctx, 62, 26 - sway, 3, 20, '#0F172A');
        pxRect(ctx, 65, 28 - sway, 14, 14, '#7E22CE');
        // Boarding ramp deck
        pxRect(ctx, 0, 112, PW, 68, '#1E293B');
        pxRect(ctx, 0, 109, PW, 4, '#A855F7');
        drawPixelEnemy(ctx, 216, 109, '#3B0764', '#F43F5E', true);
        drawPixelVesper(ctx, 50, 109, t, effectiveTone);
        drawPixelHero(ctx, 84, 109, t, heroClass, heroGender);
        drawPixelAlly(ctx, 116, 109, '#292524', '#0EA5E9', '#451A03');
      } else if (v === 'zephyria_crown') {
        // Shattered reef-ringed Fallen Crown beneath swirling lightning storm rings
        pxRect(ctx, 0, 0, PW, 74, '#090F22');
        pxRect(ctx, 0, 74, PW, 42, '#312E81');
        const bolt = Math.floor(t * 6) % 4 === 0;
        if (bolt) {
          pxRect(ctx, 168, 0, 3, 108, '#E0F2FE');
          pxRect(ctx, 248, 0, 2, 108, '#C084FC');
        }
        pxRect(ctx, 54, 22, 212, 3, '#7DD3FC');
        pxRect(ctx, 82, 38, 156, 2, '#C084FC');
        // Fallen Crown broken marble arches in foaming sea
        pxRect(ctx, 186, 68, 14, 42, '#475569');
        pxRect(ctx, 242, 62, 16, 48, '#475569');
        pxRect(ctx, 0, 118, PW, 62, '#082F49');
        pxRect(ctx, 0, 110, PW, 10, '#334155');
        pxRect(ctx, 18, 107, PW - 36, 3, '#94A3B8');
        drawPixelEnemy(ctx, 212, 110, '#0C4A6E', '#C084FC', true);
        drawPixelVesper(ctx, 52, 110, t, effectiveTone);
        drawPixelHero(ctx, 86, 110, t, heroClass, heroGender);
        drawPixelAlly(ctx, 120, 110, '#1E293B', '#38BDF8', '#E2E8F0');
      } else if (v === 'aetheris_clear_skies') {
        // Panoramic liberated sky-archipelago at sunlit golden noon with ember-horizon tease SW
        pxRect(ctx, 0, 0, PW, 46, '#0284C7');
        pxRect(ctx, 0, 46, PW, 42, '#38BDF8');
        pxRect(ctx, 0, 88, PW, 26, '#BAE6FD');
        // Warm golden sunbeams pouring diagonally
        ctx.fillStyle = 'rgba(254,249,195,0.16)';
        ctx.beginPath();
        ctx.moveTo(110, 0);
        ctx.lineTo(190, 0);
        ctx.lineTo(290, 120);
        ctx.lineTo(150, 120);
        ctx.closePath();
        ctx.fill();
        // Distant ember-glow horizon far on lower-left (Pyrothar tease)
        pxRect(ctx, 0, 96, 62, 10, '#F97316');
        // Three floating liberated islands with lit gold signal braziers
        const islands = [
          { x: 158, y: 54, w: 48 },
          { x: 222, y: 38, w: 58 },
          { x: 266, y: 74, w: 42 },
        ];
        const glow = Math.floor(t * 4) % 2 === 0;
        islands.forEach((is) => {
          pxRect(ctx, is.x, is.y, is.w, 8, '#4ADE80');
          pxRect(ctx, is.x + 8, is.y + 8, is.w - 16, 8, '#64748B');
          pxRect(ctx, is.x + is.w / 2 - 2, is.y - 6, 4, 6, glow ? '#FEF08A' : '#F59E0B');
        });
        pxRect(ctx, 0, 112, PW, 68, '#F0F9FF');
        pxRect(ctx, 0, 106, 152, 24, '#94A3B8');
        pxRect(ctx, 0, 103, 152, 4, '#FBBF24');
        drawPixelVesper(ctx, 52, 103, t, effectiveTone);
        drawPixelHero(ctx, 84, 103, t, heroClass, heroGender);
        drawPixelAlly(ctx, 116, 103, '#292524', '#0EA5E9', '#451A03');
      } else {
        // 'storm_wall' — Dawn over Valenport / Parted Storm to Terravora
        pxRect(ctx, 0, 116, PW, 64, '#0B1D3A');
        // Distant red sandstone cliffs on right
        pxRect(ctx, 210, 82, 110, 38, '#7C2D12');
        pxRect(ctx, 232, 68, 42, 16, '#B45309');
        // Expedition ship at Valenport pier
        pxRect(ctx, 0, 102, 154, 78, '#334155');
        pxRect(ctx, 134, 88, 46, 22, '#78350F');
        pxRect(ctx, 154, 52, 3, 36, '#451A03');
        pxRect(ctx, 157, 56, 16, 22, '#F8FAFC');
        drawPixelVesper(ctx, 52, 102, t, effectiveTone);
        drawPixelHero(ctx, 78, 102, t, heroClass, heroGender);
        drawPixelAlly(ctx, 104, 102, '#1E3A5F', '#FBBF24', '#CBD5E1');
      }

      // Flash FX Overlay
      if ((activeFx === 'flash_violet' || activeFx === 'flash_white') && fxAge < 0.25) {
        ctx.fillStyle =
          activeFx === 'flash_violet'
            ? `rgba(216,180,254,${0.65 * (1 - fxAge / 0.25)})`
            : `rgba(255,255,255,${0.65 * (1 - fxAge / 0.25)})`;
        ctx.fillRect(0, 0, PW, PH);
      }

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [beat.id, beat.lanternTone, beat.vignette, heroClass, heroGender, paused, shotIndex, activeFx]);

  return (
    <div className="relative w-full h-full bg-[#05070C] overflow-hidden select-none flex items-center justify-center">
      <canvas
        ref={canvasRef}
        width={PW}
        height={PH}
        className="w-full h-full block pixelated object-contain"
        style={{ imageRendering: 'pixelated' }}
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#070A12] via-[#070A12]/40 to-transparent" />
    </div>
  );
};
