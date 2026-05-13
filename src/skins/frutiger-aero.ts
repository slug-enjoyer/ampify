import type { SkinManifest } from '../lib/skin/types';

const frutigerAero: SkinManifest = {
  id: 'frutiger-aero',
  name: 'Frutiger Aero',
  author: 'Ampify',
  version: '1.0.0',
  description: 'Glassy, bubbly, sky-blue Vista-era vibes. Aqua everything.',
  colors: {
    bg1: 'rgba(180, 220, 255, 0.15)',
    bg2: 'rgba(140, 200, 255, 0.2)',
    bg3: 'rgba(100, 180, 255, 0.3)',
    fg1: '#e8f4ff',
    fg2: 'rgba(180, 220, 255, 0.75)',
    accent: '#66ccff',
    border: 'rgba(100,160,220,0.5)',

    lcdBg: 'rgba(0, 40, 100, 0.7)',
    lcdFg: '#88ddff',
    lcdGlow: 'rgba(136, 221, 255, 0.5)',

    eqBar: '#44aaff',
    eqPeak: '#ffffff',
    eqBg: 'rgba(0, 30, 80, 0.6)',

    btnBg: 'rgba(255,255,255,0.25)',
    btnHover: 'rgba(255,255,255,0.4)',
    btnActive: 'rgba(0, 120, 220, 0.6)',
    btnBorder: 'rgba(100,180,255,0.6)',
    btnFg: '#e8f4ff',

    seekFilled: 'linear-gradient(90deg, #0077cc, #44aaff)',
    seekEmpty: 'rgba(0,50,100,0.3)',
    seekThumb: '#ffffff',

    titleBg: 'rgba(0, 80, 180, 0.6)',
    titleFg: '#e8f4ff',

    albumArtBg: 'rgba(0,30,80,0.4)',
  },
  effects: {
    scanlines: false,
    glow: true,
    glass: true,
    crt: false,
    bloom: true,
  },
  fonts: {
    display: "'Exo 2', 'Orbitron', sans-serif",
    ui: "'Exo 2', sans-serif",
  },
  layout: {
    borderRadius: '12px',
    windowBorderWidth: '1px',
    windowBorderStyle: 'solid',
    windowShadow: '0 8px 32px rgba(0,80,180,0.4), 0 1px 0 rgba(255,255,255,0.3) inset',
    eqBarGap: '3px',
    eqBarRadius: '3px',
  },
  customCSS: `
    .amp-window {
      backdrop-filter: blur(20px) saturate(1.8);
      -webkit-backdrop-filter: blur(20px) saturate(1.8);
      background: linear-gradient(160deg, rgba(200,230,255,0.25) 0%, rgba(100,170,240,0.15) 100%);
    }
    .amp-titlebar {
      background: linear-gradient(180deg, rgba(80,160,255,0.7) 0%, rgba(0,100,220,0.6) 100%);
      border-bottom: 1px solid rgba(255,255,255,0.2);
    }
    .amp-btn {
      background: linear-gradient(180deg, rgba(255,255,255,0.45) 0%, rgba(180,220,255,0.2) 50%, rgba(100,180,255,0.1) 100%);
      border-radius: 6px;
    }
    .amp-btn:hover { box-shadow: 0 0 12px rgba(68,170,255,0.5); }
    .amp-lcd { font-weight: 300; letter-spacing: 1px; }
  `,
};

export default frutigerAero;
