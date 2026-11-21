/* Tabla periódica del stack: una columna por familia, ficha ampliada del elemento elegido. */
var Tabla = (function () {
  "use strict";
  const { esc, logo } = Comun;
  const grilla = document.getElementById("grilla");
  const panel = document.getElementById("elemento");
  const filtros = document.getElementById("filtros");
  const F = DATOS.familias;
  const ORDEN = ["entrada", "backend", "frontend", "datos", "bases", "cloud"];
  const etapaDe = (fam) => DATOS.etapas.find((e) => e.fam === fam);
  const proyecto = (id) => DATOS.proyectos.find((p) => p.id === id);
  let numero = 0;

  grilla.innerHTML = ORDEN.map((fam) => {
    const items = DATOS.stack.filter((x) => x.fam === fam);
    const et = etapaDe(fam);
    return `<div class="familia" data-fam="${fam}" style="--fam:${F[fam].color}">
      <p class="familia__nom">${esc(F[fam].nombre)}<span>${esc(et.nombre)}</span></p>
      <ul>${items.map((x) => {
        numero += 1;
        return `<li><button type="button" class="el" id="el-${x.id}" data-id="${x.id}" aria-pressed="false">
          <span class="el__n">${numero}</span>${logo(x.icon, "el__logo")}
          <span class="el__sym">${esc(x.sym)}</span><span class="el__nom">${esc(x.name)}</span>
          <span class="el__masa" aria-label="${x.usa.length} proyectos">${x.usa.length || "·"}</span>
        </button></li>`;
      }).join("")}</ul></div>`;
  }).join("");

  filtros.innerHTML = `<button type="button" aria-pressed="true" data-fam="">Todas</button>` +
    ORDEN.map((f) => `<button type="button" aria-pressed="false" data-fam="${f}" style="--fam:${F[f].color}"><i aria-hidden="true"></i>${esc(F[f].nombre)}</button>`).join("");

  function filtrar(fam) {
    filtros.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.fam === fam)));
    grilla.querySelectorAll(".familia").forEach((g) => g.classList.toggle("apagada", !!fam && g.dataset.fam !== fam));
  }

  function elegir(id, desplazar = true) {
    const x = DATOS.stack.find((s) => s.id === id);
    if (!x) return;
    grilla.querySelectorAll(".el").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.id === id)));
    const et = etapaDe(x.fam), usa = x.usa.map(proyecto).filter(Boolean);
    panel.style.setProperty("--fam", F[x.fam].color);
    panel.innerHTML = `
      <div class="elemento__cabeza">${logo(x.icon, "elemento__logo")}<span class="elemento__sym" aria-hidden="true">${esc(x.sym)}</span></div>
      <h3 class="elemento__nom">${esc(x.name)}</h3>
      <p class="elemento__fam">${esc(F[x.fam].nombre)}, en la etapa de ${esc(et.nombre.toLowerCase())}</p>
      <p class="elemento__txt">${esc(x.txt)}</p>
      ${usa.length ? `<p class="elemento__sub">Lo uso en</p><ul class="elemento__usa">${usa.map((p) => `<li><a href="#proyectos" data-atlas="${p.id}">${esc(p.name)}</a></li>`).join("")}</ul>` : `<p class="elemento__sub">Lo practico en cursos y proyectos personales.</p>`}`;
    panel.classList.remove("entra");
    void panel.offsetWidth;
    panel.classList.add("entra");
    if (desplazar) document.getElementById("stack").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  grilla.addEventListener("click", (e) => {
    const b = e.target.closest(".el");
    if (b) elegir(b.dataset.id, false);
  });
  filtros.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b) filtrar(b.dataset.fam);
  });
  panel.addEventListener("click", (e) => {
    const a = e.target.closest("[data-atlas]");
    if (a) Atlas.elegir(a.dataset.atlas);
  });

  elegir("go", false);
  return { elegir };
})();
