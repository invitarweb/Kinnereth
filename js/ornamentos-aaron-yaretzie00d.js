(() => {
  "use strict";

  const SELECTOR = ".section-ornament, .card-ornament, .important-top-ornament";
  const RELICARIO_SRC = "fotos/relicario.png";
  const CANDELABRO_SRC = "fotos/candelabro.png";
  const FINAL_CANDELABRO_SRC = "fotos/candelabro2.png";
  const ABANICO_LEFT_SRC = "fotos/abanico-i.png";
  const ABANICO_RIGHT_SRC = "fotos/abanico-d.png";
  const MASCARA_LEFT_SRC = "fotos/roja-i.png";
  const MASCARA_RIGHT_SRC = "fotos/roja-d.png";
  const LOCATION_SELECTOR = ".location-card";
  const GIFT_SELECTOR = "#regalos .gift-card";
  const DRESS_SELECTOR = "#vestimenta .dress-layout";
  const TIMELINE_ICON_SELECTOR = "#itinerario .timeline-icon";
  const FINAL_SELECTOR = "#cierre";
  const observed = new WeakSet();
  const reduceMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
  const clamp = (value, min, max) => Math.min(Math.max(value, min), max);
  let ornamentParallaxReady = false;
  let ornamentFrame = 0;
  let locationMotionReady = false;
  let locationFrame = 0;
  let dressMotionReady = false;
  let dressFrame = 0;

  function init() {
    buildOrnaments();
    buildLocationCandelabros();
    buildGiftAbanicos();
    buildDressMascaras();
    buildFinalCandelabro();
    moveFinalWaitText();
    prepareTimelineIcons();
    observeOrnaments();
    setupOrnamentParallax();
    setupLocationMotion();
    setupGiftMotion();
    setupDressMotion();
    setupFinalMotion();
    setupTimelineIconMotion();
  }

  function buildOrnaments() {
    const items = [...document.querySelectorAll(SELECTOR)].filter(item => item.dataset.yaretziOrnamentReady !== "true");
    items.forEach((item, itemIndex) => {
      item.textContent = "";
      if (isFamilyDivider(item)) {
        item.append(createRelicario());
      } else {
        item.append(createChain(item, itemIndex));
      }
      item.dataset.yaretziOrnamentReady = "true";
    });
  }

  function isFamilyDivider(item) {
    return item.classList.contains("card-ornament") && Boolean(item.closest("#familia"));
  }

  function createRelicario() {
    const relicario = document.createElement("img");
    relicario.className = "yaretzi-relicario";
    relicario.src = RELICARIO_SRC;
    relicario.alt = "";
    relicario.decoding = "async";
    relicario.loading = "lazy";
    relicario.setAttribute("aria-hidden", "true");
    return relicario;
  }

  function createChain(item, itemIndex) {
    const count = item.classList.contains("card-ornament")
      ? 9
      : item.classList.contains("important-top-ornament")
        ? 12
        : 18;
    const track = document.createElement("div");
    track.className = "yaretzi-ornament-track";
    setDirection(track, itemIndex);
    track.style.setProperty("--ornament-chain-duration", `${item.classList.contains("card-ornament") ? 34 : 40}s`);
    track.style.setProperty("--ornament-entry-duration", `${item.classList.contains("card-ornament") ? 5.4 : 6.8}s`);

    for (let index = 0; index < count; index += 1) {
      const flower = document.createElement("img");
      flower.className = `yaretzi-ornament-item ${index % 2 ? "yaretzi-ornament-item--rosa" : "yaretzi-ornament-item--ramo"}`;
      flower.src = ornamentSource(index);
      flower.alt = "";
      flower.setAttribute("aria-hidden", "true");
      flower.style.setProperty("--ornament-chain-step", `${index % 2 ? 1.2 : 0}vw`);
      track.append(flower);
    }

    return track;
  }

  function setDirection(track, itemIndex) {
    const fromRight = itemIndex % 2 === 0;
    track.style.setProperty("--ornament-entry-from", fromRight ? "68%" : "-68%");
    track.style.setProperty("--ornament-entry-to", fromRight ? "-6%" : "6%");
    track.style.setProperty("--ornament-drift-from", fromRight ? "-6%" : "6%");
    track.style.setProperty("--ornament-drift-to", fromRight ? "-15%" : "15%");
  }

  function ornamentSource(index) {
    return index % 2
      ? "fotos/rosa-blanca.png"
      : "fotos/rojo1.png";
  }

  function buildLocationCandelabros() {
    const cards = [...document.querySelectorAll(LOCATION_SELECTOR)].filter(card => card.dataset.candelabrosReady !== "true");
    cards.forEach(card => {
      const content = card.querySelector(":scope > div:not(.location-candelabros)");
      if (!content) return;
      const layer = document.createElement("div");
      layer.className = "location-candelabros";
      layer.setAttribute("aria-hidden", "true");
      layer.append(createCandelabro("left"), createCandelabro("right"));
      content.prepend(layer);
      card.dataset.candelabrosReady = "true";
    });
  }

  function createCandelabro(side) {
    const candelabro = document.createElement("img");
    candelabro.className = `location-candelabro location-candelabro--${side}`;
    candelabro.src = CANDELABRO_SRC;
    candelabro.alt = "";
    candelabro.decoding = "async";
    candelabro.loading = "lazy";
    return candelabro;
  }

  function buildGiftAbanicos() {
    const cards = [...document.querySelectorAll(GIFT_SELECTOR)].filter(card => card.dataset.abanicosReady !== "true");
    cards.forEach(card => {
      const layer = document.createElement("div");
      layer.className = "gift-abanicos";
      layer.setAttribute("aria-hidden", "true");
      layer.append(createAbanico("left"), createAbanico("right"));
      card.prepend(layer);
      card.dataset.abanicosReady = "true";
    });
  }

  function createAbanico(side) {
    const abanico = document.createElement("img");
    abanico.className = `gift-abanico gift-abanico--${side}`;
    abanico.src = side === "left" ? ABANICO_LEFT_SRC : ABANICO_RIGHT_SRC;
    abanico.alt = "";
    abanico.decoding = "async";
    abanico.loading = "lazy";
    return abanico;
  }

  function buildDressMascaras() {
    const cards = [...document.querySelectorAll(DRESS_SELECTOR)].filter(card => (
      card.dataset.mascarasReady !== "true" || !card.querySelector(":scope > .dress-mascaras")
    ));
    cards.forEach(card => {
      card.querySelector(":scope > .dress-mascaras")?.remove();
      const layer = document.createElement("div");
      layer.className = "dress-mascaras";
      layer.setAttribute("aria-hidden", "true");
      layer.append(createDressMascara("left"), createDressMascara("right"));
      card.prepend(layer);
      card.dataset.mascarasReady = "true";
    });
  }

  function createDressMascara(side) {
    const mascara = document.createElement("img");
    mascara.className = `dress-mascara dress-mascara--${side}`;
    mascara.src = side === "left" ? MASCARA_LEFT_SRC : MASCARA_RIGHT_SRC;
    mascara.alt = "";
    mascara.decoding = "async";
    mascara.loading = "lazy";
    return mascara;
  }

  function buildFinalCandelabro() {
    const finalSection = document.querySelector(FINAL_SELECTOR);
    if (!finalSection || finalSection.dataset.candelabroFinalReady === "true") return;

    const holder = document.createElement("div");
    holder.className = "final-candelabro";
    holder.setAttribute("aria-hidden", "true");

    const image = document.createElement("img");
    image.src = FINAL_CANDELABRO_SRC;
    image.alt = "";
    image.decoding = "async";
    image.loading = "lazy";

    holder.append(image);
    finalSection.prepend(holder);
    finalSection.dataset.candelabroFinalReady = "true";
  }

  function moveFinalWaitText() {
    const finalSection = document.querySelector(FINAL_SELECTOR);
    const eyebrow = document.getElementById("final-eyebrow");
    const note = finalSection?.querySelector(".final-note");
    if (!finalSection || !note) return;

    const text = eyebrow?.textContent?.trim() || "Te esperamos";
    let wait = finalSection.querySelector(".final-wait");
    if (!wait) {
      wait = document.createElement("p");
      wait.className = "final-wait";
      note.after(wait);
    }
    wait.textContent = text;
    if (eyebrow) {
      eyebrow.textContent = "";
      eyebrow.hidden = true;
      eyebrow.setAttribute("aria-hidden", "true");
    }
  }

  function observeOrnaments() {
    const items = [...document.querySelectorAll(SELECTOR)].filter(item => !observed.has(item));
    if (!items.length) return;

    if (reduceMotion || !("IntersectionObserver" in window)) {
      items.forEach(show);
      return;
    }

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        show(entry.target);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12 });

    items.forEach(item => {
      observed.add(item);
      observer.observe(item);
    });
  }

  function show(item) {
    observed.add(item);
    item.classList.add("is-visible");
  }

  function setupOrnamentParallax() {
    if (ornamentParallaxReady || reduceMotion) return;
    ornamentParallaxReady = true;
    window.addEventListener("scroll", requestOrnamentDraw, { passive: true });
    window.addEventListener("resize", requestOrnamentDraw, { passive: true });
    requestOrnamentDraw();
  }

  function requestOrnamentDraw() {
    if (ornamentFrame) return;
    ornamentFrame = window.requestAnimationFrame(drawOrnaments);
  }

  function drawOrnaments() {
    ornamentFrame = 0;
    document.querySelectorAll(SELECTOR).forEach(item => {
      const rect = item.getBoundingClientRect();
      const ratio = clamp((window.innerHeight * 0.5 - rect.top) / window.innerHeight, -1, 1);
      item.style.setProperty("--ornament-parallax-y", `${(ratio * 14).toFixed(1)}px`);
    });
  }

  function setupLocationMotion() {
    const cards = [...document.querySelectorAll(LOCATION_SELECTOR)];
    if (!cards.length) return;

    if (reduceMotion) {
      cards.forEach(card => paintLocation(card, 1));
      return;
    }

    if (locationMotionReady) {
      requestDraw();
      return;
    }

    locationMotionReady = true;
    window.addEventListener("scroll", requestDraw, { passive: true });
    window.addEventListener("resize", requestDraw, { passive: true });
    requestDraw();
  }

  function setupGiftMotion() {
    const cards = [...document.querySelectorAll(GIFT_SELECTOR)];
    if (!cards.length) return;

    if (reduceMotion || !("IntersectionObserver" in window)) {
      cards.forEach(card => card.classList.add("abanicos-visible"));
      return;
    }

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("abanicos-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.22 });

    cards.forEach(card => observer.observe(card));
  }

  function setupDressMotion() {
    const cards = [...document.querySelectorAll(DRESS_SELECTOR)];
    if (!cards.length) return;

    if (reduceMotion) {
      cards.forEach(card => paintDressMascaras(card, 1));
      return;
    }

    if (dressMotionReady) {
      requestDressDraw();
      return;
    }

    dressMotionReady = true;
    window.addEventListener("scroll", requestDressDraw, { passive: true });
    window.addEventListener("resize", requestDressDraw, { passive: true });
    requestDressDraw();
  }

  function setupFinalMotion() {
    const finalSection = document.querySelector(FINAL_SELECTOR);
    if (!finalSection) return;

    if (reduceMotion || !("IntersectionObserver" in window)) {
      finalSection.classList.add("final-candelabro-visible");
      return;
    }

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("final-candelabro-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.18 });

    observer.observe(finalSection);
  }

  function prepareTimelineIcons() {
    const icons = [...document.querySelectorAll(TIMELINE_ICON_SELECTOR)].filter(icon => icon.dataset.maskEntryReady !== "true");
    icons.forEach((icon, index) => {
      const card = icon.closest(".timeline-card");
      const fromLeft = card?.classList.contains("timeline-card--left");
      icon.classList.add("timeline-icon--mask-entry");
      icon.style.setProperty("--timeline-icon-enter-x", fromLeft ? "-128%" : "128%");
      icon.style.setProperty("--timeline-icon-delay", `${index * 190}ms`);
      icon.dataset.maskEntryReady = "true";
    });
  }

  function setupTimelineIconMotion() {
    const icons = [...document.querySelectorAll(`${TIMELINE_ICON_SELECTOR}.timeline-icon--mask-entry`)]
      .filter(icon => icon.dataset.maskEntryShown !== "true");
    if (!icons.length) return;

    if (reduceMotion || !("IntersectionObserver" in window)) {
      icons.forEach(showTimelineIcon);
      return;
    }

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        showTimelineIcon(entry.target);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.16 });

    icons.forEach(icon => observer.observe(icon));
  }

  function showTimelineIcon(icon) {
    icon.classList.add("timeline-icon--visible");
    icon.dataset.maskEntryShown = "true";
  }

  function requestDraw() {
    if (locationFrame) return;
    locationFrame = window.requestAnimationFrame(drawLocations);
  }

  function drawLocations() {
    locationFrame = 0;
    [...document.querySelectorAll(LOCATION_SELECTOR)].forEach(updateLocation);
  }

  function requestDressDraw() {
    if (dressFrame) return;
    dressFrame = window.requestAnimationFrame(drawDressMascaras);
  }

  function drawDressMascaras() {
    dressFrame = 0;
    [...document.querySelectorAll(DRESS_SELECTOR)].forEach(updateDressMascaras);
  }

  function updateDressMascaras(card) {
    const rect = card.getBoundingClientRect();
    const start = window.innerHeight * 1.08;
    const end = window.innerHeight * 0.2;
    const progress = clamp((start - rect.top) / (start - end), 0, 1);
    paintDressMascaras(card, easeInOut(progress));
  }

  function paintDressMascaras(card, progress) {
    const remaining = 1 - progress;
    card.style.setProperty("--dress-mask-left-x", `${-142 * remaining}%`);
    card.style.setProperty("--dress-mask-right-x", `${142 * remaining}%`);
    card.style.setProperty("--dress-mask-y", `${14 * remaining}px`);
    card.style.setProperty("--dress-mask-rot-left", `${-9 * remaining}deg`);
    card.style.setProperty("--dress-mask-rot-right", `${9 * remaining}deg`);
    card.style.setProperty("--dress-mask-opacity", `${0.92 * progress}`);
  }

  function updateLocation(card) {
    const rect = card.getBoundingClientRect();
    const start = window.innerHeight * 1.08;
    const end = window.innerHeight * 0.24;
    const progress = clamp((start - rect.top) / (start - end), 0, 1);
    paintLocation(card, easeInOut(progress));
  }

  function paintLocation(card, progress) {
    const remaining = 1 - progress;
    card.style.setProperty("--location-candle-left-x", `${-138 * remaining}%`);
    card.style.setProperty("--location-candle-right-x", `${138 * remaining}%`);
    card.style.setProperty("--location-candle-y", `${12 * remaining}px`);
    card.style.setProperty("--location-candle-opacity", `${progress}`);
  }

  function easeInOut(value) {
    return value < 0.5
      ? 2 * value * value
      : 1 - Math.pow(-2 * value + 2, 2) / 2;
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, { once: true });
  } else {
    init();
  }

  window.addEventListener("demo:ready", () => {
    window.requestAnimationFrame(init);
  });
})();
