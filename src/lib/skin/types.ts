export interface SkinColors {
  bg1: string;        // primary background
  bg2: string;        // secondary background
  bg3: string;        // hover/active states
  fg1: string;        // primary text
  fg2: string;        // secondary text
  accent: string;     // main accent
  border: string;     // border color

  lcdBg: string;
  lcdFg: string;
  lcdGlow: string;

  eqBar: string;
  eqPeak: string;
  eqBg: string;

  btnBg: string;
  btnHover: string;
  btnActive: string;
  btnBorder: string;
  btnFg: string;

  seekFilled: string;
  seekEmpty: string;
  seekThumb: string;

  titleBg: string;
  titleFg: string;

  albumArtBg: string;
}

export interface SkinEffects {
  scanlines: boolean;
  glow: boolean;
  glass: boolean;
  crt: boolean;
  bloom: boolean;
}

export interface SkinFonts {
  display: string;
  ui: string;
}

export interface SkinLayout {
  borderRadius: string;
  windowBorderWidth: string;
  windowBorderStyle: string;
  windowShadow: string;
  eqBarGap: string;
  eqBarRadius: string;
}

export interface SkinManifest {
  id: string;
  name: string;
  author: string;
  version: string;
  description: string;
  colors: SkinColors;
  effects: SkinEffects;
  fonts: SkinFonts;
  layout: SkinLayout;
  customCSS?: string;
}

export type BuiltinSkinId = 'classic-amp' | 'frutiger-aero' | 'y2k-chrome';
