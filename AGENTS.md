# Half Moon Bay

- Work in `site/`. Keep the site static and usable when opened directly from disk.
- Keep the two views on shared HTML. The appearance script runs in the head before the stylesheet to choose the first frame. Navigation binds after the markup loads.
- Keep `site/assets/identity/` and the outlined logos in `brand/` visually consistent. Keep font licenses alongside the fonts and in the standalone build.
- The comparison in `preview/` runs the homepage in a sandboxed frame. Exchange only the theme choice through messages and verify that the other window is the expected sender.
- Treat `dist/` as generated. Use `direnv exec . just fmt` and `direnv exec . just check` after changes. Use `direnv exec . just logos` for new logo exports.
- Check desktop and phone layouts in each mode. Verify that the menu, appearance controls, support link and explanation are keyboard accessible.
