import {
  copyFileSync,
  cpSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";

rmSync("dist/pages", { recursive: true, force: true });
cpSync("site", "dist/pages", { recursive: true });

const home = readFileSync("site/index.html", "utf8");
const header = home
  .match(/<a class="skip"[\s\S]*?<\/header>/)[0]
  .replace('href="#top" title="Back to top"', 'href="index.html" title="Home"');
const footer = home.match(/<footer[\s\S]*?<\/footer>/)[0];
const unlistedPage = (name) =>
  readFileSync("dist/" + name + ".html", "utf8").replace(
    "<head>",
    '<head><meta name="robots" content="noindex">',
  );
const write = (name, html) => writeFileSync("dist/pages/" + name, html);

const gallery = unlistedPage("preview")
  .replace(
    "</head>",
    `<style>
    :root {color-scheme:light dark}
    body{max-width:1240px;margin:0 auto;padding:clamp(10px,2vw,28px)}
    footer {margin-top:1.2em; display:flex; flex-wrap:wrap; align-items:baseline; gap:.75rem 1.25rem; font-size:.875rem}
    footer strong{margin-inline-end:auto}
    footer a {color:inherit; text-underline-offset:.25em}
    @media(max-width:640px) {
      footer strong {flex-basis:100%}
      footer {justify-content:center;text-align:center}
      #display[data-device="phone"] {max-width:375px}
    }
  </style></head>`,
  )
  .replace(
    "</main>",
    `</main>
    <footer><strong>Half Moon Bay design preview</strong>
      <a href="index.html">Full homepage</a>
      <a href="logo.html">Logo</a>
      <a href="https://github.com/colonelpanic8/hmb-sargassum-project">GitHub</a>
    </footer>`,
  );
for (const file of readdirSync("site")) {
  if (!file.endsWith(".html") || file === "index.html") continue;
  const article = readFileSync("site/" + file, "utf8");
  const section = article.match(/data-section="([^"]+)"/)[1];
  const url = 'href="' + section + '.html"';
  const nav = header.replace(
    url,
    url +
      (file === section + ".html"
        ? ' aria-current="page"'
        : ' aria-current="true"'),
  );
  write(
    file,
    article
      .replace("</head>", '<script src="navigation.js" defer></script></head>')
      .replace('<body id="top">', () => '<body id="top">' + nav)
      .replace("</body>", () => footer + "</body>"),
  );
}
write(
  "homepage.html",
  home.replace("<head>", '<head><meta name="robots" content="noindex">'),
);
// Older project bookmarks that now share a single section or page.
const previousPaths = {
  about: "about-3",
  team: "team-4",
  "team-3": "team-4",
  callrequest: "call-request",
  "copy-of-home": "index",
  "copy-of-home-1": "executive-summary",
  "copy-of-pledges-1": "pledges",
  eat: "faq-desktop",
  faq: "faq-desktop",
  "no-call": "pledge-form#next",
  "no-call-np": "opsfunding#formula",
  oldpledges: "pledges",
  "plans-pricing": "pledge-support#properties",
  "pledge-thanks": "pledge-form#next",
  "pledges-by-building": "donationsbybuilding#records",
  potential: "donationsbybuilding#potential",
  relax: "solutions",
  updates: "news-project-updates",
  "payment-options": "donationpaymentoptions",
  "problems/environmental-issues": "problems-environmental-issues",
  "problems/health-issues": "problems-health-issues",
  "problems/impact-on-local-economy": "problems-impact-on-local-economy",
  "problems/impact-on-property-owners": "problems-impact-on-property-owners",
  "problems/tourism-issues": "problems-tourism-issues",
};
mkdirSync("dist/pages/problems");
for (const [from, destination] of Object.entries(previousPaths)) {
  const [file, id] = destination.split("#");
  const target =
    (from.includes("/") ? "../" : "") + file + ".html" + (id ? "#" + id : "");
  write(
    from + ".html",
    `<!doctype html><html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Half Moon Bay Sargassum Project</title>
<meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url=${target}">
</head><body><a href="${target}">Continue to Half Moon Bay</a></body></html>`,
  );
}

write("preview.html", gallery);
write(".nojekyll", "");
for (const theme of ["light", "dark"]) {
  copyFileSync(
    "brand/logo-" + theme + ".svg",
    "dist/pages/logo-" + theme + ".svg",
  );
  copyFileSync(
    "site/assets/identity/mark-" + theme + ".svg",
    "dist/pages/mark-" + theme + ".svg",
  );
}
copyFileSync("preview/logo.html", "dist/pages/logo.html");
copyFileSync("LICENSE", "dist/pages/LICENSE");
