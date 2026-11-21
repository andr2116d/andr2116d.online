/* Tema día/noche, balance de materia, pantalla de la sala de control y letreros de contacto. */
(function () {
  "use strict";
  const { esc, fmtMiles } = Comun;
  const raiz = document.documentElement;

  /* Tema */
  const boton = document.getElementById("tema");
  function pintarBoton() {
    const noche = raiz.dataset.tema === "noche";
    boton.setAttribute("aria-pressed", String(noche));
    boton.querySelector(".tema__txt").textContent = noche ? "Día" : "Noche";
    boton.setAttribute("aria-label", noche ? "Cambiar a tema de día" : "Cambiar a tema de noche");
  }
  boton.addEventListener("click", () => {
    raiz.dataset.tema = raiz.dataset.tema === "noche" ? "dia" : "noche";
    try { localStorage.setItem("tema", raiz.dataset.tema); } catch (e) {}
    pintarBoton();
    Mapa.dibujar();
  });
  pintarBoton();

  /* Balance de materia sobre un volumen de control */
  const formula = document.getElementById("formula");
  const flecha = (x1, y1, x2, y2) => `<path class="bm-flujo" d="M${x1} ${y1}L${x2} ${y2}" marker-end="url(#bm-p)"/>`;
  formula.innerHTML = `
    <defs><marker id="bm-p" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="8" markerHeight="8" orient="auto"><path d="M0 0L10 5 0 10z" class="bm-punta"/></marker></defs>
    <rect class="bm-vc" x="130" y="60" width="160" height="130" rx="4"/>
    <text class="bm-vc-t" x="210" y="54" text-anchor="middle">volumen de control</text>
    ${flecha(20, 100, 126, 100)}<text class="bm-t" x="20" y="88">Entrada</text><text class="bm-s" x="20" y="120">commits y datos</text>
    ${flecha(294, 150, 400, 150)}<text class="bm-t" x="400" y="138" text-anchor="end">Salida</text><text class="bm-s" x="400" y="170" text-anchor="end">deploys</text>
    <text class="bm-t" x="150" y="96">+ Generación</text><text class="bm-s" x="150" y="114">lo que aprendo</text>
    <text class="bm-t" x="150" y="148">− Consumo</text><text class="bm-s" x="150" y="166">bugs resueltos</text>
    <path class="bm-acum" d="M140 186h140" />
    <text class="bm-ec" x="210" y="236" text-anchor="middle">E − S + G − C = A</text>
    <text class="bm-s" x="210" y="262" text-anchor="middle">lo que se acumula es experiencia</text>`;

  /* Pantalla de la sala de control */
  const A = DATOS.actividad;
  const pct = Math.round((A.activos / A.dias) * 100);
  document.getElementById("kpis").innerHTML = [
    [fmtMiles(A.total), "t", "Tonelaje tratado", "contribuciones en 12 meses"],
    [A.racha, "días", "Operación continua", "racha más larga"],
    [pct, "%", "Disponibilidad", `${A.activos} de ${A.dias} días con actividad`],
  ].map(([v, u, k, s]) => `<div><dt>${k}</dt><dd><span class="kpi__v">${v}</span><span class="kpi__u">${u}</span><span class="kpi__s">${s}</span></dd></div>`).join("");

  document.getElementById("ley").innerHTML =
    `<div class="ley__barra">${DATOS.lenguajes.map(([n, p, c]) => `<span style="flex:${p};background:${c}"></span>`).join("")}</div>` +
    `<ul class="ley__lista">${DATOS.lenguajes.map(([n, p, c]) => `<li><i style="background:${c}"></i>${esc(n)} <b>${String(p).replace(".", ",")}</b></li>`).join("")}</ul>`;

  /* Cancha de mineral: el perfil de la pila es el año semana a semana */
  const sem = CAL.weeks.map((w) => w.reduce((a, b) => a + b, 0));
  const max = Math.max(...sem), VW = 640, VH = 150, B = 124, paso = VW / (sem.length - 1);
  const alto = (v) => (Math.sqrt(v / max) * (B - 14)).toFixed(1);
  let perfil = `M0 ${B}`;
  sem.forEach((v, i) => (perfil += `L${(i * paso).toFixed(1)} ${(B - alto(v)).toFixed(1)}`));
  perfil += `L${VW} ${B}Z`;
  const inicio = new Date(CAL.start + "T12:00:00");
  const MES = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
  let meses = "", ult = -1;
  sem.forEach((_, i) => {
    const d = new Date(inicio.getTime() + i * 7 * 864e5);
    if (d.getMonth() !== ult) { ult = d.getMonth(); meses += `<text x="${(i * paso).toFixed(1)}" y="${VH - 6}" class="ca-mes">${MES[ult]}</text>`; }
  });
  const zonas = sem.map((v, i) => {
    const d = new Date(inicio.getTime() + i * 7 * 864e5);
    return `<rect class="ca-zona" x="${(i * paso - paso / 2).toFixed(1)}" y="0" width="${paso.toFixed(1)}" height="${B}" data-v="${v}" data-f="${d.getDate()} ${MES[d.getMonth()]}"/>`;
  }).join("");
  const cancha = document.getElementById("cancha");
  cancha.innerHTML = `<svg viewBox="0 0 ${VW} ${VH}" role="img" aria-label="Contribuciones por semana durante el último año. Máximo: ${max} en una semana.">
      <path class="ca-pila" d="${perfil}"/><path class="ca-base" d="M0 ${B}H${VW}"/>${meses}
      <path class="ca-cursor" d="M0 0V${B}" visibility="hidden"/>${zonas}</svg>
    <p class="ca-dato" aria-live="polite">Pasa el cursor por la pila</p>`;
  const dato = cancha.querySelector(".ca-dato"), cursor = cancha.querySelector(".ca-cursor");
  cancha.addEventListener("pointerover", (e) => {
    const z = e.target.closest(".ca-zona");
    if (!z) return;
    const x = +z.getAttribute("x") + paso / 2;
    cursor.setAttribute("d", `M${x} 0V${B}`);
    cursor.setAttribute("visibility", "visible");
    dato.textContent = `Semana del ${z.dataset.f}: ${z.dataset.v} contribuciones`;
  });
  cancha.addEventListener("pointerleave", () => {
    cursor.setAttribute("visibility", "hidden");
    dato.textContent = "Pasa el cursor por la pila";
  });

  /* Letreros de la Panamericana Norte */
  const salidas = [
    ["GitHub", "andr2116d", "https://github.com/andr2116d", "Código y proyectos"],
    ["LinkedIn", "Johel Andreé Vargas", "https://www.linkedin.com/in/johel-andre%C3%A9-vargas-villanueva-2309862b8", "Perfil profesional"],
    ["Instagram", "@andvtr_2", "https://www.instagram.com/andvtr_2", "El día a día"],
    ["CV", "Descargar en PDF", "https://andr2116d.online/cv/", "Una hoja, en A4"],
  ];
  document.getElementById("letreros").innerHTML = salidas.map(([t, s, u, n], i) => `
    <a class="letrero" href="${u}" target="_blank" rel="noopener" style="--i:${i}">
      <span class="letrero__panel">
        <span class="letrero__escudo" aria-hidden="true">PE<br>1N</span>
        <span class="letrero__txt"><span class="letrero__t">${esc(t)}</span><span class="letrero__s">${esc(s)}</span></span>
        <svg class="letrero__flecha" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h14M13 6l6 6-6 6"/></svg>
        <span class="letrero__km">${esc(n)}</span>
      </span>
      <span class="letrero__postes" aria-hidden="true"></span>
    </a>`).join("");
})();
