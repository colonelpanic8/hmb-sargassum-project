import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { extname } from "node:path";

const read = (name) => readFileSync(name, "utf8");
const types = { ".woff2": "font/woff2", ".svg": "image/svg+xml" };

function embed(name) {
  const type = types[extname(name)];
  if (!type) throw new Error("Unsupported asset " + name);
  const data = readFileSync(name, "base64");
  return "data:" + type + ";base64," + data;
}

const notices = ["hanken-grotesk", "londrina-solid"]
  .map((family) => read("site/assets/fonts/" + family + "-OFL.txt"))
  .join("\n");
const css = read("site/site.css").replace(
  /url\("(assets\/[^"]+)"\)/g,
  (_, asset) => 'url("' + embed("site/" + asset) + '")',
);

const html = read("site/index.html")
  .replace(
    /(href|src)="(assets\/[^"]+)"/g,
    (_, attr, asset) => attr + '="' + embed("site/" + asset) + '"',
  )
  .replace(
    '<link rel="stylesheet" href="site.css" />',
    () => "<style>\n/*\n" + notices + "\n*/\n" + css + "</style>",
  )
  .replace('<script src="navigation.js" defer></script>', "")
  .replace(
    "</body>",
    () => "<script>" + read("site/navigation.js") + "</script></body>",
  );

function pageWithControls(path) {
  return html.replace(
    '<script src="appearance.js"></script>',
    () => "<script>" + read(path) + "</script>",
  );
}

const onlineLinks = (source) =>
  source.replace(
    /href="([a-z0-9-]+\.html)/g,
    'href="https://colonelpanic8.github.io/hmb-sargassum-project/$1',
  );

const frame = onlineLinks(pageWithControls("preview/frame.js")).replace(
  "</head>",
  "<style>html{scrollbar-width:none}</style></head>",
);
const gallery = read("preview/gallery.js").replace("PREVIEW_DOCUMENT", () =>
  JSON.stringify(frame).replaceAll("<", "\\u003c"),
);
const preview = read("preview/template.html")
  .replace(
    /src="\.\.\/(brand\/[^"]+)"/g,
    (_, asset) => 'src="' + embed(asset) + '"',
  )
  .replace(
    '<script src="gallery.js"></script>',
    () => "<script>" + gallery + "</script>",
  );

mkdirSync("dist", { recursive: true });
writeFileSync(
  "dist/index.html",
  onlineLinks(pageWithControls("site/appearance.js")),
);
writeFileSync("dist/preview.html", preview);
