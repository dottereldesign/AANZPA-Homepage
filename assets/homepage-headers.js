const header = document.querySelector(".site-header");
if (document.body.classList.contains("wordmark")) {
  let compact = 0;
  function sizeHeader() {
    const progress = Math.min(1, Math.max(0, scrollY / 88));
    if (progress === compact) return;
    compact = progress;
    header.style.setProperty("--compact", progress);
  }
  window.addEventListener("pageshow", sizeHeader);
  window.addEventListener("scroll", sizeHeader, {passive: true});
}

const toggle = header.querySelector(".nav-toggle");
function closePanels(except) {
  header.querySelectorAll("details[open]").forEach(panel => {
    if (panel !== except) panel.open = false;
  });
}
function closeMenu() {
  closePanels();
  toggle.setAttribute("aria-expanded", "false");
}
toggle.addEventListener("click", () => {
  closePanels();
  toggle.setAttribute("aria-expanded", String(toggle.getAttribute("aria-expanded") !== "true"));
});
header.addEventListener("toggle", event => {
  if (event.target.open) closePanels(event.target);
}, true);
document.addEventListener("click", event => {
  if (!header.contains(event.target)) closeMenu();
});
header.addEventListener("focusout", event => {
  if (!header.contains(event.relatedTarget)) closeMenu();
  else closePanels(event.relatedTarget.closest("details"));
});
header.addEventListener("keydown", event => {
  if (event.key !== "Escape") return;
  const panel = header.querySelector("details[open]");
  if (panel) {
    panel.open = false;
    panel.querySelector("summary").focus();
  } else if (toggle.getAttribute("aria-expanded") === "true") {
    closeMenu();
    toggle.focus();
  }
});
