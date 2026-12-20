const menu = document.querySelector(".menu");
const links = document.getElementById("navigation");

function setOpen(open) {
  menu.setAttribute("aria-expanded", String(open));
  menu.setAttribute("aria-label", open ? "Close menu" : "Open menu");
}

menu.addEventListener("click", () => {
  setOpen(menu.getAttribute("aria-expanded") !== "true");
});

document.addEventListener("click", (event) => {
  if (!menu.contains(event.target)) setOpen(false);
});

document.addEventListener("focusin", (event) => {
  if (!links.contains(event.target) && event.target !== menu) setOpen(false);
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menu.getAttribute("aria-expanded") === "true") {
    setOpen(false);
    menu.focus();
  }
});

window
  .matchMedia("(min-width: 1031px)")
  .addEventListener("change", () => setOpen(false));
document.documentElement.classList.add("has-menu");
