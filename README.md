# Half Moon Bay Sargassum Project

A responsive homepage for the community project in Akumal, Mexico. Open [site/index.html](site/index.html) directly in a browser. The page loads its type and illustrations locally. Project resources and donations link to the existing website.

## Appearance

The first visit follows the device setting. The sun selects a shoreline view and the moon selects an aerial view of the bay. Both use Londrina Solid for headings and Hanken Grotesk for body copy.

A manual choice is saved as `{"theme":"light"}` or `{"theme":"dark"}` in `hmb-appearance.json` in the browser’s origin-private file system where supported. Local storage caches the choice for the first paint. When storage is unavailable, the switch still works for the current page.

## Local development

Use `direnv allow` or `nix develop` to enter the pinned toolchain.

| Command      | Result                                                                                  |
| ------------ | --------------------------------------------------------------------------------------- |
| `just check` | Check formatting, syntax, theme switching, navigation and layout in Chromium.           |
| `just build` | Bundle a standalone page with fonts, artwork and scripts in `dist/index.html`.          |
| `just logos` | Export the [logo kit](brand/README.md) to `dist/logos/` with transparent PNGs and SVGs. |
| `nix build`  | Package the static site with separate assets.                                           |

The fonts are distributed under the SIL Open Font License. The license files are in [site/assets/fonts](site/assets/fonts).
