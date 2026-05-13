import { useEffect, useRef, useCallback } from 'react';
import { usePlayerStore } from '../store/playerStore';

const BAR_COUNT = 20;
const DECAY = 0.88;
const PEAK_HOLD = 40;

interface BarState {
  height: number;
  peak: number;
  peakHold: number;
  velocity: number;
}

function initBars(): BarState[] {
  return Array.from({ length: BAR_COUNT }, () => ({
    height: 0,
    peak: 0,
    peakHold: 0,
    velocity: 0,
  }));
}

// Frequency profile: lower frequencies tend to have more energy
function targetProfile(index: number, energy: number): number {
  const normalized = index / BAR_COUNT;
  // bell curve weighted toward bass/mids
  const weight = Math.exp(-((normalized - 0.15) ** 2) / 0.08) * 0.7 +
    Math.exp(-((normalized - 0.4) ** 2) / 0.12) * 0.4 + 0.05;
  return energy * weight * (0.7 + Math.random() * 0.3);
}

export function useEQVisualizer(canvasRef: React.RefObject<HTMLCanvasElement | null>) {
  const { isPlaying } = usePlayerStore();
  const barsRef = useRef<BarState[]>(initBars());
  const rafRef = useRef<number>(0);
  const energyRef = useRef(0);
  const timeRef = useRef(0);

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const W = canvas.width;
    const H = canvas.height;
    const bars = barsRef.current;

    // simulate energy with low-frequency oscillations when playing
    if (isPlaying) {
      timeRef.current += 0.04;
      const t = timeRef.current;
      energyRef.current =
        0.55 +
        Math.sin(t * 1.3) * 0.15 +
        Math.sin(t * 2.7 + 1) * 0.1 +
        Math.sin(t * 5.1 + 2) * 0.06 +
        (Math.random() - 0.5) * 0.08;
      energyRef.current = Math.max(0.05, Math.min(1, energyRef.current));
    } else {
      energyRef.current *= 0.92;
    }

    // update bar physics
    for (let i = 0; i < BAR_COUNT; i++) {
      const bar = bars[i];
      const target = isPlaying ? targetProfile(i, energyRef.current) : 0;
      bar.height = bar.height * DECAY + target * (1 - DECAY) * (1 + Math.random() * 0.4);

      // peak indicator
      if (bar.height > bar.peak) {
        bar.peak = bar.height;
        bar.peakHold = PEAK_HOLD;
      } else {
        if (bar.peakHold > 0) {
          bar.peakHold--;
        } else {
          bar.peak *= 0.95;
        }
      }
    }

    // render
    ctx.clearRect(0, 0, W, H);

    const eqBg = getComputedStyle(document.documentElement).getPropertyValue('--amp-eq-bg').trim();
    ctx.fillStyle = eqBg || '#001100';
    ctx.fillRect(0, 0, W, H);

    const barColor = getComputedStyle(document.documentElement).getPropertyValue('--amp-eq-bar').trim() || '#00ff44';
    const peakColor = getComputedStyle(document.documentElement).getPropertyValue('--amp-eq-peak').trim() || '#ff3300';
    const gap = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--amp-eq-gap')) || 2;
    const radius = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--amp-eq-radius')) || 1;

    const barWidth = (W - gap * (BAR_COUNT - 1)) / BAR_COUNT;
    const segH = 4;
    const segGap = 1;

    for (let i = 0; i < BAR_COUNT; i++) {
      const bar = bars[i];
      const x = i * (barWidth + gap);
      const barH = bar.height * H;
      const segs = Math.floor(barH / (segH + segGap));

      for (let s = 0; s < segs; s++) {
        const y = H - (s + 1) * (segH + segGap);
        const fraction = s / Math.max(segs, 1);

        // color gradient: green → yellow → red
        if (fraction > 0.75) {
          ctx.fillStyle = peakColor;
        } else if (fraction > 0.5) {
          ctx.fillStyle = blendColors(barColor, peakColor, (fraction - 0.5) * 4);
        } else {
          ctx.fillStyle = barColor;
        }

        if (radius > 0) {
          roundRect(ctx, x, y, barWidth, segH, Math.min(radius, segH / 2));
        } else {
          ctx.fillRect(x, y, barWidth, segH);
        }
      }

      // peak dot
      if (bar.peak > 0.02) {
        const peakY = H - bar.peak * H - segH - segGap;
        ctx.fillStyle = peakColor;
        if (radius > 0) {
          roundRect(ctx, x, peakY, barWidth, segH, Math.min(radius, segH / 2));
        } else {
          ctx.fillRect(x, peakY, barWidth, segH);
        }
      }
    }

    rafRef.current = requestAnimationFrame(draw);
  }, [isPlaying, canvasRef]);

  useEffect(() => {
    rafRef.current = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafRef.current);
  }, [draw]);
}

function blendColors(a: string, b: string, t: number): string {
  // very simple hex blend — works for #rrggbb form
  try {
    const parse = (s: string) => {
      const hex = s.replace('#', '');
      return [parseInt(hex.slice(0, 2), 16), parseInt(hex.slice(2, 4), 16), parseInt(hex.slice(4, 6), 16)];
    };
    const [ar, ag, ab] = parse(a);
    const [br, bg, bb] = parse(b);
    const r = Math.round(ar + (br - ar) * t);
    const g = Math.round(ag + (bg - ag) * t);
    const bl2 = Math.round(ab + (bb - ab) * t);
    return `rgb(${r},${g},${bl2})`;
  } catch {
    return a;
  }
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
  ctx.fill();
}
