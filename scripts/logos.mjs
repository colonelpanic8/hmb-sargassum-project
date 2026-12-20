import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { basename } from "node:path";
import { pathToFileURL } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require(
  process.env.PLAYWRIGHT_DRIVER || "playwright-core",
);

const out = "dist/logos";
const identity = "site/assets/identity/";
const browser = await chromium.launch({ channel: "chromium" });

try {
  const page = await browser.newPage();
  async function exportLogo(svg, folder, width, height) {
    const directory = out + "/" + folder;
    mkdirSync(directory, { recursive: true });
    const base = directory + "/" + basename(svg, ".svg");
    copyFileSync(svg, base + ".svg");
    await page.setViewportSize({ width, height });
    await page.goto(pathToFileURL(svg).href);
    await page.screenshot({ path: base + ".png", omitBackground: true });
  }
  for (const theme of ["light", "dark"]) {
    const folder = "on-" + theme;
    await exportLogo("brand/logo-" + theme + ".svg", folder, 1856, 448);
    await exportLogo(identity + "mark-" + theme + ".svg", folder, 1024, 896);
  }
  await exportLogo(identity + "icon.svg", "favicon", 512, 512);
  await exportLogo("site/assets/half-moon.svg", "illustration", 1448, 1240);
  const guide = readFileSync("brand/README.md", "utf8")
    .replace("../site/assets/identity/mark-dark.svg", "on-dark/mark-dark.svg")
    .replace(
      "../site/assets/identity/mark-light.svg",
      "on-light/mark-light.svg",
    );
  writeFileSync(out + "/README.md", guide);
  copyFileSync("LICENSE", out + "/LICENSE");
} finally {
  await browser.close();
}
