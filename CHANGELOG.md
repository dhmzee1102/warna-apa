# Changelog

## [1.2.2] - 2026-12-30
### Added
- **Color Dictionary Selector**: Added a dropdown in the **Advanced** panel to switch between **Everyday (Default)**, **XKCD Natural**, **CSS / Web (X11)**, and **RAL Classic** color dictionaries, with usage hints and `localStorage` persistence.
- **`culori` Color Engine**: Upgraded color matching in `colorEngine.ts` to use `culori`'s `differenceCiede2000()` for more accurate perceptual color matching.
