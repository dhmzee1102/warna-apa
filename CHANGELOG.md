# Changelog

All notable changes to **Warna Apa** are documented in this file.

## [1.6.0] - 2027-01-01
- Added **Search (`Cari`)** mode tab (desktop top bar + mobile bottom thumb bar) to type any HEX, RGB, HSL, or English/Bahasa Melayu color name and immediately preview, identify, speak, compare, and generate shades
- Added 6 quick-pick color examples, live matching chips across all 4 dictionaries (`Everyday`, `XKCD`, `CSS`, `RAL`) + BM names, and a clear no-match helper message

## [1.5.2] - 2027-01-01
- Moved **Camera / Freeze** and **Upload Photo** into the thumb-friendly sticky bottom bar on mobile screens
- Placed the **Speak** button directly inside the Readout card for immediate one-tap voice readout without duplicating controls
- Made the sampled color swatch and `#HEX` code inside the Readout card clickable for instant 1-tap HEX copy with `Copied` confirmation

## [1.5.1] - 2027-01-01
- Fixed Color Dictionary and Sampling Grid switching so tapped photo/frozen pins stay in place instead of resetting to center
- Fixed Highlight mode sampling so tapping a dimmed region reads the true original pixel color
- Tapping colors on uploaded photos & frozen frames now records them into Recent Colors
- Removed duplicate sticky bottom Speak bar in Kids Mode on mobile/tablet screens
- Translated pinned Compare shades, dictionary option labels, and screen-reader aria-labels in Bahasa Melayu
- Fixed Tutorial Step 2 copy (`Everyday, XKCD, CSS, RAL`), hid `calibrate` in Photo mode Advanced label, added resilient clipboard fallback for Copy CSS/Hex, and polished `☰` menu styling & mobile `<select>` alignment

## [1.5.0] - 2027-01-01
- Added kid-friendly **Kids Mode** (`Mod Kanak-Kanak`) with 1-word color names, giant `56px` Speak button, and auto-speak on tap
- Added playful **"Find This Color!"** mini-game for kids, parents, and teachers

## [1.4.3] - 2027-01-01
- Added Web Share Target (`share_target`) so Android users can tap **Share -> Warna Apa** from any screenshot or photo

## [1.4.2] - 2027-01-01
- Smart low-light & warm-lighting hints in live camera mode to guide Flash and White Balance use

## [1.4.1] - 2027-01-01
- LED Halo Sampling Mode (`LED` toggle in live camera) for tiny bright router/charger indicator lights

## [1.4.0] - 2027-01-01
- Highlight Similar Colors (Spotlight) on frozen frames & uploaded photos
- Bahasa Melayu translations for everyday Tier-2 shades (display & voice)
- Synced dictionaries (`Everyday`, `XKCD Natural`, `CSS / Web`, `RAL Classic`) across Web App & Extension (`v1.2.1`)
- Removed duplicate `deltaE2000` dead code in `colorEngine.ts`

## [1.3.3] - 2026-12-31
- 4-step interactive Tutorial for first-time users (replayable from the menu)
- Instant color re-match when switching Color Dictionaries
- WCAG contrast ratio (AA / AAA) in Compare Two Colors
- Chrome Web Store & Microsoft Edge Add-ons links in Install modal

## [1.3.2] - 2026-12-31
- Instant color re-match when switching Color Dictionaries
- WCAG contrast ratio (AA / AAA) in Compare Two Colors
- Color Dictionary selector inside the Readout card (44px tap target)
- Recent Colors moved up for faster access

## [1.3.1] - 2026-12-31
- Color Dictionary selector moved into the Readout card
- Recent Colors moved up for faster access
- Multi-dictionary color names with `culori` CIEDE2000 matching
- Camera Flashlight / Torch & Flip Camera (Front / Rear)

## [1.3.0] - 2026-12-31
- Multi-dictionary color selector (Everyday, CSS/Web, RAL Classic, Pantone-style)
- Upgraded perceptual CIEDE2000 matching powered by `culori`
- Unified Install modal (Web App + Windows Floating Widget)

## [1.2.1] - 2026-12-29
- Camera Flashlight / Torch toggle for dim lighting
- Flip Camera button (Front / Rear)
- Inverted white logo in Dark theme & WA Home-Screen icon
- Automatic network-first updates for installed apps

## [1.1.0] - 2026-12-28
- Initial public release of Warna Apa (Web App, Chrome/Edge Extension v1.1.0, and Windows Floating Bar)
- Bahasa Melayu (`BM`) and English (`EN`) UI & voice readout
- Labeled Recent Colors, Compare Two Colors, and 7-step CIELAB Shades & Gradient
