import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

mkdirSync("dist/pages", { recursive: true });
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
copyFileSync("dist/index.html", "dist/pages/index.html");
write("homepage.html", unlistedPage("index"));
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
