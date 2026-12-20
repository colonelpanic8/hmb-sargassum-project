<picture>
  <source media="(prefers-color-scheme: dark)" srcset="brand/logo-dark.svg">
  <img src="brand/logo-light.svg" width="360" alt="Half Moon Bay Sargassum Project">
</picture>

[Visit the site](https://colonelpanic8.github.io/hmb-sargassum-project/) · [All pages](https://colonelpanic8.github.io/hmb-sargassum-project/quicklinks.html) · [Compare the designs](https://colonelpanic8.github.io/hmb-sargassum-project/preview.html) · [View the logo](https://colonelpanic8.github.io/hmb-sargassum-project/logo.html)

A static website for the Half Moon Bay Sargassum Project in Akumal, Mexico. The six main sections cover the barrier, operations, the environment, project updates, resources and donations. The [directory](site/quicklinks.html) links to the complete collection. Search the library, FAQ and newsletter archive without a server.

Run `just pages` and open `dist/pages/index.html` in a browser to see the full site, including the shared menu and footer. Keep the files and folders together when copying it. Fonts, illustrations, diagrams and technical sheets are bundled locally.

[Project downloads](https://github.com/colonelpanic8/hmb-sargassum-project/releases/latest) include the complete website ZIP, the standalone homepage, the interactive comparison, and the [logo kit](brand/README.md). The comparison lets you try either colour scheme at desktop and phone sizes without changing your saved preference.

## Appearance

The site opens in dark mode until you choose a theme. Your choice carries across pages and future visits. In the footer, the sun selects a shoreline view and the moon selects an aerial view of the bay. Use the arrow keys to change the selection when the controls have focus. Both views use Londrina Solid for headings and Hanken Grotesk for body copy.

A manual choice is saved as `{"theme":"light"}` or `{"theme":"dark"}` in `hmb-appearance.json` in the browser’s origin-private file system where supported. Local storage caches the choice for the first paint. The native radio controls and CSS also switch illustrations when JavaScript or storage is unavailable.

## Local development

Use `direnv allow` or `nix develop` to enter the pinned toolchain.

| Command      | Result                                                                                                                             |
| ------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| `just check` | Check formatting and syntax, then exercise navigation, links, search, appearance, email drafts and responsive layouts in Chromium. |
| `just build` | Bundle the homepage in `dist/index.html` and the interactive comparison in `dist/preview.html`.                                    |
| `just pages` | Build all articles, shared navigation, legacy links, comparison and logo views in `dist/pages/`.                                   |
| `just logos` | Export the [logo kit](brand/README.md) to `dist/logos/` with transparent PNGs and SVGs.                                            |
| `nix build`  | Package the complete GitHub Pages output.                                                                                          |

The fonts are distributed under the SIL Open Font License. The license files are in [site/assets/fonts](site/assets/fonts).

## Editing the site

Edit the HTML in `site/`. Each article has a `data-section` attribute that points to its parent section. The build uses the header and footer from [the homepage](site/index.html) for every article. Each page has a complete reading view and breadcrumb that work directly from disk. The build adds site-wide navigation, the theme switch and compatibility links for consolidated pages. Add new pages to the directory and link them from a relevant article. Run `just check` after editing.

The [original project site](https://www.hmbsargassumproject.com/) and public project records are the sources for the adapted articles. Historical estimates and the dated funding summary are snapshots. Linked spreadsheets are maintained by the project. The newsletters have local summaries with links to the original issues. Publications, photo albums and hosted documents open at their publishers.

The static site prepares email drafts for a visitor to review and send. It does not maintain a mailing list, store form fields, process payments or update donor records. Card payments go through the project’s PayPal checkout. Transfer inquiries and record corrections go to the relevant organisation. No banking identifiers or private donor lists are stored here.

The software licence applies to the site code. The project photographs, plans, company marks and manufacturer documents in `site/assets/records/` remain the work of their respective owners.

## GitHub Pages

The root of the `gh-pages` branch contains the output of `just pages`. The site opens at `index.html`. The previous `homepage.html` URL still works, including links to sections of the page. Keep site links relative so they work under the project path. The downloadable single-file homepage and design comparison link to the public pages for full articles.
