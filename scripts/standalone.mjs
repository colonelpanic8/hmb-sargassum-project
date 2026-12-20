import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { extname } from "node:path";

const read = (name) => readFileSync("site/" + name, "utf8");
const types = { ".woff2": "font/woff2", ".svg": "image/svg+xml" };

function embed(name) {
  const type = types[extname(name)];
  if (!type) throw new Error("Unsupported asset " + name);
  const data = readFileSync("site/" + name, "base64");
  return "data:" + type + ";base64," + data;
}

const notices = ["hanken-grotesk", "londrina-solid"]
  .map((family) => read("assets/fonts/" + family + "-OFL.txt"))
  .join("\n");
const css = read("site.css").replace(
  /url\("(assets\/[^"]+)"\)/g,
  (_, asset) => 'url("' + embed(asset) + '")',
);
const html = read("index.html")
  .replace(
    /(href|src)="(assets\/[^"]+)"/g,
    (_, attr, asset) => attr + '="' + embed(asset) + '"',
  )
  .replace(
    '<link rel="stylesheet" href="site.css" />',
    () => "<style>\n/*\n" + notices + "\n*/\n" + css + "</style>",
  )
  .replace(
    '<script src="appearance.js"></script>',
    () => "<script>" + read("appearance.js") + "</script>",
  )
  .replace('<script src="navigation.js" defer></script>', "")
  .replace(
    "</body>",
    () => "<script>" + read("navigation.js") + "</script></body>",
  );

mkdirSync("dist", { recursive: true });
writeFileSync("dist/index.html", html);
