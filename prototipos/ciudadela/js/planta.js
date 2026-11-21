/* Planta concentradora: diagrama de flujo en alzado, etapas y capa de instrumentación. */
var Planta = (function () {
  "use strict";
  const { esc, logo } = Comun;
  const E = DATOS.etapas;
  const dibujo = document.getElementById("planta-dibujo");
  const pasos = document.getElementById("etapas-pasos");
  const detalle = document.getElementById("etapas-detalle");
  const W = 1800, H = 600, SUELO = 560;
  let actual = "flotacion";

  const n1 = (v) => Math.round(v * 10) / 10;
  const icono = (clave, x, y, s) => {
    const i = window.ICONS && ICONS[clave];
    if (!i) return "";
    return `<svg x="${x - s / 2}" y="${y - s / 2}" width="${s}" height="${s}" viewBox="${i.viewBox || "0 0 24 24"}">${Comun.interior(i)}</svg>`;
  };
  const tag = (txt, x, y) => `<g class="pt-tag" transform="translate(${x} ${y})"><rect x="-30" y="-13" width="60" height="22" rx="2"/><text x="0" y="3" text-anchor="middle">${txt}</text></g>`;
  const nota = (txt, x, y, anc = "middle") => `<text class="pt-nota" x="${x}" y="${y}" text-anchor="${anc}">${esc(txt)}</text>`;

  function equipo(id, contenido, etiqueta) {
    const e = E.find((x) => x.id === id);
    return `<g class="equipo" data-etapa="${id}" tabindex="0" role="button" aria-label="${esc(e.nombre)}: ${esc(e.rol)}. Ver detalle">${contenido}${etiqueta || ""}</g>`;
  }

  function svg() {
    let s = `<svg class="pt" viewBox="0 16 ${W} ${H - 16}" role="group" aria-label="Diagrama de flujo de la planta concentradora, de la tolva de gruesos al despacho">`;
    s += `<defs>
      <pattern id="pt-tierra" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0V14" class="pt-rayado"/></pattern>
      <clipPath id="pt-molino"><ellipse cx="1025" cy="468" rx="86" ry="62"/></clipPath>
      <clipPath id="pt-celdas"><rect x="1252" y="404" width="246" height="132"/></clipPath>
      <marker id="pt-flecha" viewBox="0 0 10 10" refX="8" refY="5" markerUnits="userSpaceOnUse" markerWidth="14" markerHeight="14" orient="auto-start-reverse"><path d="M0 0L10 5 0 10z" class="pt-punta"/></marker>
      <marker id="pt-flecha-s" viewBox="0 0 10 10" refX="8" refY="5" markerUnits="userSpaceOnUse" markerWidth="10" markerHeight="10" orient="auto"><path d="M0 0L10 5 0 10z" class="pt-punta-s"/></marker>
    </defs>`;

    // suelo con rayado de corte, como en los planos
    s += `<rect class="pt-suelo" x="0" y="${SUELO}" width="${W}" height="${H - SUELO}"/><rect x="0" y="${SUELO}" width="${W}" height="${H - SUELO}" fill="url(#pt-tierra)"/><path class="pt-linea-suelo" d="M0 ${SUELO}H${W}"/>`;

    /* ---------- capa de control (detrás del proceso) ---------- */
    let c = `<g class="capa-control" id="capa">`;
    // sala de control arriba a la izquierda
    c += `<g class="pt-sala"><rect x="30" y="28" width="250" height="150" rx="4" class="pt-sala-caja"/>
      <rect x="48" y="48" width="140" height="78" rx="2" class="pt-pantalla"/>
      <path class="pt-traza" d="M56 110l14-8 12 6 14-22 12 10 14-4 14 12 14-18 18 6"/>
      <path class="pt-traza2" d="M56 118h124" />
      <rect x="200" y="48" width="62" height="78" rx="2" class="pt-pantalla"/>
      ${[0, 1, 2, 3, 4].map((i) => `<rect class="pt-barra" style="--h:${[0.8, 0.55, 0.65, 0.35, 0.25][i]}" x="${208 + i * 10.5}" y="56" width="7" height="62"/>`).join("")}
      <text class="pt-sala-txt" x="48" y="152">Sala de control (DCS)</text>
      <text class="pt-sala-sub" x="48" y="168">historiador + modelo</text></g>`;
    // bus de la red de control
    c += `<path class="pt-bus" d="M280 104H1760"/>${nota("Red de control", 300, 96, "start")}`;
    // modelo sobre el bus
    c += `<g class="pt-modelo"><rect x="1150" y="76" width="168" height="56" rx="4"/>
      <text x="1234" y="100" text-anchor="middle" class="pt-modelo-t">Sensor virtual</text>
      <text x="1234" y="119" text-anchor="middle" class="pt-modelo-s">predice la ley</text>
      ${icono("pytorch", 1166, 104, 20)}</g>`;
    // instrumentos ISA: círculo en cuadrado = función del DCS
    const inst = (id, x, y, haciaX, haciaY) => {
      const [a, b] = id.split("-");
      return `<path class="pt-senal" d="M${haciaX} ${haciaY}V${y + 22}M${x} ${y - 22}V104"/>
        ${haciaX !== x ? `<path class="pt-senal" d="M${haciaX} ${y + 22}H${x}V${y + 22}"/>` : ""}
        <g class="pt-inst" data-lazo="${id}"><rect x="${x - 22}" y="${y - 22}" width="44" height="44"/><circle cx="${x}" cy="${y}" r="20"/><path d="M${x - 20} ${y}H${x + 20}"/>
        <text x="${x}" y="${y - 5}" text-anchor="middle">${a}</text><text x="${x}" y="${y + 14}" text-anchor="middle">${b}</text></g>`;
    };
    c += inst("WIT-101", 520, 200, 520, 420);
    c += inst("LIC-102", 360, 200, 330, 250);
    c += inst("DIT-201", 1064, 200, 1064, 404);
    c += inst("AIC-301", 1450, 200, 1450, 400);
    c += inst("FIC-302", 1300, 200, 1300, 280);
    c += inst("LIC-401", 1610, 200, 1610, 470);
    // lazo del modelo: análisis de ley → modelo → dosis de xantato
    c += `<path class="pt-lazo" d="M1450 178V150H1318" marker-end="url(#pt-flecha-s)"/><path class="pt-lazo" d="M1150 104V150H1300V178" marker-end="url(#pt-flecha-s)"/>`;
    c += `</g>`;
    s += c;

    /* ---------- proceso ---------- */
    // 1. volquete y tolva de gruesos
    let a = `<path class="pt-rampa" d="M0 ${SUELO}V260H150L220 300V${SUELO}Z"/>`;
    a += `<g class="pt-volquete"><g class="pt-tolvita"><path class="pt-volq-caja" d="M60 196H168L176 236H64Z"/><path class="pt-rocas" d="M70 196q20-22 42-8q22-16 52 6"/></g>
      <path class="pt-volq-cab" d="M20 212h34v26H14v-14z"/><rect class="pt-volq-chasis" x="14" y="236" width="166" height="10"/><circle class="pt-rueda" cx="40" cy="252" r="10"/><circle class="pt-rueda" cx="140" cy="252" r="10"/><circle class="pt-rueda" cx="162" cy="252" r="10"/></g>`;
    a += `<g class="pt-caida">${[0, 1, 2, 3].map((i) => `<circle class="pt-roca" style="--d:${i * 0.35}s" cx="${222 + i * 8}" cy="246" r="${5 + (i % 2) * 2}"/>`).join("")}</g>`;
    a += `<path class="pt-acero" d="M222 250H356L316 360H262Z"/><path class="pt-acero-o" d="M262 360H316V384H262Z"/><path class="pt-patas" d="M232 262V${SUELO}M346 262V${SUELO}M232 420L346 330M346 420L232 330"/>`;
    s += equipo("tolva", a, tag("TG-01", 289, 236));

    // 2. chancadora de quijada
    let b = `<rect class="pt-base" x="262" y="${SUELO - 16}" width="166" height="16"/>`;
    b += `<path class="pt-chanc" d="M276 418H408V${SUELO - 16}H276Z"/><path class="pt-quijada-fija" d="M300 424L316 ${SUELO - 26}"/>`;
    b += `<g class="pt-quijada"><path d="M370 424L342 ${SUELO - 26}"/></g>`;
    b += `<g class="pt-volante"><circle cx="420" cy="452" r="30"/><path d="M420 422V482M390 452H450M399 431L441 473M441 431L399 473"/></g>`;
    b += `<path class="pt-alim" d="M289 384V418"/>`;
    s += equipo("chancado", b, tag("CH-01", 342, 404));

    // faja CV-01 hasta la zaranda
    s += `<g class="pt-faja"><path class="pt-faja-est" d="M402 548L622 320"/><path class="pt-faja-carga" d="M402 540L622 312"/><path class="pt-patas" d="M470 ${SUELO}V478M540 ${SUELO}V406M600 ${SUELO}V344"/></g>`;
    s += nota("Faja CV-01", 486, 540, "start");

    // 3. zaranda vibratoria y retorno de gruesos
    let z = `<path class="pt-patas" d="M640 ${SUELO}V340M748 ${SUELO}V364"/>`;
    z += `<g class="pt-zaranda"><path class="pt-acero" d="M612 300L760 330V350L612 322Z"/><path class="pt-malla" d="M622 307L752 333"/>${[0, 1, 2, 3, 4, 5].map((i) => `<path class="pt-resorte" d="M${636 + i * 22} ${322 + i * 4.4}v8"/>`).join("")}</g>`;
    z += `<path class="pt-retorno" d="M690 345Q560 470 420 515" marker-end="url(#pt-flecha)"/>`;
    s += equipo("cribado", z, tag("ZV-01", 690, 282));
    s += nota("Retorno de gruesos", 652, 470, "start");

    // tolva de finos (silo)
    s += `<path class="pt-tubo" d="M760 340H800V292"/><path class="pt-silo" d="M770 290H850V430L824 470H796L770 430Z"/><path class="pt-patas" d="M778 432V${SUELO}M842 432V${SUELO}"/>`;
    s += tag("TF-01", 810, 278);
    s += `<g class="pt-faja"><path class="pt-faja-est" d="M810 484L940 452"/><path class="pt-faja-carga" d="M810 476L940 444"/></g>`;

    // 4. molino de bolas con la carga de lenguajes
    const bolas = [];
    const L = DATOS.lenguajes;
    let n = 0;
    L.forEach(([nom, p, col]) => {
      const k = Math.max(1, Math.round(p / 3.2));
      for (let i = 0; i < k; i++) bolas.push(col);
      n += k;
    });
    const rnd = (i) => ((Math.sin(i * 12.9898) * 43758.5453) % 1 + 1) % 1;
    let carga = "";
    bolas.forEach((col, i) => {
      const ang = 0.15 + (i / bolas.length) * 2.7 + rnd(i) * 0.25, r = 16 + rnd(i + 7) * 52;
      const x = 1025 + Math.cos(ang) * r * 1.25, y = 468 + Math.sin(ang) * r * 0.82;
      carga += `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(6 + rnd(i + 3) * 3)}" fill="${col}" class="pt-bola"/>`;
    });
    let m = `<rect class="pt-base" x="930" y="${SUELO - 30}" width="190" height="30"/><path class="pt-patas" d="M946 ${SUELO - 30}L960 508M1104 ${SUELO - 30}L1090 508"/>`;
    m += `<ellipse class="pt-molino" cx="1025" cy="468" rx="92" ry="68"/>`;
    m += `<g clip-path="url(#pt-molino)"><g class="pt-carga">${carga}</g><g class="pt-forros">${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `<path d="M1025 468L${n1(1025 + Math.cos(i * 0.785) * 120)} ${n1(468 + Math.sin(i * 0.785) * 120)}"/>`).join("")}</g></g>`;
    m += `<ellipse class="pt-molino-borde" cx="1025" cy="468" rx="92" ry="68"/>`;
    m += `<g class="pt-corona"><circle cx="1128" cy="468" r="26"/><path d="M1128 442V494M1102 468H1154"/></g>`;
    m += `<path class="pt-tubo" d="M940 448H934"/>`;
    s += equipo("molienda", m, tag("MB-01", 1025, 382));

    // bomba e hidrociclón
    s += `<path class="pt-pulpa" d="M1110 520H1160V540"/><circle class="pt-bomba" cx="1170" cy="540" r="14"/><path class="pt-pulpa" d="M1184 540H1200V300H1176" marker-end="url(#pt-flecha)"/>`;
    s += `<g class="pt-ciclon"><path d="M1130 290H1176V320L1160 382H1146L1130 320Z"/><path class="pt-acero-o" d="M1136 282H1170V290H1136Z"/></g>`;
    s += `<path class="pt-pulpa pt-dash" d="M1153 384V420Q1120 440 1060 420" marker-end="url(#pt-flecha)"/>`;
    s += `<path class="pt-pulpa" d="M1153 282V262H1280V404" marker-end="url(#pt-flecha)"/>`;
    s += tag("HC-01", 1153, 270 - 26);
    
    // 5. flotación: reactivos, celdas y burbujas con lo que vale
    let f = `<g class="pt-reactivo"><rect x="1256" y="236" width="40" height="44" rx="3" class="pt-xantato"/>${nota("Xantato", 1248, 264, "end")}
      <rect x="1338" y="236" width="40" height="44" rx="3" class="pt-espumante"/>${nota("Espumante", 1386, 264, "start")}
      <path class="pt-dosis" d="M1276 280V398M1358 280V398"/></g>`;
    f += `<rect class="pt-celdas" x="1250" y="400" width="250" height="140"/>`;
    f += `<g clip-path="url(#pt-celdas)"><rect class="pt-pulpa-celda" x="1250" y="430" width="250" height="110"/><path class="pt-espuma" d="M1250 430${Array.from({ length: 21 }, (_, i) => `q6 -${7 + (i % 3) * 3} 12 0`).join("")}V410H1250Z"/>`;
    const valiosos = ["pytorch", "pandas", "scikitlearn", "paddlepaddle"];
    for (let i = 0; i < 16; i++) {
      const x = 1262 + rnd(i + 20) * 226, logoK = i % 4 === 0 ? valiosos[(i / 4) | 0] : null;
      f += `<g class="pt-burbuja" style="--d:${n1(-rnd(i + 40) * 4.5)}s;--x:${n1((rnd(i + 60) - 0.5) * 14)}px">`;
      f += logoK ? `<circle cx="${n1(x)}" cy="540" r="15" class="pt-burbuja-l"/>${icono(logoK, n1(x), 540, 19)}` : `<circle cx="${n1(x)}" cy="540" r="${n1(3 + rnd(i) * 3)}"/>`;
      f += `</g>`;
    }
    f += `</g>`;
    // lo que flotó: queda en la espuma y rebalsa a la canaleta
    f += valiosos.map((k, i) => `<g class="pt-flotado" style="--d:${i * 0.6}s"><circle cx="${1290 + i * 58}" cy="416" r="14"/>${icono(k, 1290 + i * 58, 416, 18)}</g>`).join("");
    f += `<path class="pt-tabique-celda" d="M1333 400V540M1416 400V540"/>`;
    f += [1291, 1374, 1457].map((x) => `<path class="pt-agitador" d="M${x} 386V500M${x - 14} 500h28"/><rect class="pt-motor" x="${x - 12}" y="372" width="24" height="16" rx="2"/>`).join("");
    f += `<path class="pt-canaleta" d="M1500 418h22v20h-22"/><path class="pt-pulpa" d="M1522 430Q1540 430 1540 470" marker-end="url(#pt-flecha)"/>`;
    f += `<rect class="pt-base" x="1244" y="${SUELO - 20}" width="262" height="20"/>`;
    f += nota("Rougher", 1291, 555) + nota("Rougher", 1374, 555) + nota("Cleaner", 1457, 555);
    s += equipo("flotacion", f, tag("FL-01", 1374, 354 - 6));

    // 6. espesador y filtro
    let es = `<path class="pt-espesador" d="M1540 470H1690V514L1640 536H1590L1540 514Z"/><path class="pt-agua" d="M1546 480H1684"/>`;
    es += `<path class="pt-puente" d="M1532 462H1698"/><rect class="pt-motor" x="1603" y="446" width="24" height="16" rx="2"/><g class="pt-rastra"><path d="M1615 462V520M1615 520L1560 508M1615 520L1670 508"/></g>`;
    es += `<path class="pt-patas" d="M1550 514V${SUELO}M1680 514V${SUELO}"/>`;
    es += `<path class="pt-pulpa" d="M1615 536V548H1700V470" marker-end="url(#pt-flecha)"/>`;
    es += `<g class="pt-filtro"><rect x="1700" y="420" width="66" height="50" rx="2"/>${[0, 1, 2, 3, 4].map((i) => `<path d="M${1710 + i * 12} 424V466"/>`).join("")}</g>`;
    es += `<path class="pt-agua-ret" d="M1690 476H1720" />`;
    s += equipo("espesado", es, tag("ES-01", 1615, 432 - 2));

    // 7. despacho: la torta sale a producción
    let d = `<path class="pt-pila" d="M1704 ${SUELO}Q1733 506 1762 ${SUELO}Z"/>`;
    d += `<g class="pt-nube"><path d="M1688 300a22 22 0 0 1 40-12a18 18 0 0 1 32 14a16 16 0 0 1-4 31h-66a17 17 0 0 1-2-33z"/><text x="1722" y="324" text-anchor="middle">a producción</text></g>`;
    d += `<path class="pt-subida" d="M1768 546C1792 500 1790 400 1752 354" marker-end="url(#pt-flecha)"/>`;
    s += equipo("despacho", d, tag("DS-01", 1733, 380));

    // corriente principal rotulada
    s += `<text class="pt-git" x="96" y="330" text-anchor="middle">git push</text>`;
    s += `</svg>`;
    return s;
  }

  /* Pasos y detalle de cada etapa */
  pasos.innerHTML = E.map((e, i) => `
    <button type="button" role="tab" id="paso-${e.id}" aria-controls="etapas-detalle" aria-selected="false" tabindex="-1" data-etapa="${e.id}" style="--fam:var(--fam-${e.fam === "lenguajes" ? "entrada" : e.fam})">
      <span class="paso__n">${String(i + 1).padStart(2, "0")}</span><span class="paso__nom">${esc(e.nombre)}</span><span class="paso__tag">${e.tag}</span>
    </button>`).join("");

  function contenidoEtapa(e) {
    if (e.fam === "lenguajes") {
      const tot = DATOS.lenguajes.reduce((a, l) => a + l[1], 0);
      return `<ul class="bolas">${DATOS.lenguajes.map(([n, p, c]) => `<li><span class="bolas__bola" style="--c:${c};--p:${(p / tot).toFixed(3)}"></span><span class="bolas__nom">${esc(n)}</span><b>${String(p).replace(".", ",")} %</b></li>`).join("")}</ul>`;
    }
    const items = DATOS.stack.filter((x) => x.fam === e.fam);
    return `<ul class="mosaico">${items.map((x) => `<li><a href="#el-${x.id}" data-elemento="${x.id}">${logo(x.icon, "logo--grande")}<span class="mosaico__nom">${esc(x.name)}</span><span class="mosaico__uso">${x.usa.length ? `${x.usa.length} ${x.usa.length === 1 ? "proyecto" : "proyectos"}` : "práctica y cursos"}</span></a></li>`).join("")}</ul>`;
  }

  function elegir(id, enfocar) {
    actual = id;
    const e = E.find((x) => x.id === id), i = E.indexOf(e);
    pasos.querySelectorAll("[role=tab]").forEach((b) => {
      const on = b.dataset.etapa === id;
      b.setAttribute("aria-selected", String(on));
      b.tabIndex = on ? 0 : -1;
      if (on && enfocar) b.focus();
    });
    dibujo.querySelectorAll(".equipo").forEach((g) => g.classList.toggle("elegido", g.dataset.etapa === id));
    detalle.setAttribute("aria-labelledby", "paso-" + id);
    const lazos = DATOS.lazos.filter((l) => l.etapa === id);
    detalle.innerHTML = `
      <div class="etapa__texto">
        <p class="etapa__cap">Etapa ${i + 1} de ${E.length}, equipo ${e.tag}</p>
        <h3 class="etapa__titulo">${esc(e.nombre)}</h3>
        <p class="etapa__rol">${esc(e.rol)}</p>
        <dl class="etapa__dl">
          <div><dt>En la planta</dt><dd>${esc(e.proceso)}</dd></div>
          <div><dt>En mi trabajo</dt><dd>${esc(e.lectura)}</dd></div>
          ${lazos.length ? `<div><dt>Instrumentos</dt><dd>${lazos.map((l) => `<span class="lazo-tag">${l.id}</span> ${esc(l.nombre)}`).join("<br>")}</dd></div>` : ""}
        </dl>
      </div>
      <div class="etapa__stack">${contenidoEtapa(e)}</div>`;
    detalle.classList.remove("entra");
    void detalle.offsetWidth;
    detalle.classList.add("entra");
  }

  pasos.addEventListener("click", (e) => {
    const b = e.target.closest("[role=tab]");
    if (b) elegir(b.dataset.etapa);
  });
  pasos.addEventListener("keydown", (e) => {
    const tabs = [...pasos.querySelectorAll("[role=tab]")], i = tabs.indexOf(document.activeElement);
    if (i < 0) return;
    const j = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
    if (j === undefined) return;
    e.preventDefault();
    elegir(tabs[(j + tabs.length) % tabs.length].dataset.etapa, true);
  });

  dibujo.innerHTML = svg();
  dibujo.addEventListener("click", (e) => {
    const g = e.target.closest(".equipo");
    if (g) elegir(g.dataset.etapa);
  });
  dibujo.addEventListener("keydown", (e) => {
    const g = e.target.closest(".equipo");
    if (g && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      elegir(g.dataset.etapa);
      document.getElementById("paso-" + g.dataset.etapa).focus();
    }
  });
  dibujo.addEventListener("pointerover", (e) => {
    const g = e.target.closest(".equipo");
    pasos.querySelectorAll("[role=tab]").forEach((b) => b.classList.toggle("asoma", !!g && b.dataset.etapa === g.dataset.etapa));
  });
  dibujo.addEventListener("pointerleave", () => pasos.querySelectorAll(".asoma").forEach((b) => b.classList.remove("asoma")));

  detalle.addEventListener("click", (e) => {
    const a = e.target.closest("[data-elemento]");
    if (a && window.Tabla) Tabla.elegir(a.dataset.elemento, false);
  });

  const capa = document.getElementById("capa-control");
  const aplicarCapa = () => dibujo.classList.toggle("sin-control", !capa.checked);
  capa.addEventListener("change", aplicarCapa);
  aplicarCapa();

  elegir(actual);
  return { elegir };
})();
