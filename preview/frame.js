document.addEventListener("DOMContentLoaded", () => {
  const modes = document.querySelector(".modes");
  window.addEventListener("message", (event) => {
    if (event.source !== window.parent || event.data?.type !== "bay:set-theme")
      return;
    const { theme } = event.data;
    if (theme !== "light" && theme !== "dark") return;
    modes.querySelector('input[value="' + theme + '"]').checked = true;
  });
  modes.addEventListener("change", (event) => {
    window.parent.postMessage(
      { type: "bay:changed", theme: event.target.value },
      "*",
    );
  });

  for (const link of document.links) {
    const href = link.getAttribute("href");
    if (href.startsWith("#")) {
      link.addEventListener("click", (event) => {
        event.preventDefault();
        document.querySelector(href).scrollIntoView();
      });
    } else {
      link.target = "_blank";
      link.rel = "noopener noreferrer";
    }
  }
  window.parent.postMessage({ type: "bay:ready" }, "*");
});
