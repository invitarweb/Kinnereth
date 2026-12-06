(() => {
  "use strict";

  const ns = window.DemoInvitacion = window.DemoInvitacion || {};

  function setup(data) {
    const { byId, setText } = ns.helpers;
    const envelope = byId("opening-envelope");
    const button = byId("open-invitation");
    const video = byId("entrada-video");
    const posterFrame = byId("entrada-primer-frame");
    const invitation = byId("invitation");
    const entrada = data.entrada || {};
    const sobre = data.sobre || {};
    const useEnvelope = sobre.activo !== false && !ns.state.preview;
    const entryVideo = firstText(entrada.video, entrada.src, video?.getAttribute("src"));
    const entryPoster = firstText(entrada.poster, posterFrame?.getAttribute("src"), video?.getAttribute("poster"));
    const hasEntryVideo = Boolean(video && entryVideo);
    let opened = false;
    let videoStarted = false;
    let fallbackTimer = 0;

    bindEntryViewportHeight();
    setText("envelope-kicker", sobre.kicker || "Invitación XV");
    setText("envelope-hint", sobre.hint || "Toca para abrir");
    setText("seal-initial", data.nombre.charAt(0).toUpperCase());
    setText("entrada-boton", firstText(entrada.boton, sobre.boton, sobre.hint, "Abrir invitación"));

    button?.setAttribute("aria-label", firstText(entrada.boton, sobre.boton, "Abrir invitación"));

    if (hasEntryVideo) {
      envelope?.classList.add("has-entry-video");
      video.setAttribute("src", entryVideo);
      if (entryPoster) video.setAttribute("poster", entryPoster);
      video.muted = true;
      video.playsInline = true;
      video.preload = "auto";
      video.removeAttribute("controls");
    } else {
      envelope?.classList.remove("has-entry-video");
    }

    if (posterFrame && entryPoster) {
      posterFrame.hidden = false;
      posterFrame.style.display = "";
      posterFrame.setAttribute("src", entryPoster);
    }

    function hidePosterFrame() {
      if (!posterFrame) return;
      posterFrame.hidden = true;
      posterFrame.style.display = "none";
    }

    const open = () => {
      if (opened) return;
      opened = true;
      window.clearTimeout(fallbackTimer);
      hidePosterFrame();
      envelope?.classList.remove("is-video-playing");
      video?.pause?.();
      if (invitation) invitation.hidden = false;
      document.body.classList.add("is-open");
      document.body.style.overflow = "";
      window.dispatchEvent(new Event("entradaInteraccion"));
      window.dispatchEvent(new Event("invitacionAbierta"));
      window.dispatchEvent(new Event("sobreAbierto"));
      ns.musica?.tryPlay?.();
      hideEnvelope(envelope, 720);
    };

    ns.overlay.open = open;

    if (!useEnvelope) {
      hideEnvelope(envelope, 0);
      open();
      return;
    }

    const startEntry = () => {
      if (opened || videoStarted) return;
      if (!hasEntryVideo || !firstText(video.getAttribute("src"), entryVideo)) {
        open();
        return;
      }

      videoStarted = true;
      hidePosterFrame();
      envelope?.classList.add("is-video-playing");
      window.dispatchEvent(new Event("entradaInteraccion"));
      ns.musica?.tryPlay?.();

      try {
        video.currentTime = 0;
      } catch (_) {}

      const finish = () => open();
      video.addEventListener("ended", finish, { once: true });
      video.addEventListener("error", finish, { once: true });
      fallbackTimer = window.setTimeout(finish, 9000);

      const playPromise = video.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(finish);
      }
    };

    button?.addEventListener("click", startEntry);
    envelope?.addEventListener("click", event => {
      if (event.target.closest("#music-toggle, [data-music]")) return;
      startEntry();
    });
    envelope?.addEventListener("keydown", event => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      startEntry();
    });
  }

  function hideEnvelope(envelope, delay) {
    if (!envelope) return;
    envelope.setAttribute("aria-hidden", "true");
    envelope.style.pointerEvents = "none";
    envelope.classList.add("is-leaving");
    window.setTimeout(() => {
      envelope.hidden = true;
      envelope.style.display = "none";
    }, delay);
  }

  function firstText(...values) {
    return values.find(value => typeof value === "string" && value.trim())?.trim() || "";
  }

  function bindEntryViewportHeight() {
    const root = document.documentElement;
    const update = () => {
      const viewport = window.visualViewport;
      const height = Math.ceil(viewport?.height || window.innerHeight || document.documentElement.clientHeight || 0);
      if (height > 0) root.style.setProperty("--entry-viewport-height", `${height}px`);
    };

    update();
    window.visualViewport?.addEventListener("resize", update);
    window.visualViewport?.addEventListener("scroll", update);
    window.addEventListener("resize", update);
    window.addEventListener("orientationchange", () => window.setTimeout(update, 120));
  }

  ns.overlay = { setup, open: null };
})();
