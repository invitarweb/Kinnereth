(() => {
  "use strict";

  const ns = window.DemoInvitacion = window.DemoInvitacion || {};
  ns.secciones = ns.secciones || {};

  const timelineFlowers = [
    "fotos/rosa-blanca.png",
    "fotos/ornamento-flores-blanco.png",
    "fotos/mariposa-negra-blanca.png",
    "fotos/rosa-blanca.png"
  ];

  function render(data) {
    const { byId, hide, escapeHtml } = ns.helpers;
    const list = byId("timeline-list");
    const items = Array.isArray(data.itinerario) ? data.itinerario.filter(item => item?.activo !== false) : [];
    if (!list || !items.length) return hide("itinerario");

    list.innerHTML = `
      <div class="timeline-flower-line" aria-hidden="true"></div>
      ${items.map((item, index) => {
        const side = index % 2 === 0 ? "right" : "left";
        const icon = item.icono ? `<div class="timeline-icon"><img src="${escapeHtml(item.icono)}" alt="" loading="lazy"></div>` : "";
        return `
      <article class="timeline-card timeline-card--${side}" style="--timeline-flower: url('${timelineFlowers[index % timelineFlowers.length]}')">
        <div class="timeline-flower" aria-hidden="true"></div>
        <div class="timeline-side">
          ${side === "left" ? icon : ""}
          <div class="timeline-info">
            <time>${escapeHtml(item.hora || "")}</time>
            <h3>${escapeHtml(item.titulo || "Actividad")}</h3>
          </div>
          ${side === "right" ? icon : ""}
        </div>
      </article>
      `;
      }).join("")}
    `;
  }

  ns.secciones.itinerario = { render };
})();
