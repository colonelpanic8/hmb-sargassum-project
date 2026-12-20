<picture>
  <source media="(prefers-color-scheme: dark)" srcset="brand/logo-dark.svg">
  <img src="brand/logo-light.svg" width="360" alt="Half Moon Bay Sargassum Project">
</picture>

[Visit the homepage](https://colonelpanic8.github.io/hmb-sargassum-project/) · [Compare the designs](https://colonelpanic8.github.io/hmb-sargassum-project/preview.html) · [View the logo](https://colonelpanic8.github.io/hmb-sargassum-project/logo.html)

A responsive homepage for the community project in Akumal, Mexico. Open [site/index.html](site/index.html) directly in a browser. The page loads its type and illustrations locally. Project resources and donations link to the existing website.

[Project downloads](https://github.com/colonelpanic8/hmb-sargassum-project/releases/latest) include the standalone homepage, the interactive comparison, and the [logo kit](brand/README.md). The comparison lets you try either colour scheme at desktop and phone sizes without changing your saved preference.

## Appearance

The first visit follows the device setting. The sun selects a shoreline view and the moon selects an aerial view of the bay. Use the arrow keys to change the selection when the controls have focus. Both views use Londrina Solid for headings and Hanken Grotesk for body copy.

A manual choice is saved as `{"theme":"light"}` or `{"theme":"dark"}` in `hmb-appearance.json` in the browser’s origin-private file system where supported. Local storage caches the choice for the first paint. The native radio controls and CSS also switch illustrations when JavaScript or storage is unavailable.

## Local development

Use `direnv allow` or `nix develop` to enter the pinned toolchain.

| Command      | Result                                                                                          |
| ------------ | ----------------------------------------------------------------------------------------------- |
| `just check` | Check formatting, syntax, theme switching, navigation and layout in Chromium.                   |
| `just build` | Bundle the homepage in `dist/index.html` and the interactive comparison in `dist/preview.html`. |
| `just pages` | Build the public homepage, comparison and logo views in `dist/pages/`.                          |
| `just logos` | Export the [logo kit](brand/README.md) to `dist/logos/` with transparent PNGs and SVGs.         |
| `nix build`  | Package the static site with separate assets.                                                   |

The fonts are distributed under the SIL Open Font License. The license files are in [site/assets/fonts](site/assets/fonts).

## GitHub Pages

The root of the `gh-pages` branch contains the output of `just pages`. The site opens at `index.html`. The previous `homepage.html` URL still works, including links to sections of the page. Keep links between pages relative so they work under the project's GitHub Pages path.
