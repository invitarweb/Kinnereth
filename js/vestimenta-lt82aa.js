(() => {
  "use strict";

  const ns = window.DemoInvitacion = window.DemoInvitacion || {};
  ns.secciones = ns.secciones || {};

  function render(data) {
    const { byId, hide, escapeHtml, safeColor } = ns.helpers;
    const box = byId("dress-content");
    const d = data.vestimenta;
    if (!box || (!d.titulo && !d.texto)) return hide("vestimenta");

    box.innerHTML = `
      ${d.icono ? `<div class="dress-icon"><img src="${escapeHtml(d.icono)}" alt="" loading="lazy"></div>` : ""}
      <h2>${escapeHtml(d.titulo || "Codigo de vestimenta")}</h2>
      <p>${escapeHtml(d.texto || "")}</p>
      ${swatches("Permitidos", d.permitidos, safeColor, escapeHtml)}
      ${swatches("Reservados", d.reservados, safeColor, escapeHtml, true)}
    `;
  }

  function swatches(title, colors, safeColor, escapeHtml, reserved = false) {
    if (!Array.isArray(colors) || !colors.length) return "";
    return `
      <div class="swatch-group ${reserved ? "is-reserved" : ""}">
        <strong>${escapeHtml(title)}</strong>
        <div>
          ${colors.map(item => `<i style="--swatch:${escapeHtml(safeColor(item.color))}" title="${escapeHtml(item.nombre || "")}"></i>`).join("")}
        </div>
      </div>
    `;
  }

  ns.secciones.vestimenta = { render };
})();
