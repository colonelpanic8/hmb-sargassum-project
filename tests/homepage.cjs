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
  const mode = (theme) => page.locator('.modes input[value="' + theme + '"]');
  const menu = page.locator(".menu");
  const nav = page.locator("#navigation");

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
    assert.ok(await mode(theme).isChecked());
    assert.equal(
      await page.locator('meta[name="theme-color"]').getAttribute("content"),
      theme === "dark" ? "#074d54" : "#b6ecdf",
    );
    assert.equal(
      await page
        .locator("html")
        .evaluate((root) => getComputedStyle(root).colorScheme),
      theme,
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

  await checkTheme("dark");
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await checkTheme("dark");
  await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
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
          ...document.querySelectorAll("a:not(.skip), button, input, h1, p"),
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
  await mode("dark").focus();
  await page.keyboard.press("ArrowLeft");
  await checkTheme("light");
  await page.keyboard.press("ArrowRight");
  await checkTheme("dark");
  await menu.click();
  assert.ok(await nav.isVisible());
  await page.keyboard.press("Escape");
  assert.equal(await nav.isVisible(), false);
  assert.ok(await menu.evaluate((el) => el === document.activeElement));
  const linkBase = file.startsWith("dist/")
    ? "https://colonelpanic8.github.io/hmb-sargassum-project/"
    : "";
  assert.equal(
    await nav.getByText("The barrier").getAttribute("href"),
    linkBase + "barrier.html",
  );
  await page.locator(".learn").click();
  assert.equal(new URL(page.url()).hash, "#barrier");
  await page.locator(".actions .support").click();
  assert.equal(new URL(page.url()).hash, "#support");
  assert.equal(
    await page.locator("#support .support").getAttribute("href"),
    linkBase + "donate.html",
  );
  assert.deepEqual(errors, []);
  await page.close();
  console.log(engine, file, "passed");
}

async function checkNativeSwitch(browser) {
  const page = await browser.newPage({
    javaScriptEnabled: false,
    colorScheme: "light",
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(4500);
  await page.goto(pathToFileURL("dist/index.html").href);
  assert.ok(await page.getByRole("radio", { name: "Dark mode" }).isChecked());
  assert.ok(await page.locator(".bay").isVisible());
  for (const theme of ["light", "dark"]) {
    await page.locator('.modes input[value="' + theme + '"]').click();
    assert.equal(await page.locator(".bay").isVisible(), theme === "dark");
    assert.equal(
      await page.locator(".shoreline").isVisible(),
      theme === "light",
    );
  }
  await page.close();
  console.log(engine, "native controls without JavaScript passed");
}

async function checkPages(browser) {
  const base = "https://pages.test/hmb-sargassum-project/";
  const page = await browser.newPage({
    colorScheme: "light",
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(5000);
  await page.route("https://pages.test/**", (route) => {
    const url = route.request().url();
    if (!url.startsWith(base)) return route.fulfill({ status: 404 });
    const file = url.slice(base.length) || "index.html";
    return route.fulfill({ path: "dist/pages/" + file });
  });

  await page.goto(base);
  assert.equal(
    await page.locator("iframe, .tools, header input, header select").count(),
    0,
  );
  assert.ok(
    await page
      .locator("footer")
      .getByRole("radiogroup", { name: "Appearance" })
      .isVisible(),
  );
  assert.ok(await page.locator(".bay").isVisible());
  await page.getByRole("radio", { name: "Light mode" }).check();
  await page.locator(".shoreline").waitFor();
  await page.getByRole("link", { name: "Back to top", exact: true }).click();
  await page.waitForURL(base + "#top");
  assert.equal(await page.evaluate(() => window.scrollY), 0);
  await page.goto(base + "homepage.html#barrier");
  assert.ok(await page.locator("#barrier").isVisible());
  assert.ok(await page.locator(".shoreline").isVisible());

  await page.goto(base + "preview.html");
  await page.frameLocator("iframe").locator(".bay").waitFor();
  await page.getByRole("link", { name: "Logo" }).click();
  await page.waitForURL(base + "logo.html");
  await page.waitForFunction(
    () =>
      document.images.length > 0 &&
      [...document.images].every((image) => image.naturalWidth > 0),
  );
  await page.goto(base + "preview.html");
  await page.getByRole("link", { name: "Full homepage" }).click();
  await page.waitForURL(base + "index.html");
  await page.locator(".shoreline").waitFor();
  await page.close();
  console.log(engine, "GitHub Pages project path passed");
}

async function checkPreview(browser) {
  const { readFileSync } = require("node:fs");
  const page = await browser.newPage({ reducedMotion: "reduce" });
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.route("https://preview.test/", (route) =>
    route.fulfill({
      contentType: "text/html",
      body: '<iframe width="728" height="710" sandbox="allow-scripts"></iframe>',
    }),
  );
  await page.goto("https://preview.test/");
  await page.locator("iframe").evaluate(
    (el, html) => {
      el.srcdoc = html;
    },
    readFileSync("dist/preview.html", "utf8"),
  );
  const gallery = page.frameLocator("iframe");
  const site = gallery.frameLocator("iframe");
  const choose = (theme) =>
    gallery.locator('[data-theme="' + theme + '"]').click();
  const view = (device) =>
    gallery.locator('[data-size="' + device + '"]').click();

  async function expectMode(theme) {
    const dark = theme === "dark";
    await gallery
      .locator('[data-theme="' + theme + '"][aria-pressed="true"]')
      .waitFor();
    await site.locator(dark ? ".bay" : ".shoreline").waitFor();
    assert.equal(
      await site.locator(dark ? ".shoreline" : ".bay").isVisible(),
      false,
    );
    assert.ok(
      await site.locator('.modes input[value="' + theme + '"]').isChecked(),
    );
    assert.equal(
      await site
        .locator("body")
        .evaluate((el) => getComputedStyle(el).backgroundColor),
      dark ? "rgb(7, 77, 84)" : "rgb(182, 236, 223)",
    );
  }
  await expectMode("dark");
  await view("phone");
  await expectMode("dark");
  await site.locator('.modes input[value="light"]').click();
  await expectMode("light");
  await view("logo");
  assert.ok(await gallery.locator("#logo .light").isVisible());
  await choose("dark");
  assert.ok(await gallery.locator("#logo .dark").isVisible());
  await view("desktop");
  await expectMode("dark");
  await choose("light");
  await expectMode("light");
  assert.deepEqual(errors, []);
  await page.close();
  console.log(engine, "sandboxed preview passed");
}

(async () => {
  const browser = await playwright[engine].launch(
    engine === "chromium" ? { channel: "chromium" } : {},
  );
  try {
    for (const file of ["site/index.html", "dist/index.html"]) {
      await checkHomepage(browser, file);
    }
    await checkNativeSwitch(browser);
    await checkPreview(browser);
    await checkPages(browser);
    await require("./chapters.cjs")(browser);
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
