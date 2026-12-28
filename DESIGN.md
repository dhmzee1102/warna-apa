# ChromaLens Design System & Direction

Reading this as: accessible color-identification utility PWA for people with color vision deficiency, in a high-contrast monochrome optical-instrument language, dial ENERGY 1 / RHYTHM 2 / MOTION 1.

Dial: ENERGY 1 / RHYTHM 2 / MOTION 1

## 1. Identity & Character

ChromaLens is a precision everyday field instrument for users with Deuteranopia, Protanopia, Tritanopia, or Achromatopsia. Because users rely on the tool to judge real-world colors accurately without distraction, the interface itself stays strictly monochrome-neutral and high-contrast. The single chromatic focal point on the screen is the live sampled color swatch aperture.

## 2. Visual Dials

- **ENERGY 1 (Calm):** Solid matte surfaces, crisp 1px and 2px borders, zero decorative gradients, zero background patterns, and zero ambient glows.
- **RHYTHM 2 (Structured Variation):** Distinct structural zones separated by proportion and border weight: an optical viewport with corner metering brackets, a typographic primary readout card anchored by the base color family, a tabular technical strip, and a tactile thumb bar.
- **MOTION 1 (Functional Only):** Instant state transitions and clear hover/active/focus rings. No floating loops, pulsing dots, or entrance choreography. Respects `prefers-reduced-motion: reduce`.

## 3. Verified Color Palette (WCAG AA/AAA)

All foreground/background and non-text boundary ratios are verified with the WCAG 2.x relative luminance formula:

### Light Theme (Paper Instrument)
- Page surface: `#FAFAFA`
- Card surface: `#FFFFFF`
- Subtle well surface: `#F4F4F5`
- Primary ink: `#111113` (`18.07:1` on `#FAFAFA`, `18.88:1` on `#FFFFFF`)
- Secondary ink: `#4A4A52` (`8.41:1` on `#FAFAFA`, `8.78:1` on `#FFFFFF`)
- Tertiary ink: `#52525B` (`7.03:1` on `#F4F4F5`)
- Control border: `#71717A` (`4.83:1` on `#FFFFFF`, passing 3:1 non-text contrast)
- Focus & reticle lock accent: `#92400E` (`7.09:1` on `#FFFFFF`, always paired with 2px solid outline and text/icon state)

### Dark Theme (Low-Glare Field Mode)
- Page surface: `#0E0E11`
- Card surface: `#18181C`
- Subtle well surface: `#222228`
- Primary ink: `#F4F4F5` (`17.53:1` on `#0E0E11`, `16.10:1` on `#18181C`)
- Secondary ink: `#A1A1AA` (`7.52:1` on `#0E0E11`, `6.91:1` on `#18181C`)
- Control border: `#71717A` (`3.66:1` on `#18181C`, used only for non-text component borders >= 3:1, never for text)
- Focus & reticle lock accent: `#F59E0B` (`8.24:1` on `#18181C`, always paired with 2px solid outline and text/icon state)

## 4. Typography

- **Primary UI & Color Readout:** `Atkinson Hyperlegible` (designed by the Braille Institute for low-vision legibility and clear character disambiguation) with fallback to `system-ui, -apple-system, sans-serif`.
- **Technical Color Codes (HEX / RGB / HSL / LAB):** `IBM Plex Mono` with `font-variant-numeric: tabular-nums` so numeric coordinates never shift horizontally during 30 fps live sampling.

## 5. Identity Motif

- **Optical Metering Brackets & Dual-Contrast Reticle:** Corner viewfinder ticks frame both the camera/photo stage and the sampled color swatch aperture. The sampling reticle uses concentric black and white strokes so it maintains high visibility against both bright white paper and dark fabrics.

## 6. One-Line Decision Log (R-31)

- **Monochrome UI palette:** Eliminates simultaneous contrast interference and ensures users with any form of color vision deficiency never rely on UI hue to read state.
- **Single deliberate accent (`#92400E` / `#F59E0B`):** Marks keyboard `:focus-visible` outlines and locked/frozen pin coordinates while pairing with shape changes so color is never the sole indicator.
- **Atkinson Hyperlegible + IBM Plex Mono typography:** Maximizes letterform distinction for quick glance reading in stores or workshops while locking numeric columns with tabular numerals.
- **Three-breakpoint responsive reflow:** Stacks viewport, readout, and bottom thumb bar on phones (`<720px`), pairs readout and controls side by side on tablets (`720px-1023px`), and docks into a two-column optical bench on desktop (`>=1024px`).
- **Custom rectilinear 2px SVG glyphs:** Matches the optical-instrument aesthetic with explicit visual meaning (crosshair, pause bars, waveform, image frame) paired with text labels rather than generic thin-stroke library icons.
- **Light and Dark theme toggle:** Lets users switch between high-ambient-light outdoor reading (Light) and low-glare indoor LED inspection (Dark).
