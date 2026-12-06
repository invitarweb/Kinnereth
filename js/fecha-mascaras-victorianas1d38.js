(() => {
  "use strict";

  const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);

  function initFechaMascaras() {
    const section = document.querySelector(".hero-date");
    if (!section || !section.querySelector(".fecha-mascara")) return;

    if (reduceMotion) {
      paintProgress(section, 1);
      return;
    }

    let ticking = false;
    const schedule = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        ticking = false;
        update(section);
      });
    };

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    update(section);
  }

  function update(section) {
    const rect = section.getBoundingClientRect();
    const start = window.innerHeight * 1.08;
    const end = window.innerHeight * 0.2;
    const progress = clamp((start - rect.top) / (start - end), 0, 1);
    paintProgress(section, easeInOut(progress));
  }

  function paintProgress(section, progress) {
    const remaining = 1 - progress;
    section.style.setProperty("--fecha-mask-left-x", `${-142 * remaining}%`);
    section.style.setProperty("--fecha-mask-right-x", `${142 * remaining}%`);
    section.style.setProperty("--fecha-mask-y", `${14 * remaining}px`);
    section.style.setProperty("--fecha-mask-rot-left", `${-9 * remaining}deg`);
    section.style.setProperty("--fecha-mask-rot-right", `${9 * remaining}deg`);
    section.style.setProperty("--fecha-mask-opacity", `${0.76 * progress}`);
  }

  function easeInOut(value) {
    return value < 0.5
      ? 2 * value * value
      : 1 - Math.pow(-2 * value + 2, 2) / 2;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initFechaMascaras, { once: true });
  } else {
    initFechaMascaras();
  }
})();
