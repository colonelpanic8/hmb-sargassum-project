const frame = document.querySelector("iframe");
const display = document.getElementById("display");
const logo = document.getElementById("logo");
const themes = document.querySelectorAll("[data-theme]");
const sizes = document.querySelectorAll("[data-size]");
let theme = document.querySelector('[data-theme][aria-pressed="true"]').dataset
  .theme;

function resize() {
  if (!display.hidden) {
    frame.style.transform =
      "scale(" + display.getBoundingClientRect().width / frame.width + ")";
  }
}

function view(device) {
  for (const button of sizes) {
    button.setAttribute("aria-pressed", String(button.dataset.size === device));
  }
  logo.hidden = device !== "logo";
  display.hidden = !logo.hidden;
  display.dataset.device = device;
  frame.width = device === "phone" ? 375 : 1280;
  frame.height = device === "phone" ? 747 : 760;
  resize();
}

function select(next) {
  theme = next;
  for (const button of themes) {
    button.setAttribute("aria-pressed", String(button.dataset.theme === next));
  }
  logo.dataset.ink = next;
}

function applyTheme() {
  // A sandboxed frame has an opaque origin. Only send the two public colour choices.
  frame.contentWindow.postMessage({ type: "bay:set-theme", theme }, "*");
}

window.addEventListener("message", (event) => {
  if (event.source !== frame.contentWindow) return;
  const message = event.data;
  if (message?.type === "bay:ready") applyTheme();
  if (
    message?.type === "bay:changed" &&
    ["light", "dark"].includes(message.theme)
  ) {
    select(message.theme);
  }
});

for (const button of themes) {
  button.addEventListener("click", () => {
    select(button.dataset.theme);
    applyTheme();
  });
}
for (const button of sizes) {
  button.addEventListener("click", () => view(button.dataset.size));
}

new ResizeObserver(resize).observe(display);
view(window.innerWidth < 500 ? "phone" : "desktop");
frame.srcdoc = PREVIEW_DOCUMENT;
