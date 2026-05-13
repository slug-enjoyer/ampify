import type { SkinManifest } from '../lib/skin/types';

const classicAmp: SkinManifest = {
  id: 'classic-amp',
  name: 'Classic Amp',
  author: 'Ampify',
  version: '1.0.0',
  description: 'The original green-on-black Winamp look. Pure nostalgia.',
  colors: {
    bg1: '#111111',
    bg2: '#1a1a1a',
    bg3: '#222222',
    fg1: '#00ff44',
    fg2: '#008822',
    accent: '#ff6600',
    border: '#333333',

    lcdBg: '#000d00',
    lcdFg: '#00ff44',
    lcdGlow: 'rgba(0, 255, 68, 0.35)',

    eqBar: '#00ff44',
    eqPeak: '#ff3300',
    eqBg: '#001100',

    btnBg: '#1e1e1e',
    btnHover: '#2a2a2a',
    btnActive: '#ff6600',
    btnBorder: '#3a3a3a',
    btnFg: '#00cc33',

    seekFilled: '#ff6600',
    seekEmpty: '#222222',
    seekThumb: '#ff8800',

    titleBg: '#0a2a0a',
    titleFg: '#00ff44',

    albumArtBg: '#0a0a0a',
  },
  effects: {
    scanlines: true,
    glow: true,
    glass: false,
    crt: false,
    bloom: false,
  },
  fonts: {
    display: "'VT323', 'Share Tech Mono', monospace",
    ui: "'Share Tech Mono', monospace",
  },
  layout: {
    borderRadius: '2px',
    windowBorderWidth: '2px',
    windowBorderStyle: 'solid',
    windowShadow: '0 4px 24px rgba(0,0,0,0.9), 0 0 2px #00ff44',
    eqBarGap: '2px',
    eqBarRadius: '1px',
  },
  customCSS: `
    .amp-window { border-color: #2a5a2a; }
    .amp-titlebar { background: linear-gradient(90deg, #0a2a0a 0%, #1a4a1a 50%, #0a2a0a 100%); }
    .amp-lcd { font-family: 'VT323', monospace; letter-spacing: 2px; }
    .amp-btn:hover { box-shadow: 0 0 6px rgba(0,255,68,0.4); }
    .amp-btn.active { color: #ff6600; }
  `,
};

export default classicAmp;
