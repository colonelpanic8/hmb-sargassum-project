(() => {
  const root = document.documentElement;
  const system = matchMedia("(prefers-color-scheme: dark)");
  const key = "hmb-appearance";
  const fileName = "hmb-appearance.json";
  const mode = (value) => (["light", "dark"].includes(value) ? value : null);
  let preference = null;
  let pending = Promise.resolve();

  function render() {
    const theme = preference || (system.matches ? "dark" : "light");
    root.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]').content =
      theme === "dark" ? "#074d54" : "#b6ecdf";
    for (const button of document.querySelectorAll("[data-mode]")) {
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.mode === theme),
      );
    }
  }

  async function settingsFile(create) {
    const directory = await navigator.storage.getDirectory();
    return directory.getFileHandle(fileName, { create });
  }

  async function save(theme) {
    try {
      const file = await settingsFile(true);
      const writer = await file.createWritable();
      await writer.write(JSON.stringify({ theme }) + "\n");
      await writer.close();
    } catch {
      // Some browsers disable filesystem storage for local pages.
    }
  }

  try {
    preference ??= mode(localStorage.getItem(key));
  } catch {
    // A private window can deny access to storage.
  }
  render();
  if (!preference && navigator.storage?.getDirectory) {
    settingsFile(false)
      .then((handle) => handle.getFile())
      .then((file) => file.text())
      .then((json) => {
        preference ??= mode(JSON.parse(json).theme);
        render();
      })
      .catch(() => {});
  }

  system.addEventListener("change", render);
  document.addEventListener("DOMContentLoaded", () => {
    const controls = document.querySelector(".modes");
    for (const button of controls.querySelectorAll("[data-mode]")) {
      button.addEventListener("click", () => {
        preference = button.dataset.mode;
        render();
        try {
          localStorage.setItem(key, preference);
        } catch {
          // Keep the current page usable even if the choice cannot persist.
        }
        const next = preference;
        pending = pending.then(() => save(next));
      });
    }
    render();
    controls.hidden = false;
  });
})();
