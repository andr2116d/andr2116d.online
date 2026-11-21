/* Atlas de ciudadelas: índice de proyectos y una lámina con la planta de cada uno. */
var Atlas = (function () {
  "use strict";
  const { esc, logoDe, fmtK, pisos, ROMANO, barraLenguajes, tipo, TIPO, plano } = Comun;
  const lista = document.getElementById("atlas-lista");
  const lamina = document.getElementById("atlas-lamina");
  const P = DATOS.proyectos;

  lista.innerHTML = P.map((pr, k) => `
    <li role="presentation">
      <button type="button" role="tab" id="tab-${pr.id}" aria-controls="atlas-lamina" aria-selected="false" data-id="${pr.id}" tabindex="-1">
        <span class="atlas__num">${ROMANO[k]}</span>
        <span class="atlas__nom">${esc(pr.name)}</span>
        <span class="atlas__loc">${fmtK(pr.loc)}</span>
      </button>
    </li>`).join("");

  function flujo(pasos) {
    return `<ol class="flujo">${pasos.map((p) => `<li>${esc(p)}</li>`).join("")}</ol>`;
  }

  function elegir(id, enfocar) {
    const k = P.findIndex((p) => p.id === id);
    if (k < 0) return;
    const pr = P[k], t = pisos(pr.loc), [tipoNom, emb] = TIPO[tipo(pr)];
    lista.querySelectorAll("[role=tab]").forEach((b) => {
      const on = b.dataset.id === id;
      b.setAttribute("aria-selected", String(on));
      b.tabIndex = on ? 0 : -1;
      if (on && enfocar) b.focus();
    });
    lamina.setAttribute("aria-labelledby", "tab-" + id);
    lamina.innerHTML = `
      <div class="lamina__plano">${plano(pr)}</div>
      <div class="lamina__texto">
        <p class="lamina__cap">Ciudadela ${ROMANO[k]}, ${tipoNom.toLowerCase()}${pr.team ? ", en equipo" : ""}</p>
        <h3 class="lamina__titulo">${esc(pr.name)}</h3>
        <p class="lamina__lema">${esc(pr.tagline)}</p>
        <p>${esc(pr.es)}</p>
        <dl class="lamina__datos">
          <div><dt>Líneas de código</dt><dd>${fmtK(pr.loc)}</dd></div>
          <div><dt>Niveles de plataforma</dt><dd>${t}</dd></div>
          <div><dt>Emblema de la plaza</dt><dd>${emb}</dd></div>
        </dl>
        <p class="lamina__sub">Por dónde pasan los datos</p>
        ${flujo(pr.flujo)}
        ${barraLenguajes(pr.langs)}
        <ul class="chips">${pr.stack.map((s) => `<li>${logoDe(s, "logo--chip")}<span>${esc(s)}</span></li>`).join("")}</ul>
        <div class="ficha__acciones">
          <a class="boton" href="https://github.com/${pr.repo}" target="_blank" rel="noopener">Repositorio</a>
          ${pr.demo ? `<a class="boton boton--claro" href="https://${pr.demo}" target="_blank" rel="noopener">Abrir demo</a>` : ""}
          <button class="enlace" type="button" data-ver="${pr.id}">Ubicar en la ciudad</button>
        </div>
      </div>`;
    lamina.classList.remove("entra");
    void lamina.offsetWidth;
    lamina.classList.add("entra");
  }

  lista.addEventListener("click", (e) => {
    const b = e.target.closest("[role=tab]");
    if (b) elegir(b.dataset.id);
  });
  lista.addEventListener("keydown", (e) => {
    const tabs = [...lista.querySelectorAll("[role=tab]")];
    const i = tabs.indexOf(document.activeElement);
    if (i < 0) return;
    const j = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (j === undefined) return;
    e.preventDefault();
    elegir(tabs[(j + tabs.length) % tabs.length].dataset.id, true);
  });
  lamina.addEventListener("click", (e) => {
    const b = e.target.closest("[data-ver]");
    if (!b) return;
    document.getElementById("ciudadela").scrollIntoView({ behavior: "smooth" });
    setTimeout(() => Mapa.abrir(b.dataset.ver, b), 450);
  });

  elegir(P[0].id);
  return { elegir };
})();
