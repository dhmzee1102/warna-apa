<p align="center">
  <img src="./public/logo.png" alt="Warna Apa" width="320" />
</p>

# Warna Apa

Warna Apa is an offline-ready color identification tool built for people with color vision deficiency (Deuteranopia, Protanopia, Tritanopia, and Achromatopsia). Instead of returning raw hex codes or obscure paint names, it pairs a plain-language base color family (such as *Dark Red* or *Merah Gelap*) with an everyday shade name (*Burgundy*) and lightness/saturation descriptors.

Live web app: https://dhmzee1102.github.io/warna-apa/

[![Chrome Web Store](https://img.shields.io/badge/Chrome%20Web%20Store-Install-111113?style=for-the-badge&logo=googlechrome&logoColor=white)](https://chromewebstore.google.com/detail/warna-apa-accessible-colo/ffcdnhcenaadmblnniikikfgpfalieni)
[![Microsoft Edge Add-ons](https://img.shields.io/badge/Microsoft%20Edge-Install-111113?style=for-the-badge&logo=microsoftedge&logoColor=white)](https://microsoftedge.microsoft.com/addons/detail/warna-apa-accessible-col/kobfjemachijaaaahofakplnbfehphpi)

## Why it exists

Everyday color checks like matching clothes, reading router or charger LEDs, checking produce ripeness, or distinguishing colored wires often fail with single-pixel pickers because camera sensor noise makes the name flicker. Warna Apa averages a configurable pixel grid (`5x5` by default), converts sRGB to CIELAB (D65), and matches against a curated dictionary of 120+ everyday shades using CIEDE2000 perceptual distance with hysteresis stabilization.

The interface uses high-contrast monochrome surfaces (verified against WCAG AA/AAA ratios in both Light and Dark themes), `Atkinson Hyperlegible` for color names, and `IBM Plex Mono` with tabular numerals for coordinates, ensuring no button or state depends on color alone.

## Three ways to use Warna Apa

This repository contains the web app, a Manifest V3 browser extension, and a lightweight Windows desktop bar.

### 1. Progressive Web App (Mobile & Desktop)

- Live rear-camera reticle with `1x1`, `5x5`, and `10x10` pixel grid averaging and white-balance calibration against white paper.
- Freeze-frame and local photo upload (`<input type="file" accept="image/*">`) with tap-to-sample pin inspection.
- Two-tier color readout showing Base Color Family, Specific Shade, lightness/saturation descriptor, HEX, RGB, HSL, and CIELAB values.
- Bilingual English (`EN`) and Bahasa Melayu (`BM`) interface and spoken readout via the native `SpeechSynthesis` API (`en-US` and `ms-MY`).
- Side-by-side color comparison (Pin A and Pin B) with plain-language perceptual difference descriptions.
- Labeled recent color history saved in `localStorage`, plus a collapsible 7-step CIELAB shades and CSS gradient generator.
- Desktop `EyeDropper` support on Chromium browsers and an offline Service Worker + Web App Manifest.

### 2. Browser Extension (Chrome & Microsoft Edge) (`chrome-extension/`)

A compact Manifest V3 popup (`v1.1.0`) that works on any webpage without requesting host permissions:

- One-click screen pixel sampling via the browser `EyeDropper` API.
- CIEDE2000 color matching, English and Bahasa Melayu toggle, Light and Dark themes, spoken readout, and HEX copy.
- Local recent colors strip and 7-step CIELAB shades with CSS `linear-gradient` copy.

### 3. Windows Floating Bar (`desktop-widget/`)

A borderless, always-on-top Windows bar (`480 x 72 px`) built with PowerShell and WinForms/C# so nothing needs to be installed:

- Global `Ctrl+Shift+C` hotkey to sample any pixel anywhere on Windows (across native apps, documents, or the desktop) with zero screen-freeze flicker.
- CIELAB color identification, Windows `System.Speech` voice readout, clipboard HEX copy, and a 10-swatch recent history row.

## Getting started

### Run the web app locally

Requires Node.js 20+:

```bash
git clone https://github.com/dhmzee1102/warna-apa.git
cd warna-apa
npm install
npm run dev
```

Build the production bundle into `dist/`:

```bash
npm run build
```

### Load the Browser Extension locally (Chrome / Edge)

1. Open `chrome://extensions` (or `edge://extensions` in Microsoft Edge).
2. Enable **Developer mode** in the top-right corner.
3. Click **Load unpacked** and select the `chrome-extension` folder inside this repository.

### Launch the Windows desktop bar

Double-click `desktop-widget/Start-WarnaApaWidget.bat`, or run:

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File .\desktop-widget\warna-apa-widget.ps1
```

Press `Ctrl+Shift+C` (or click **Pick** on the bar), then click any pixel on screen.

## Project structure

```text
warna-apa/
├── public/                  # Logo, PWA manifest, and offline service worker
├── src/
│   ├── components/          # Viewport, ReadoutCard, CompareCard, ShadesCard, Icons
│   ├── lib/
│   │   ├── colorDictionary.ts  # 120+ everyday shades mapped to base families
│   │   ├── colorEngine.ts      # sRGB -> CIELAB, CIEDE2000, hysteresis, grid sampling
│   │   └── i18n.ts             # English and Bahasa Melayu UI & color translations
│   ├── App.tsx
│   └── index.css            # Light/Dark WCAG-verified monochrome design tokens
├── chrome-extension/        # Manifest V3 popup extension (v1.1.0)
├── desktop-widget/          # Windows top-center floating bar & launcher
├── DESIGN.md                # Design system tokens, contrast ratios, and decisions
└── PRIVACY.md               # Privacy policy
```

## Privacy

All camera frames, uploaded images, and picked colors are processed 100% locally in memory on your device. No images, color readings, or analytics leave your browser. See [PRIVACY.md](./PRIVACY.md) for full details.

## Disclaimer

Warna Apa is an everyday assistive tool. Camera sensors, ambient indoor lighting, and display calibration affect color accuracy. Do not rely on this application as the sole safety check for electrical wiring, medical indicators, chemical testing, or other safety-critical decisions.

## Credits

Built by **eez space**. Feedback and bug reports are welcome via [GitHub Issues](https://github.com/dhmzee1102/warna-apa/issues).
