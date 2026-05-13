import type { SkinManifest } from '../lib/skin/types';

const y2kChrome: SkinManifest = {
  id: 'y2k-chrome',
  name: 'Y2K Chrome',
  author: 'Ampify',
  version: '1.0.0',
  description: 'Metallic chrome, neon accents, pill shapes. Pure year 2000 energy.',
  colors: {
    bg1: '#1c1c2e',
    bg2: '#2a2a3e',
    bg3: '#363650',
    fg1: '#e0e0ff',
    fg2: '#9090bb',
    accent: '#cc00ff',
    border: '#4a4a6a',

    lcdBg: '#0a0a1a',
    lcdFg: '#cc00ff',
    lcdGlow: 'rgba(204, 0, 255, 0.4)',

    eqBar: '#cc00ff',
    eqPeak: '#ff00aa',
    eqBg: '#05050f',

    btnBg: 'linear-gradient(180deg, #4a4a6a 0%, #2a2a3e 50%, #1c1c2e 100%)',
    btnHover: 'linear-gradient(180deg, #6a6a8a 0%, #4a4a6a 100%)',
    btnActive: '#cc00ff',
    btnBorder: '#6060aa',
    btnFg: '#e0e0ff',

    seekFilled: 'linear-gradient(90deg, #cc00ff, #ff00aa)',
    seekEmpty: '#1c1c2e',
    seekThumb: '#cc00ff',

    titleBg: 'linear-gradient(90deg, #0a0a1a 0%, #2a0a3e 50%, #0a0a1a 100%)',
    titleFg: '#cc00ff',

    albumArtBg: '#080818',
  },
  effects: {
    scanlines: false,
    glow: true,
    glass: false,
    crt: false,
    bloom: true,
  },
  fonts: {
    display: "'Orbitron', 'VT323', monospace",
    ui: "'Orbitron', monospace",
  },
  layout: {
    borderRadius: '8px',
    windowBorderWidth: '1px',
    windowBorderStyle: 'solid',
    windowShadow: '0 4px 32px rgba(0,0,0,0.8), 0 0 20px rgba(204,0,255,0.2)',
    eqBarGap: '2px',
    eqBarRadius: '2px',
  },
  customCSS: `
    .amp-window {
      border-image: linear-gradient(180deg, #8080cc, #2a2a4a, #8080cc) 1;
    }
    .amp-titlebar {
      background: linear-gradient(90deg, #0a0a1a 0%, #3a0a5a 50%, #0a0a1a 100%);
      border-bottom: 1px solid #4a0a6a;
    }
    .amp-btn {
      clip-path: none;
      border-radius: 4px;
      text-transform: uppercase;
      letter-spacing: 1px;
      font-size: 9px;
    }
    .amp-btn:hover { box-shadow: 0 0 10px rgba(204,0,255,0.6); }
    .amp-btn.active { box-shadow: 0 0 16px rgba(204,0,255,0.9); }
    .amp-lcd { font-family: 'Orbitron', monospace; letter-spacing: 3px; font-size: 13px; }
  `,
};

export default y2kChrome;
