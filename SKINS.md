# Ampify Skin Guide

Ampify uses the `.amp` format — a ZIP archive containing a `manifest.json` and optional assets. Anyone can make skins without writing code.

## Quick Start

1. Create a folder for your skin
2. Create `manifest.json` (see template below)
3. Optionally add `theme.css` for advanced effects
4. ZIP the folder contents and rename to `your-skin.amp`
5. Load it in Ampify via the **+ Load .amp Skin** button

---

## manifest.json Reference

```json
{
  "id": "my-skin",
  "name": "My Skin",
  "author": "your name",
  "version": "1.0.0",
  "description": "Short description of your skin",

  "colors": {
    "bg1":        "#111111",   // main window background
    "bg2":        "#1a1a1a",   // secondary areas
    "bg3":        "#222222",   // hover/active background
    "fg1":        "#00ff44",   // primary text
    "fg2":        "#008822",   // secondary/dimmed text
    "accent":     "#ff6600",   // highlight color
    "border":     "#333333",   // window border color

    "lcdBg":      "#000d00",   // LCD display background
    "lcdFg":      "#00ff44",   // LCD text color
    "lcdGlow":    "rgba(0,255,68,0.35)",  // LCD glow halo

    "eqBar":      "#00ff44",   // EQ bar color (bottom)
    "eqPeak":     "#ff3300",   // EQ peak indicator
    "eqBg":       "#001100",   // EQ canvas background

    "btnBg":      "#1e1e1e",   // button background
    "btnHover":   "#2a2a2a",   // button hover
    "btnActive":  "#ff6600",   // button pressed/active
    "btnBorder":  "#3a3a3a",   // button border
    "btnFg":      "#00cc33",   // button text/icon color

    "seekFilled": "#ff6600",   // seek/volume filled portion
    "seekEmpty":  "#222222",   // seek/volume empty track
    "seekThumb":  "#ff8800",   // seek/volume thumb dot

    "titleBg":    "#0a2a0a",   // titlebar background
    "titleFg":    "#00ff44",   // titlebar text

    "albumArtBg": "#0a0a0a"    // album art placeholder bg
  },

  "effects": {
    "scanlines": false,   // CRT scanline overlay on LCD
    "glow":      true,    // CSS glow on buttons/text
    "glass":     false,   // backdrop-filter glassmorphism
    "crt":       false,   // CRT overlay on full window
    "bloom":     false    // saturation bloom filter
  },

  "fonts": {
    "display": "'VT323', monospace",         // time/LCD font
    "ui":      "'Share Tech Mono', monospace" // labels/buttons
  },

  "layout": {
    "borderRadius":      "2px",          // window corner radius
    "windowBorderWidth": "2px",          // border thickness
    "windowBorderStyle": "solid",        // solid / dashed / none
    "windowShadow":      "0 4px 24px rgba(0,0,0,0.9)",
    "eqBarGap":          "2px",          // gap between EQ bars
    "eqBarRadius":       "1px"           // corner radius on EQ bars
  }
}
```

---

## theme.css (optional)

For advanced visual tweaks beyond color variables:

```css
/* Fine-tune specific elements */
.amp-window {
  /* custom border-image, extra gradients, etc. */
}

.amp-titlebar {
  background: linear-gradient(90deg, #001 0%, #003 50%, #001 100%);
}

.amp-btn {
  border-radius: 12px;   /* pill-shaped buttons */
}

.amp-lcd {
  letter-spacing: 4px;
  font-size: 18px;
}

/* Target skin-effect classes on html element */
.skin-scanlines .lcd-display::after { /* already handled */ }
```

Available CSS selectors:
- `.amp-window` — each draggable window
- `.amp-titlebar` — window title bar
- `.amp-btn` — all transport buttons
- `.amp-btn.active` — pressed/active button state
- `.amp-lcd` — the LCD display class (on LCDDisplay component)
- `.lcd-time` — the time counter
- `.amp-album-art` — album art box
- `.amp-tracklist` — playlist track list
- `.amp-track-row--active` — currently playing track row

---

## Preset Skin Ideas

| Skin Style | Key Settings |
|---|---|
| **Classic Green** | `fg1: #00ff44`, `accent: #ff6600`, scanlines on |
| **Frutiger Aero** | glass on, bloom on, rounded 12px, sky blues |
| **Y2K Chrome** | `eqBar: #cc00ff`, `accent: #cc00ff`, Orbitron font |
| **Dark Candy** | pinks/magentas, pill buttons (radius 20px) |
| **Retro Amber** | `fg1: #ffaa00`, `lcdFg: #ff8800`, scanlines on |
| **Ice Blue** | `fg1: #88ddff`, glass on, `bg1: rgba(0,20,60,0.7)` |

---

## Available Google Fonts

These are preloaded and ready to use in your `fonts` section:

- `'VT323'` — classic 8-bit LCD
- `'Share Tech Mono'` — clean terminal mono
- `'Orbitron'` — futuristic Y2K tech
- `'Exo 2'` — smooth sci-fi sans

Any web font URL can also be loaded in `theme.css`:

```css
@import url('https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap');
```

---

## File Structure

```
your-skin.amp  (rename this ZIP)
├── manifest.json   ← required
└── theme.css       ← optional
```

That's it. No images, no Rust, no build tools — just JSON and CSS.
