(() => {
  const header = document.querySelector(".wordmark .site-header");
  if (!header) return;

  const root = document.documentElement;
  const symbol = document.querySelector(".v1-hero .hero-symbol");
  const motion = matchMedia("(prefers-reduced-motion: no-preference)");
  let gapOffset = -100;
  try {
    const gap = Number.parseInt(localStorage.getItem("aanzpa-standalone-gap-offset"), 10);
    if (Math.abs(gap) <= 300 && gap % 50 === 0) gapOffset = gap;
  } catch { /* Use the default timings when storage is unavailable. */ }

  // Both crossing masks share the merge finish as their zero point.
  // Only the start moves, so the final mark still settles at 2.6 seconds.
  function timeGaps() {
    for (const path of symbol.querySelectorAll("mask path")) {
      const cut = path.getAnimations().find(a => a.animationName === "mast-cut");
      if (!cut) continue;
      const frames = cut.effect.getKeyframes();
      frames[1].offset = .83 + gapOffset / cut.effect.getTiming().duration;
      cut.effect.setKeyframes(frames);
    }
  }
  function reveal(skip = false) {
    if (!root.classList.contains("logo-opening")) return;
    clearTimeout(window.logoFallback);
    root.classList.remove("logo-opening");
    if (!skip) {
      root.classList.add("hero-arrival");
      setTimeout(() => root.classList.remove("hero-arrival"), 3500);
    }
  }
  function play() {
    if (!root.classList.contains("logo-opening")) return;
    if (scrollY > 1 || !motion.matches) return reveal(true);
    const box = symbol.getBoundingClientRect();
    const top = header.getBoundingClientRect().bottom;
    const card = document.querySelector(".agenda").getBoundingClientRect();
    const height = Math.min(innerHeight, card.top + card.height / 2) - top;
    const scale = Math.min(innerWidth * .68, height * 1.02, 680) / box.width;
    symbol.style.setProperty("--opening-scale", scale);
    symbol.style.setProperty("--opening-y", (top + height / 2 - box.top - box.height / 2) + "px");
    symbol.classList.add("landing");
    if (gapOffset !== -100) timeGaps();
  }
  symbol.addEventListener("animationend", event => {
    if (event.animationName === "logo-land") reveal();
  });
  for (const type of ["keydown", "pointerdown", "orientationchange"]) {
    window.addEventListener(type, () => reveal(true), {once:true});
  }
  function skipIntro() {
    if (!motion.matches || scrollY > 1) reveal(true);
  }
  window.addEventListener("scroll", skipIntro, {passive:true});
  motion.addEventListener("change", skipIntro);
  if (root.classList.contains("logo-opening")) {
    // The observer fires after layout, so measuring the opening pose costs no extra reflow.
    const ready = new ResizeObserver(() => {
      ready.disconnect();
      play();
    });
    ready.observe(symbol);
  }
})();
