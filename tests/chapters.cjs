const assert = require("node:assert/strict");
const { readdirSync, readFileSync, existsSync } = require("node:fs");

module.exports = async function checkChapters(browser) {
  const base = "https://pages.test/hmb-sargassum-project/";
  const page = await browser.newPage({
    colorScheme: "light",
    viewport: { width: 1280, height: 890 },
    reducedMotion: "reduce",
  });
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("response", (response) => {
    if (!response.ok()) errors.push(response.url());
  });
  page.setDefaultTimeout(5000);
  await page.route("**/*", (route) => {
    const url = route.request().url();
    if (!url.startsWith(base)) {
      errors.push("Unexpected remote request " + url);
      return route.abort();
    }
    const file = url.slice(base.length) || "index.html";
    return route.fulfill({ path: "dist/pages/" + file });
  });
  await page.goto(base);
  const files = readdirSync("site").filter((file) => file.endsWith(".html"));
  const pages = Object.fromEntries(
    files.map((file) => [file, readFileSync("dist/pages/" + file, "utf8")]),
  );
  const documents = await page.evaluate(
    (html) =>
      Object.fromEntries(
        Object.entries(html).map(([file, source]) => {
          const doc = new DOMParser().parseFromString(source, "text/html");
          return [
            file,
            {
              ids: [...doc.querySelectorAll("[id]")].map((node) => node.id),
              links: [...doc.querySelectorAll("[href],[src],[action]")].map(
                (node) =>
                  node.getAttribute("href") ||
                  node.getAttribute("src") ||
                  node.getAttribute("action"),
              ),
              structure:
                [
                  "h1",
                  "main#main",
                  "header .brand",
                  'footer .modes input[value="dark"][checked]',
                  'meta[name="theme-color"][content="#074d54"]',
                  "footer .directory",
                ].every((s) => doc.querySelectorAll(s).length === 1) &&
                !doc.querySelector(
                  "header input,header select,.tools,iframe",
                ) &&
                (file === "index.html" ||
                  doc.querySelectorAll("#navigation a[aria-current]").length ===
                    1),
            },
          ];
        }),
      ),
    pages,
  );
  const reachable = new Set(["index.html"]);
  for (const file of reachable) {
    const doc = documents[file];
    assert.ok(doc.structure, file);
    assert.equal(
      doc.ids.length,
      new Set(doc.ids).size,
      "duplicate ID in " + file,
    );
    for (const href of doc.links) {
      const url = new URL(href, base + file);
      if (url.protocol === "mailto:") continue;
      assert.doesNotMatch(
        url.hostname,
        /(^|\.)hmbsargassumproject\.com$/,
        file,
      );
      if (url.origin !== new URL(base).origin) {
        assert.equal(url.protocol, "https:", href);
        continue;
      }
      assert.ok(
        url.href.startsWith(base),
        file + " leaves project path via " + href,
      );
      const path = url.pathname.slice(new URL(base).pathname.length);
      assert.ok(
        existsSync("dist/pages/" + path),
        file + " has missing target " + href,
      );
      if (!path.endsWith(".html")) continue;
      assert.ok(documents[path], "Missing article " + path);
      reachable.add(path);
      if (url.hash)
        assert.ok(
          documents[path].ids.includes(url.hash.slice(1)),
          file + " has missing section " + href,
        );
    }
  }
  assert.deepEqual(
    [...reachable].sort(),
    files.sort(),
    "unreachable project pages",
  );
  const destinations = [
    "barrier",
    "operations",
    "environment",
    "news-project-updates",
    "resources",
    "donate",
  ];
  for (const width of [1280, 375]) {
    const mode = width === 1280 ? "Dark mode" : "Light mode";
    if (width === 375) await page.getByRole("radio", { name: mode }).check();
    await page.setViewportSize({ width, height: 850 });
    for (const name of destinations) {
      const path = name + ".html";
      if (width === 375) await page.locator(".menu").click();
      await page.locator('#navigation a[href="' + path + '"]').click();
      await page.waitForURL(base + path);
      await page
        .locator('#navigation a[aria-current="page"][href="' + path + '"]')
        .waitFor({ state: "attached" });
      assert.ok(
        await page.getByRole("radio", { name: mode }).isChecked(),
        path,
      );
      assert.ok(
        await page.evaluate(async () => {
          await document.fonts.ready;
          const art = document.querySelector("img.drawing");
          await art.decode();
          return (
            art.naturalWidth > 0 &&
            document.documentElement.scrollWidth <= innerWidth
          );
        }),
        path,
      );
    }
    await page.locator(".brand").click();
    await page.waitForURL(base + "index.html");
  }
  await page.locator("#support .support").click();
  await page.locator(".chapter-intro .support").click();
  await page.waitForURL(base + "donationpaymentoptions.html");
  assert.match(
    await page.locator("#card .support").getAttribute("href"),
    /^https:\/\/www\.paypal\.com\/donate\/\?hosted_button_id=/,
  );
  await page.locator('.directory [href="quicklinks.html"]').click();
  const input = page.getByRole("searchbox");
  await input.fill("newsletter");
  await page.locator('.link-list [href="mailings-archive.html"]').click();
  await page.waitForURL(base + "mailings-archive.html");
  assert.equal(await page.locator(".story details").count(), 33);
  await input.fill("2024 storm");
  assert.ok(await page.locator("#issue-13").isVisible());
  assert.equal(await page.locator("#year-2021").isVisible(), false);
  await page.goto(base + "mailings-archive.html#issue-7");
  await page.locator("#issue-7[open]").waitFor();
  await page.goto(base + "resources.html");
  await input.fill("yucatan");
  assert.ok(await page.locator("#tracking").isVisible());
  assert.equal(await page.locator(".topic-index").isVisible(), false);
  await input.fill("no-such-topic");
  assert.match(await page.locator("output").textContent(), /No matches/);
  const clear = page.getByRole("button", { name: "Clear" });
  await clear.click();
  assert.ok(await page.locator(".topic-index").isVisible());
  await page.locator('.topic-index a[href="#turtleinfo"]').click();
  await page.waitForURL(base + "resources.html#turtleinfo");
  await page.goto(base + "faq-desktop.html");
  await input.fill("government permission");
  const answer = page.locator("details:visible").first();
  await answer.locator("summary").focus();
  await page.keyboard.press("Enter");
  await answer.locator('a[href="news-project-updates.html#year-2022"]').click();
  await page.waitForURL(base + "news-project-updates.html#year-2022");

  for (const file of [
    "registration",
    "call-request",
    "donateform",
    "pledge-form",
  ]) {
    await page.goto(base + file + ".html");
    const form = page.locator(".form-fields");
    for (const field of await form.locator("input[required]").all()) {
      const type = await field.getAttribute("type");
      const value = {
        email: "reader+test@example.org",
        number: "10.50",
        tel: "+15555550123",
        text: "Sea & Sky",
      };
      await field.fill(value[type]);
    }
    await form.locator("button").click();
    const draft = new URL(await form.locator(".draft a").getAttribute("href"));
    assert.equal(draft.protocol, "mailto:");
    assert.equal(draft.pathname, "hmbsargassumproject@gmail.com");
    assert.ok(draft.searchParams.get("subject"));
    assert.match(draft.searchParams.get("body"), /reader\+test@example\.org/);
    await form.locator('input[type="email"]').fill("changed@example.org");
    assert.ok(await form.locator(".draft").isHidden());
  }

  await page.goto(base + "problems/health-issues.html");
  await page.waitForURL(base + "problems-health-issues.html");
  await page.goto(base + "pledges-by-building.html");
  await page.waitForURL(base + "donationsbybuilding.html#records");
  assert.deepEqual(errors, []);
  await page.close();
  console.log(
    "Verified",
    reachable.size,
    "linked pages, both layouts, archive, forms and older addresses",
  );
};
