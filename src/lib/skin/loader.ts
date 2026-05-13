import JSZip from 'jszip';
import type { SkinManifest } from './types';
import classicAmp from '../../skins/classic-amp';
import frutigerAero from '../../skins/frutiger-aero';
import y2kChrome from '../../skins/y2k-chrome';

export const BUILTIN_SKINS: SkinManifest[] = [classicAmp, frutigerAero, y2kChrome];

export function getSkinById(id: string): SkinManifest | undefined {
  return BUILTIN_SKINS.find((s) => s.id === id);
}

export async function loadSkinFromFile(file: File): Promise<SkinManifest> {
  const zip = await JSZip.loadAsync(file);

  const manifestFile = zip.file('manifest.json');
  if (!manifestFile) throw new Error('Invalid .amp skin: missing manifest.json');

  const manifestText = await manifestFile.async('text');
  const manifest = JSON.parse(manifestText) as SkinManifest;

  if (!manifest.id || !manifest.name || !manifest.colors) {
    throw new Error('Invalid .amp skin: manifest missing required fields');
  }

  const cssFile = zip.file('theme.css');
  if (cssFile) {
    manifest.customCSS = await cssFile.async('text');
  }

  return manifest;
}

export function applySkin(manifest: SkinManifest): void {
  const root = document.documentElement;
  const { colors, fonts, layout } = manifest;

  const vars: Record<string, string> = {
    '--amp-bg1': colors.bg1,
    '--amp-bg2': colors.bg2,
    '--amp-bg3': colors.bg3,
    '--amp-fg1': colors.fg1,
    '--amp-fg2': colors.fg2,
    '--amp-accent': colors.accent,
    '--amp-border': colors.border,
    '--amp-lcd-bg': colors.lcdBg,
    '--amp-lcd-fg': colors.lcdFg,
    '--amp-lcd-glow': colors.lcdGlow,
    '--amp-eq-bar': colors.eqBar,
    '--amp-eq-peak': colors.eqPeak,
    '--amp-eq-bg': colors.eqBg,
    '--amp-btn-bg': colors.btnBg,
    '--amp-btn-hover': colors.btnHover,
    '--amp-btn-active': colors.btnActive,
    '--amp-btn-border': colors.btnBorder,
    '--amp-btn-fg': colors.btnFg,
    '--amp-seek-filled': colors.seekFilled,
    '--amp-seek-empty': colors.seekEmpty,
    '--amp-seek-thumb': colors.seekThumb,
    '--amp-title-bg': colors.titleBg,
    '--amp-title-fg': colors.titleFg,
    '--amp-art-bg': colors.albumArtBg,
    '--amp-font-display': fonts.display,
    '--amp-font-ui': fonts.ui,
    '--amp-radius': layout.borderRadius,
    '--amp-border-width': layout.windowBorderWidth,
    '--amp-shadow': layout.windowShadow,
    '--amp-eq-gap': layout.eqBarGap,
    '--amp-eq-radius': layout.eqBarRadius,
  };

  for (const [key, value] of Object.entries(vars)) {
    root.style.setProperty(key, value);
  }

  // effect classes
  const effects = manifest.effects;
  root.classList.toggle('skin-scanlines', effects.scanlines);
  root.classList.toggle('skin-glow', effects.glow);
  root.classList.toggle('skin-glass', effects.glass);
  root.classList.toggle('skin-crt', effects.crt);
  root.classList.toggle('skin-bloom', effects.bloom);

  // inject custom CSS
  let styleEl = document.getElementById('amp-skin-css') as HTMLStyleElement | null;
  if (!styleEl) {
    styleEl = document.createElement('style');
    styleEl.id = 'amp-skin-css';
    document.head.appendChild(styleEl);
  }
  styleEl.textContent = manifest.customCSS ?? '';
}
