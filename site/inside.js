for (const search of document.querySelectorAll(".search-block")) {
  const input = search.querySelector("input");
  const count = search.querySelector("output");
  const groups = document.querySelectorAll(".story");
  const topics = document.querySelector(".topic-index");
  const normalized = (value) =>
    value
      .normalize("NFD")
      .replace(/\p{Diacritic}/gu, "")
      .toLowerCase();
  function filter() {
    const words = normalized(input.value.trim()).split(/\s+/);
    if (topics) topics.hidden = Boolean(input.value.trim());
    let total = 0;
    for (const group of groups) {
      const heading = group.querySelector("h2").textContent;
      let found = 0;
      for (const entry of group.querySelectorAll(".link-list a,details")) {
        const text = normalized(heading + " " + entry.textContent);
        entry.hidden = !words.every((word) => text.includes(word));
        if (!entry.hidden) found++;
      }
      group.hidden = found === 0;
      total += found;
    }
    count.textContent = total
      ? total + (total === 1 ? " result" : " results")
      : "No matches. Try another word or clear the search.";
  }
  search.hidden = false;
  input.addEventListener("input", filter);
  window.addEventListener("pageshow", filter);
  search.querySelector("button").addEventListener("click", () => {
    input.value = "";
    filter();
    input.focus();
  });
  filter();
}

function revealTarget() {
  const item = document.getElementById(location.hash.slice(1));
  if (!item) return;
  if (item.closest("[hidden]")) {
    document.querySelector(".search-block button")?.click();
  }
  if (item instanceof HTMLDetailsElement) {
    item.open = true;
    item.scrollIntoView();
  }
}
window.addEventListener("hashchange", revealTarget);
revealTarget();

for (const form of document.querySelectorAll(".form-fields")) {
  const preview = document.createElement("div");
  preview.className = "draft";
  preview.hidden = true;
  const label = document.createElement("label");
  label.textContent = "Your draft";
  const text = document.createElement("textarea");
  text.readOnly = true;
  label.append(text);
  const open = document.createElement("a");
  open.className = "support";
  open.textContent = "Open email app";
  const fallback = document.createElement("small");
  fallback.textContent =
    "You can also copy this draft into a message to " +
    new URL(form.action).pathname +
    ".";
  preview.append(label, text, open, fallback);
  form.append(preview);
  form.hidden = false;
  form.addEventListener("input", () => {
    preview.hidden = true;
    text.value = "";
    open.removeAttribute("href");
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const message = [...new FormData(form)]
      .filter(([, value]) => value.trim())
      .map(([name, value]) => name + ": " + value.trim())
      .join("\r\n");
    open.href = form.action + "&body=" + encodeURIComponent(message);
    text.value = message;
    text.rows = Math.min(10, message.split("\n").length + 2);
    preview.hidden = false;
    text.focus();
  });
}
