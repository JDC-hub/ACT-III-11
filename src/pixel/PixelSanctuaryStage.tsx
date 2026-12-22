import React, { useEffect, useRef } from 'react';

interface PixelSanctuaryStageProps {
  mode: 'prayer' | 'special_prayer' | 'familiar' | 'chest';
  burstSignal?: number;
  className?: string;
}

const W = 280;
const H = 128;
const INK = '#0B0E14';

function px(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  col: string
) {
  ctx.fillStyle = col;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function ellipse(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  col: string
) {
  ctx.fillStyle = col;
  for (let dy = -ry; dy <= ry; dy++) {
    const span = Math.round(rx * Math.sqrt(Math.max(0, 1 - (dy * dy) / (ry * ry || 1))));
    if (span > 0) {
      ctx.fillRect(Math.round(cx - span), Math.round(cy + dy), span * 2, 1);
    }
  }
}

export const PixelSanctuaryStage: React.FC<PixelSanctuaryStageProps> = React.memo(({
  mode,
  burstSignal = 0,
  className = '',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const burstRef = useRef(0);

  useEffect(() => {
    if (burstSignal > 0) {
      burstRef.current = 1.0;
    }
  }, [burstSignal]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Pre-render static hall / grove / vault architecture once per mode
    const bgCanvas = document.createElement('canvas');
    bgCanvas.width = W;
    bgCanvas.height = H;
    const bctx = bgCanvas.getContext('2d');
    if (bctx) {
      bctx.imageSmoothingEnabled = false;
      if (mode === 'prayer') {
        px(bctx, 0, 0, W, 32, '#0F172A');
        px(bctx, 0, 32, W, 32, '#172542');
        px(bctx, 0, 64, W, 34, '#1E2F54');

        ellipse(bctx, 140, 48, 34, 34, INK);
        ellipse(bctx, 140, 48, 31, 31, '#1E3A8A');
        ellipse(bctx, 140, 48, 23, 23, '#0284C7');
        ellipse(bctx, 140, 48, 13, 13, '#38BDF8');
        px(bctx, 139, 17, 2, 62, '#0F172A');
        px(bctx, 109, 47, 62, 2, '#0F172A');

        px(bctx, 0, 96, W, 32, '#1E293B');
        for (let tx = 0; tx < W; tx += 16) {
          px(bctx, tx, 96, 15, 1, '#334155');
          px(bctx, tx + ((tx / 16) % 2) * 8, 96, 1, 32, '#0F172A');
        }
        px(bctx, 56, 98, 168, 16, INK);
        px(bctx, 58, 100, 164, 12, '#94A3B8');
        px(bctx, 74, 92, 132, 10, INK);
        px(bctx, 76, 94, 128, 7, '#CBD5E1');
        ellipse(bctx, 140, 106, 48, 7, '#0369A1');

        [24, 62, 210, 248].forEach((cx) => {
          px(bctx, cx, 14, 10, 84, INK);
          px(bctx, cx + 1, 15, 8, 82, '#E2E8F0');
          px(bctx, cx + 2, 15, 2, 82, '#F8FAFC');
          px(bctx, cx + 6, 15, 2, 82, '#94A3B8');
          px(bctx, cx - 2, 12, 14, 4, '#CBD5E1');
          px(bctx, cx - 2, 95, 14, 4, '#94A3B8');
        });

        px(bctx, 122, 78, 36, 18, INK);
        px(bctx, 124, 80, 32, 14, '#CBD5E1');
        px(bctx, 134, 83, 12, 8, '#FBBF24');
        px(bctx, 104, 44, 24, 18, INK);
        px(bctx, 106, 46, 20, 14, '#F1F5F9');
        px(bctx, 108, 48, 14, 6, '#FFFFFF');
        px(bctx, 152, 44, 24, 18, INK);
        px(bctx, 154, 46, 20, 14, '#F1F5F9');
        px(bctx, 158, 48, 14, 6, '#FFFFFF');
        px(bctx, 130, 38, 20, 42, INK);
        px(bctx, 132, 40, 16, 38, '#F8FAFC');
        px(bctx, 138, 42, 4, 34, '#CBD5E1');
        px(bctx, 134, 26, 12, 13, INK);
        px(bctx, 135, 27, 10, 11, '#F1F5F9');
        px(bctx, 137, 26, 6, 2, '#FBBF24');

        [90, 182].forEach((bx) => {
          px(bctx, bx, 82, 10, 14, INK);
          px(bctx, bx + 1, 83, 8, 11, '#B45309');
          px(bctx, bx - 1, 80, 12, 4, '#FBBF24');
        });
      } else if (mode === 'special_prayer') {
        // Grand Imperial Red & Gold Sanctuary Hall
        px(bctx, 0, 0, W, 30, '#1B070A');
        px(bctx, 0, 30, W, 32, '#340B11');
        px(bctx, 0, 62, W, 36, '#4A1118');
        // Vertical gothic wainscoting trim
        for (let wx = 0; wx < W; wx += 20) {
          px(bctx, wx, 0, 1, 96, '#2A080D');
          px(bctx, wx + 1, 62, 1, 34, '#6B1721');
        }
        // Upper gold cornice
        px(bctx, 0, 8, W, 3, INK);
        px(bctx, 0, 9, W, 2, '#D97706');
        px(bctx, 0, 11, W, 1, '#FDE047');

        // Radiant Crimson & Gold Sunburst Rose Window
        ellipse(bctx, 140, 48, 39, 39, INK);
        ellipse(bctx, 140, 48, 37, 37, '#F59E0B');
        ellipse(bctx, 140, 48, 34, 34, '#7F1D1D');
        ellipse(bctx, 140, 48, 26, 26, '#B91C1C');
        ellipse(bctx, 140, 48, 17, 17, '#F59E0B');
        ellipse(bctx, 140, 48, 10, 10, '#FEF08A');
        // Golden rose spokes
        px(bctx, 139, 12, 2, 72, '#FBBF24');
        px(bctx, 104, 47, 72, 2, '#FBBF24');
        for (let d = -24; d <= 24; d += 2) {
          px(bctx, 140 + d, 48 + d, 2, 2, '#D97706');
          px(bctx, 140 + d, 48 - d, 2, 2, '#D97706');
        }
        ellipse(bctx, 140, 48, 6, 6, '#FFFBEB');

        // Hanging imperial crimson banners with gold swallowtail trim
        [44, 224].forEach((bx) => {
          px(bctx, bx - 1, 12, 16, 46, INK);
          px(bctx, bx, 13, 14, 42, '#991B1B');
          px(bctx, bx + 2, 13, 10, 38, '#B91C1C');
          px(bctx, bx + 1, 13, 1, 40, '#FBBF24');
          px(bctx, bx + 12, 13, 1, 40, '#FBBF24');
          // Gold diamond emblem on banner
          px(bctx, bx + 6, 24, 2, 10, '#FDE047');
          px(bctx, bx + 4, 28, 6, 2, '#FDE047');
          // Banner gold tassel bottom
          px(bctx, bx, 53, 14, 2, '#F59E0B');
        });

        // Obsidian & gold-inlaid marble floor
        px(bctx, 0, 96, W, 32, '#24090D');
        for (let tx = 0; tx < W; tx += 16) {
          px(bctx, tx, 96, 15, 1, '#78350F');
          px(bctx, tx + ((tx / 16) % 2) * 8, 96, 1, 32, '#140407');
        }
        // Royal crimson carpet runner leading to dais
        px(bctx, 104, 112, 72, 16, INK);
        px(bctx, 106, 112, 68, 16, '#991B1B');
        px(bctx, 110, 112, 60, 16, '#B91C1C');
        px(bctx, 108, 112, 2, 16, '#FBBF24');
        px(bctx, 170, 112, 2, 16, '#FBBF24');

        // Grand two-tier gilded dais
        px(bctx, 48, 98, 184, 16, INK);
        px(bctx, 50, 100, 180, 12, '#7F1D1D');
        px(bctx, 50, 100, 180, 2, '#FDE047');
        px(bctx, 50, 110, 180, 2, '#D97706');
        px(bctx, 68, 91, 144, 10, INK);
        px(bctx, 70, 93, 140, 7, '#F59E0B');
        px(bctx, 70, 93, 140, 2, '#FEF08A');
        ellipse(bctx, 140, 106, 52, 7, '#991B1B');
        ellipse(bctx, 140, 106, 46, 5, '#D97706');

        // Four gilded marble & crimson-fluted pillars
        [18, 64, 206, 252].forEach((cx) => {
          px(bctx, cx, 13, 12, 85, INK);
          px(bctx, cx + 1, 14, 10, 83, '#7F1D1D');
          px(bctx, cx + 2, 14, 2, 83, '#FBBF24');
          px(bctx, cx + 5, 14, 2, 83, '#DC2626');
          px(bctx, cx + 8, 14, 2, 83, '#B45309');
          // Ornate gold capital & base
          px(bctx, cx - 3, 11, 18, 5, INK);
          px(bctx, cx - 2, 12, 16, 3, '#FBBF24');
          px(bctx, cx, 12, 12, 1, '#FEF08A');
          px(bctx, cx - 3, 94, 18, 5, INK);
          px(bctx, cx - 2, 95, 16, 3, '#D97706');
        });

        // Grand gilded winged shrine pedestal
        px(bctx, 118, 76, 44, 19, INK);
        px(bctx, 120, 78, 40, 15, '#7F1D1D');
        px(bctx, 120, 78, 40, 2, '#FDE047');
        px(bctx, 132, 81, 16, 9, '#F59E0B');
        px(bctx, 135, 83, 10, 5, '#FEF08A');
        // Sweeping gold wing sconces
        px(bctx, 94, 41, 34, 20, INK);
        px(bctx, 96, 43, 30, 16, '#F59E0B');
        px(bctx, 99, 45, 22, 9, '#FEF08A');
        px(bctx, 100, 54, 20, 3, '#B91C1C');
        px(bctx, 152, 41, 34, 20, INK);
        px(bctx, 154, 43, 30, 16, '#F59E0B');
        px(bctx, 159, 45, 22, 9, '#FEF08A');
        px(bctx, 160, 54, 20, 3, '#B91C1C');
        // Central sovereign obelisk relic
        px(bctx, 128, 35, 24, 43, INK);
        px(bctx, 130, 37, 20, 39, '#FEF3C7');
        px(bctx, 132, 37, 6, 39, '#FBBF24');
        px(bctx, 142, 37, 6, 39, '#D97706');
        px(bctx, 138, 40, 4, 30, '#DC2626');
        px(bctx, 133, 24, 14, 12, INK);
        px(bctx, 134, 25, 12, 10, '#F59E0B');
        px(bctx, 137, 27, 6, 6, '#EF4444');

        // Four imperial crimson & gold braziers
        [76, 98, 174, 196].forEach((bx) => {
          px(bctx, bx, 81, 10, 14, INK);
          px(bctx, bx + 1, 82, 8, 11, '#7F1D1D');
          px(bctx, bx + 3, 82, 4, 11, '#B45309');
          px(bctx, bx - 1, 79, 12, 4, '#FBBF24');
        });
      } else if (mode === 'familiar') {
        px(bctx, 0, 0, W, 38, '#0D1F1E');
        px(bctx, 0, 38, W, 38, '#132D27');
        px(bctx, 0, 76, W, 52, '#1A3E2F');

        ellipse(bctx, 232, 22, 9, 9, '#FEF9C3');
        ellipse(bctx, 235, 20, 8, 8, '#0D1F1E');
        for (let x = 0; x < W; x += 4) {
          const ridge = Math.round(52 + Math.sin(x * 0.08) * 6 + Math.cos(x * 0.21) * 4);
          px(bctx, x, ridge, 4, 80 - ridge, '#112921');
        }

        px(bctx, 42, 16, 196, 12, INK);
        px(bctx, 44, 18, 192, 8, '#5C3A21');
        px(bctx, 38, 10, 204, 8, '#2D6A46');
        px(bctx, 46, 8, 188, 5, '#458F5F');
        [52, 220].forEach((pxX) => {
          px(bctx, pxX, 26, 8, 66, INK);
          px(bctx, pxX + 1, 27, 6, 64, '#784E2D');
          px(bctx, pxX + (pxX < 140 ? 12 : -14), 28, 2, 12, '#1E293B');
          px(bctx, pxX + (pxX < 140 ? 10 : -16), 40, 6, 8, INK);
          px(bctx, pxX + (pxX < 140 ? 11 : -15), 41, 4, 6, '#FDE047');
        });

        ellipse(bctx, 140, 104, 72, 18, '#0B1914');
        ellipse(bctx, 140, 98, 56, 14, INK);
        ellipse(bctx, 140, 97, 53, 12, '#475569');
        ellipse(bctx, 140, 94, 44, 10, '#3F7D4C');
      } else {
        px(bctx, 0, 0, W, 38, '#1A110B');
        px(bctx, 0, 38, W, 46, '#281A12');
        px(bctx, 0, 84, W, 44, '#362317');

        ellipse(bctx, 72, 66, 28, 30, INK);
        ellipse(bctx, 72, 66, 24, 26, '#475569');
        ellipse(bctx, 72, 72, 16, 18, '#0F172A');

        px(bctx, 110, 96, 108, 18, INK);
        px(bctx, 112, 98, 104, 14, '#7F1D1D');
        px(bctx, 118, 94, 92, 6, '#B91C1C');
      }
    }

    let raf = 0;
    let disposed = false;
    let lastTs = performance.now();
    let lastDrawTs = -1;
    let elapsed = 0;

    const motes = Array.from({ length: 24 }, (_, i) => ({
      x: (i * 23 + 17) % (W - 24) + 12,
      y: (i * 19 + 11) % (H - 30) + 14,
      speed: 7 + (i % 5) * 3,
      phase: i * 0.9,
    }));

    const render = (now: number) => {
      if (disposed || document.hidden) return;
      if (lastDrawTs >= 0 && now - lastDrawTs < 64) {
        raf = requestAnimationFrame(render);
        return;
      }
      lastDrawTs = now;

      const dt = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;
      elapsed += dt;
      if (burstRef.current > 0) {
        burstRef.current = Math.max(0, burstRef.current - dt * 1.1);
      }

      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(bgCanvas, 0, 0);

      if (mode === 'prayer') {
        ellipse(ctx, 140, 106, 40, 5, burstRef.current > 0 ? '#FEF08A' : '#38BDF8');
        for (let r = 0; r < 8; r++) {
          const rx = Math.round(70 + ((r * 21 + elapsed * 14) % 136));
          const ry = 102 + (r % 2) * 16;
          ctx.globalAlpha = 0.25 + 0.35 * Math.sin(elapsed * 2.2 + r);
          px(ctx, rx, ry, 5, 1, '#7DD3FC');
        }
        ctx.globalAlpha = 1;

        const haloY = Math.round(16 + Math.sin(elapsed * 2.2) * 2);
        px(ctx, 130, haloY, 20, 6, INK);
        px(ctx, 132, haloY + 1, 16, 4, '#FBBF24');
        px(ctx, 135, haloY + 2, 10, 2, '#FEF08A');

        [90, 182].forEach((bx, idx) => {
          const flick = Math.sin(elapsed * 9 + idx * 2) > 0 ? 1 : 0;
          px(ctx, bx + 2, 72 - flick, 6, 8 + flick, '#EA580C');
          px(ctx, bx + 3, 74 - flick, 4, 6, '#FDE047');
        });

        const boost = 1 + burstRef.current * 2.4;
        motes.forEach((m, i) => {
          const my = (m.y - elapsed * m.speed * boost + H * 10) % (H - 12);
          const mx = m.x + Math.round(Math.sin(elapsed * 2 + m.phase) * 3);
          const alpha =
            burstRef.current > 0
              ? 0.9
              : 0.45 + 0.4 * Math.sin(elapsed * 3 + m.phase);
          ctx.globalAlpha = Math.max(0.1, Math.min(1, alpha));
          px(
            ctx,
            mx,
            my,
            burstRef.current > 0.3 && i % 2 === 0 ? 2 : 1,
            burstRef.current > 0.3 && i % 2 === 0 ? 2 : 1,
            i % 3 === 0 ? '#FEF08A' : '#7DD3FC'
          );
        });
        ctx.globalAlpha = 1;
      } else if (mode === 'special_prayer') {
        // Pulsing crimson-gold sanctum sigil on floor
        ellipse(ctx, 140, 106, 40, 5, burstRef.current > 0 ? '#FFFBEB' : '#FBBF24');
        for (let r = 0; r < 10; r++) {
          const rx = Math.round(62 + ((r * 19 + elapsed * 18) % 152));
          const ry = 102 + (r % 2) * 14;
          ctx.globalAlpha = 0.3 + 0.4 * Math.sin(elapsed * 2.8 + r);
          px(ctx, rx, ry, 6, 1, r % 2 === 0 ? '#FEF08A' : '#F87171');
        }
        ctx.globalAlpha = 1;

        // Hovering imperial crown halo above altar
        const crownY = Math.round(13 + Math.sin(elapsed * 2.4) * 2);
        px(ctx, 126, crownY, 28, 8, INK);
        px(ctx, 128, crownY + 2, 24, 5, '#F59E0B');
        px(ctx, 128, crownY + 1, 5, 3, '#FEF08A');
        px(ctx, 137, crownY, 6, 4, '#FEF08A');
        px(ctx, 147, crownY + 1, 5, 3, '#FEF08A');
        px(ctx, 138, crownY + 3, 4, 3, '#EF4444');

        // Four roaring amber-crimson braziers
        [76, 98, 174, 196].forEach((bx, idx) => {
          const flick = Math.sin(elapsed * 11 + idx * 1.7) > 0 ? 2 : 0;
          px(ctx, bx + 1, 70 - flick, 8, 9 + flick, '#DC2626');
          px(ctx, bx + 2, 72 - flick, 6, 7 + flick, '#F97316');
          px(ctx, bx + 3, 74 - flick, 4, 5, '#FEF08A');
        });

        // Rising golden embers & ruby sparkles
        const boost = 1 + burstRef.current * 2.8;
        motes.forEach((m, i) => {
          const my = (m.y - elapsed * m.speed * boost + H * 10) % (H - 12);
          const mx = m.x + Math.round(Math.sin(elapsed * 2.6 + m.phase) * 3.5);
          const alpha =
            burstRef.current > 0
              ? 0.95
              : 0.5 + 0.45 * Math.sin(elapsed * 3.4 + m.phase);
          ctx.globalAlpha = Math.max(0.15, Math.min(1, alpha));
          px(
            ctx,
            mx,
            my,
            burstRef.current > 0.25 || i % 4 === 0 ? 2 : 1,
            burstRef.current > 0.25 || i % 4 === 0 ? 2 : 1,
            i % 3 === 0 ? '#FEF08A' : i % 3 === 1 ? '#F59E0B' : '#F87171'
          );
        });
        ctx.globalAlpha = 1;
      } else if (mode === 'familiar') {
        ellipse(ctx, 140, 93, 36, 7, burstRef.current > 0 ? '#86EFAC' : '#5C3A21');

        const eggs = [
          { x: 102, base: '#38BDF8', hi: '#E0F2FE', shade: '#0284C7', scale: 1 },
          { x: 140, base: '#FBBF24', hi: '#FEF9C3', shade: '#D97706', scale: 1.15 },
          { x: 178, base: '#F472B6', hi: '#FCE7F3', shade: '#DB2777', scale: 1 },
        ];
        eggs.forEach((eg, idx) => {
          const isBursting = burstRef.current > 0;
          const shakeX = isBursting ? Math.round(Math.sin(elapsed * 32 + idx * 1.9) * 2) : 0;
          const bounce = isBursting ? Math.abs(Math.sin(elapsed * 18 + idx)) * 4 : 0;
          const ex = eg.x + shakeX;
          const ey = Math.round(77 + Math.sin(elapsed * 2.1 + idx * 1.4) * 2.5 - bounce);
          const rx = Math.round(9 * eg.scale);
          const ry = Math.round(12 * eg.scale);
          ellipse(ctx, ex, 93, rx, 3, 'rgba(0,0,0,0.38)');
          ellipse(ctx, ex, ey, rx + 1, ry + 1, INK);
          ellipse(ctx, ex, ey, rx, ry, eg.base);
          ellipse(ctx, ex + 2, ey + 2, Math.max(2, rx - 3), Math.max(3, ry - 4), eg.shade);
          px(ctx, ex - 4, ey - 5, 3, 4, eg.hi);
          px(ctx, ex - 1, ey + 1, 2, 2, eg.hi);
          if (isBursting) {
            px(ctx, ex - 2, ey - 2, 2, 2, INK);
            px(ctx, ex, ey, 2, 2, '#FFFFFF');
            px(ctx, ex + 2, ey + 2, 2, 2, INK);
            px(ctx, ex - 3, ey, 2, 2, '#FEF08A');
            px(ctx, ex + 1, ey - 1, 2, 2, '#FEF08A');
          }
        });

        const famBoost = 1 + burstRef.current * 2.5;
        motes.forEach((m, i) => {
          const mx = (m.x + Math.sin(elapsed * 0.8 * famBoost + m.phase) * 8 + W) % W;
          const my = (m.y + Math.cos(elapsed * 1.1 * famBoost + m.phase) * 5 + H) % (H - 8);
          ctx.globalAlpha = burstRef.current > 0 ? 0.95 : 0.35 + 0.55 * Math.sin(elapsed * 2.6 + m.phase);
          px(
            ctx,
            mx,
            my,
            burstRef.current > 0.2 ? 2 : 1,
            burstRef.current > 0.2 ? 2 : 1,
            i % 2 === 0 ? '#6EE7B7' : '#FDE047'
          );
        });
        ctx.globalAlpha = 1;
      } else {
        const fireH = Math.round(Math.sin(elapsed * 10) * 2);
        ellipse(ctx, 72, 82, 11, 6, '#EA580C');
        ellipse(ctx, 72, 77 - fireH, 7, 7 + fireH, '#F97316');
        ellipse(ctx, 72, 78 - fireH, 4, 5, '#FEF08A');

        const chestBounce = burstRef.current > 0 ? Math.abs(Math.sin(elapsed * 20)) * 5 : 0;
        const cy = Math.round(62 - chestBounce);
        px(ctx, 134, cy, 60, 36, INK);
        px(ctx, 136, cy + 2, 56, 32, '#92400E');
        px(ctx, 136, cy + 2, 56, 12, '#B45309');
        px(ctx, 134, cy + 13, 60, 4, '#FBBF24');
        px(ctx, 144, cy + 2, 5, 32, '#F59E0B');
        px(ctx, 179, cy + 2, 5, 32, '#F59E0B');
        px(ctx, 159, cy + 10, 10, 10, INK);
        px(ctx, 160, cy + 11, 8, 8, '#FDE047');
        px(ctx, 162, cy + 13, 4, 4, burstRef.current > 0 ? '#38BDF8' : '#0B0E14');

        const boost = 1 + burstRef.current * 3;
        motes.forEach((m, i) => {
          const my = (m.y + elapsed * m.speed * boost) % (H - 12);
          const mx = m.x + Math.round(Math.sin(elapsed * 2 + m.phase) * 3);
          ctx.globalAlpha = burstRef.current > 0 ? 0.95 : 0.4 + 0.4 * Math.sin(elapsed * 3 + m.phase);
          px(
            ctx,
            mx,
            my,
            burstRef.current > 0.25 ? 2 : 1,
            burstRef.current > 0.25 ? 2 : 1,
            i % 3 === 0 ? '#FDE047' : i % 3 === 1 ? '#FB923C' : '#38BDF8'
          );
        });
        ctx.globalAlpha = 1;
      }

      raf = requestAnimationFrame(render);
    };

    const onVis = () => {
      if (!document.hidden && !disposed) {
        lastTs = performance.now();
        cancelAnimationFrame(raf);
        raf = requestAnimationFrame(render);
      }
    };
    document.addEventListener('visibilitychange', onVis);

    raf = requestAnimationFrame(render);
    return () => {
      disposed = true;
      document.removeEventListener('visibilitychange', onVis);
      cancelAnimationFrame(raf);
    };
  }, [mode]);

  return (
    <canvas
      ref={canvasRef}
      width={W}
      height={H}
      className={`w-full h-full block pixelated ${className}`}
    />
  );
});
