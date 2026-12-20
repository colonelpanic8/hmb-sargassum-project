const assert = require("node:assert/strict");
const { pathToFileURL } = require("node:url");
const playwright = require(process.env.PLAYWRIGHT_DRIVER || "playwright-core");
const engine = process.env.ENGINE || "chromium";

async function checkHomepage(browser, file) {
  const page = await browser.newPage({
    colorScheme: "light",
    reducedMotion: "reduce",
    viewport: { width: 1280, height: 900 },
  });
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("requestfailed", (request) =>
    errors.push(request.url().slice(0, 100)),
  );
  page.setDefaultTimeout(4500);
  const mode = (theme) => page.locator('[data-mode="' + theme + '"]');
  const menu = page.locator(".menu");
  const nav = page.locator("nav");

  await page.goto(pathToFileURL(file).href);
  await page.evaluate(() => document.fonts.ready);
  assert.ok(
    await page.evaluate(
      () =>
        [...document.images].every((img) => img.naturalWidth > 0) &&
        [...document.fonts].every((font) => font.status === "loaded"),
    ),
    "missing illustration or font",
  );
  if (file.startsWith("dist/")) {
    assert.deepEqual(
      await page.evaluate(() =>
        performance
          .getEntriesByType("resource")
          .filter((r) => !r.name.startsWith("data:"))
          .map((r) => r.name),
      ),
      [],
      "standalone file fetched an external resource",
    );
  }

  async function checkTheme(theme) {
    await page.waitForFunction(
      (value) => document.documentElement.dataset.theme === value,
      theme,
    );
    assert.equal(await mode(theme).getAttribute("aria-pressed"), "true");
    assert.equal(
      await page.locator('[data-mode][aria-pressed="true"]').count(),
      1,
    );
    assert.equal(await page.locator(".bay").isVisible(), theme === "dark");
    assert.equal(
      await page.locator(".emblem .night").isVisible(),
      theme === "dark",
    );
    assert.equal(
      await page.locator(".shoreline").isVisible(),
      theme === "light",
    );
    assert.equal(
      await page.locator(".emblem .day").isVisible(),
      theme === "light",
    );
  }

  await checkTheme("light");
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await checkTheme("dark");
  await mode("light").click();
  await checkTheme("light");
  const retained = await page.evaluate(() => {
    try {
      return localStorage.getItem("hmb-appearance") === "light";
    } catch {
      return false;
    }
  });
  if (retained) {
    await page.reload();
    await checkTheme("light");
  }
  await page.evaluate(() => document.fonts.ready);
  for (const width of [
    320, 360, 375, 393, 430, 740, 741, 960, 1024, 1030, 1031, 1130, 1280, 1440,
    1920, 3440,
  ]) {
    await page.setViewportSize({ width, height: 900 });
    let previous;
    for (const theme of ["light", "dark"]) {
      await mode(theme).click();
      await checkTheme(theme);
      const layout = await page.evaluate(() => {
        const rect = (selector) =>
          document.querySelector(selector).getBoundingClientRect();
        const centerY = (selector) =>
          rect(selector).top + rect(selector).height / 2;
        const h1 = document.querySelector("h1");
        const headingLines = Math.round(
          h1.offsetHeight / parseFloat(getComputedStyle(h1).lineHeight),
        );
        const outside = [
          ...document.querySelectorAll("a:not(.skip), button, h1, p"),
        ]
          .filter((el) => {
            const rect = el.getBoundingClientRect();
            return rect.left < -1 || rect.right > innerWidth + 1;
          })
          .map((el) => el.textContent.trim() || el.getAttribute("aria-label"));
        return {
          overflow: document.documentElement.scrollWidth > innerWidth,
          outside,
          headingLines,
          aligned:
            Math.abs(centerY(".actions .support") - centerY(".learn")) < 1,
          positions: ["h1", ".actions", "#barrier"].map((s) => rect(s).top),
        };
      });
      const name = [file, engine, width, theme].join(" ");
      assert.equal(layout.overflow, false, name);
      assert.deepEqual(layout.outside, [], name);
      assert.equal(layout.headingLines, 2, name);
      assert.equal(layout.aligned, true, name);
      if (previous) assert.deepEqual(previous, layout.positions, name);
      previous = layout.positions;
    }
    assert.equal(await menu.isVisible(), width <= 1030);
    assert.equal(await nav.isVisible(), width > 1030);
  }

  await page.setViewportSize({ width: 375, height: 800 });
  await menu.click();
  assert.ok(await nav.isVisible());
  await page.keyboard.press("Escape");
  assert.equal(await nav.isVisible(), false);
  assert.ok(await menu.evaluate((el) => el === document.activeElement));
  await menu.click();
  await nav.getByText("The barrier").click();
  assert.equal(await nav.isVisible(), false);
  assert.equal(new URL(page.url()).hash, "#barrier");
  await page.locator(".actions .support").click();
  assert.equal(new URL(page.url()).hash, "#support");
  assert.equal(
    await page.locator("#support .support").getAttribute("href"),
    "https://www.hmbsargassumproject.com/donate",
  );
  assert.deepEqual(errors, []);
  await page.close();
  console.log(engine, file, "passed");
}

(async () => {
  const browser = await playwright[engine].launch(
    engine === "chromium" ? { channel: "chromium" } : {},
  );
  try {
    for (const file of ["site/index.html", "dist/index.html"]) {
      await checkHomepage(browser, file);
    }
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
