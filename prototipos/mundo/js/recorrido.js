/* Recorrido: arma el mundo, mueve la cámara según el paso visible, dibuja las marcas
   sobre el mapa y permite explorarlo libremente con una ficha por lugar. */
(function () {
  "use strict";
  const C = window.Ciudadela, K = C.K;
  const ANCHO = 2300, ALTO = 1300;
  const raiz = document.documentElement;
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const esMovil = () => innerWidth < 820;

  /* Paleta de día más cálida: tarde en la costa de Trujillo */
  Object.assign(K.PAL.light, {
    sky1: "#BFD3D8", sky2: "#F3DFC0", hill1: "#D6BB93", hill2: "#C6A47A", cloud: "#FBF6EC",
    sand: "#E6CC9E", beach: "#F0DDB7", floor: "#E9D5AF", gravel: "#DBC59D", pad: "#DED5C4", path: "#EFDEBD",
    at: "#DDB683", al: "#C69464", ar: "#9F7047", at2: "#E5C291", basel: "#B28B5D", baser: "#916D46",
    sea: "#3F8D8C", sea2: "#86BDB4", seaD: "#2C6B6D", foam: "#F8F3E8", sh: "rgba(70,40,15,.26)",
  });
  Object.assign(K.PAL.dark, { sh: "rgba(0,0,0,.3)" });

  K.setProjects(DATOS.proyectos);

  /* ---------- Mundo dentro de un shadow root, para que sus estilos no se mezclen ----------
     El mapa es estático. Mientras la cámara se mueve se muestra una copia en mapa de bits
     que solo se traslada y escala (trabajo de la GPU); al detenerse vuelve el SVG nítido. */
  const host = document.getElementById("mundo");
  const sombra = host.attachShadow({ mode: "open" });
  const ESTILO = `
    :host { display: block; position: relative; width: 100%; height: 100%; overflow: hidden; }
    svg { position: absolute; display: block; }
    svg.mapa { inset: 0; width: 100%; height: 100%; }
    canvas { position: absolute; left: 0; top: 0; transform-origin: 0 0; will-change: transform; visibility: hidden; pointer-events: none; }
    :host(.moviendo) canvas { visibility: visible; }
    :host(.moviendo) svg.mapa { visibility: hidden; }
    svg.vida { inset: auto; left: 0; top: 0; transform-origin: 0 0; overflow: visible; pointer-events: none; }
  `;
  /* Lo que se mueve solo vive en una capa aparte y pequeña: así el mapa grande no se repinta */
  const VIVOS = ".vivo, .wave, .steam, .flame, .led, .ripple, .hoist, .cable, .boatg, .bub, .bulb, .pkt, .mist, .gull, .vform, .flow, .cursor, .beacon, .carN, .carS";
  const ESTILO_MAPA = `
    svg.mapa *, svg.mapa *::before, svg.mapa *::after { animation: none !important; transition: none !important; }
    svg.mapa :is(.zone, .zona-extra) { cursor: pointer; }
    svg.mapa .zone .hl { opacity: 0; }
    svg.mapa .zone.activa .hl { opacity: 1; fill-opacity: .2; }
    svg.mapa .zona-extra.activa { filter: drop-shadow(0 0 2px #F2B54C) drop-shadow(0 0 6px rgba(242,181,76,.65)); }
    svg.mapa :is(.lab, .lead, .leaddot, .step, .tick, .tickon) { display: none; }
    svg.mapa :is(.luz, .sombras) { pointer-events: none; }
    svg.mapa :is(${VIVOS}) { visibility: hidden; }
  `;
  // zona del mundo que se pinta en el mapa de bits, con margen alrededor del lienzo
  const RB = [-700, -450, ANCHO + 1400, ALTO + 900];
  let bits = null, vida = null, bitsListo = false, version = 0, escala = 1;

  function dibujar() {
    const tema = raiz.dataset.tema === "noche" ? "dark" : "light";
    let svg = C.build("es", tema, { mundo: true, realista: true, ancho: ANCHO, alto: ALTO, wx: 64, extra: (k) => Distritos.dibujar(k, tema) });
    svg = svg.replace("</style>", Distritos.css(tema) + "</style>");
    const estilos = [...svg.matchAll(/<style>([\s\S]*?)<\/style>/g)].map((m) => m[1]).join("");
    svg = svg.replace("<svg ", '<svg class="mapa" ').replace("</style>", ESTILO_MAPA + "</style>");
    sombra.innerHTML = `<style>${ESTILO}</style><canvas></canvas>` + svg.replace("<svg ", '<svg preserveAspectRatio="xMidYMid slice" ') +
      `<svg class="vida" xmlns="http://www.w3.org/2000/svg" viewBox="${RB.join(" ")}" width="${RB[2]}" height="${RB[3]}" aria-hidden="true"><style>${estilos}${Vida.css(tema)}${quieto ? "*{animation:none!important}" : ""}</style>${Vida.svg(K)}</svg>`;
    lienzo = sombra.querySelector("svg.mapa");
    vida = sombra.querySelector("svg.vida");
    bits = sombra.querySelector("canvas");
    // copia lo que se mueve a la capa de vida, con la transformación de su grupo
    const raizCTM = lienzo.getScreenCTM();
    if (raizCTM) {
      const inv = raizCTM.inverse();
      [...lienzo.querySelectorAll(VIVOS)].filter((n) => !n.parentElement.closest(VIVOS)).forEach((n) => {
        const m = inv.multiply(n.parentElement.getScreenCTM());
        const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
        g.setAttribute("transform", `matrix(${m.a} ${m.b} ${m.c} ${m.d} ${m.e} ${m.f})`);
        g.appendChild(n.cloneNode(true));
        vida.appendChild(g);
      });
    }
    if (quieto) vida.pauseAnimations();
    bitsListo = false;
    asentar();
    marcar();
    const v = ++version;
    setTimeout(() => rasterizar(svg, v), 250);
  }

  async function rasterizar(svg, v) {
    const S = esMovil() ? 0.7 : 1;
    const txt = svg.replace(`width="${ANCHO}" height="${ALTO}" viewBox="0 0 ${ANCHO} ${ALTO}"`, `width="${RB[2] * S}" height="${RB[3] * S}" viewBox="${RB.join(" ")}"`);
    const url = URL.createObjectURL(new Blob([txt], { type: "image/svg+xml" }));
    try {
      const img = new Image();
      img.src = url;
      await img.decode();
      if (v !== version) return;
      bits.width = RB[2] * S; bits.height = RB[3] * S;
      bits.style.width = RB[2] + "px"; bits.style.height = RB[3] + "px";
      bits.getContext("2d").drawImage(img, 0, 0, bits.width, bits.height);
      bitsListo = true;
      escala = S;
      dibujarMini();
    } catch (e) {
      bitsListo = false;
    } finally {
      URL.revokeObjectURL(url);
    }
  }

  /* ---------- Cámara ---------- */
  let lienzo = null, vista = [0, 0, ANCHO, ALTO], destino = vista.slice(), anim = null;
  // cámara libre del modo explorar: objetivo, inercia y bucle propio
  let obj = null, vel = { x: 0, y: 0 }, bucle = 0;

  function cajaMundo([x0, y0, x1, y1, alto = 2], este) {
    const ps = [];
    const toma = () => [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].forEach(([x, y]) => { ps.push(K.P(x, y, 0)); ps.push(K.P(x, y, alto)); });
    if (este) K.east(toma); else toma();
    const xs = ps.map((p) => p[0]), ys = ps.map((p) => p[1]);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)];
  }
  const ESTE = new Set(["servidores", "obra"]);
  function cajaDe(cam) {
    if (cam.pantalla) return cam.pantalla.slice();
    if (cam.cajas) {
      const bs = cam.cajas.map(([x0, y0, x1, y1, alto, este]) => cajaMundo([x0, y0, x1, y1, alto], este));
      const x0 = Math.min(...bs.map((b) => b[0])), y0 = Math.min(...bs.map((b) => b[1]));
      return [x0, y0, Math.max(...bs.map((b) => b[0] + b[2])) - x0, Math.max(...bs.map((b) => b[1] + b[3])) - y0];
    }
    if (cam.mundo) return cajaMundo(cam.mundo, cam.este);
    const r = K.REGION[cam.zona];
    return cajaMundo([r[0], r[1], r[2], r[3], 2.6], ESTE.has(cam.zona));
  }

  /* Parte del escenario que deja libre la tarjeta del capítulo actual */
  function zonaLibre() {
    const vw = innerWidth, vh = innerHeight;
    const t = secciones[actual.c] && secciones[actual.c].querySelector(".tarjeta");
    if (explorando || !t) return { x: 0, y: 0.08, w: 1, h: 0.92 };
    const cam = pasoActual().camara;
    if (cam.libre && !esMovil()) return cam.libre;
    const r = t.getBoundingClientRect();
    if (esMovil()) { const alto = Math.max(0.3, Math.min(0.62, (vh - r.height - 24) / vh)); return { x: 0, y: 0.06, w: 1, h: alto - 0.06 }; }
    const x = Math.min(0.6, (r.right + 20) / vw);
    return { x, y: 0.08, w: 1 - x - 24 / vw, h: 0.9 };
  }

  function encuadre(cam) {
    let [x, y, w, h] = cajaDe(cam);
    const aire = cam.aire || 1;
    const cx = x + w / 2, cy = y + h / 2;
    w *= aire; h *= aire;
    const vw = innerWidth, vh = innerHeight, libre = zonaLibre();
    const aspecto = (vw * libre.w) / (vh * libre.h);
    if (w / h > aspecto) h = w / aspecto; else w = h * aspecto;
    const VW = w / libre.w, VH = h / libre.h;
    return [cx - w / 2 - libre.x * VW, cy - h / 2 - libre.y * VH, VW, VH];
  }

  /* De coordenadas del SVG a píxeles de pantalla (preserveAspectRatio slice) */
  function aPantalla([sx, sy], v = vista) {
    const W = host.clientWidth, H = host.clientHeight, k = Math.max(W / v[2], H / v[3]);
    return [(sx - v[0]) * k + (W - v[2] * k) / 2, (sy - v[1]) * k + (H - v[3] * k) / 2];
  }

  let moviendo = false;
  function empezar() {
    if (moviendo || !bitsListo || quieto) return;
    moviendo = true;
    host.classList.add("moviendo");
  }
  /* Deja el SVG nítido en la vista actual */
  function asentar() {
    moviendo = false;
    host.classList.remove("moviendo");
    aplicarVista(vista);
  }

  function aplicarVista(v) {
    if (!lienzo) return;
    const W = host.clientWidth, H = host.clientHeight;
    const k = Math.max(W / v[2], H / v[3]);
    const mover = `translate(${((W - v[2] * k) / 2 + (RB[0] - v[0]) * k).toFixed(2)}px, ${((H - v[3] * k) / 2 + (RB[1] - v[1]) * k).toFixed(2)}px) scale(${k.toFixed(5)})`;
    vida.style.transform = mover;
    if (moviendo) bits.style.transform = mover;
    else lienzo.setAttribute("viewBox", v.map((n) => n.toFixed(1)).join(" "));
    // lo que queda detrás de la tarjeta tampoco se marca
    const t = !explorando && secciones[actual.c].querySelector(".tarjeta"), r = t && t.getBoundingClientRect();
    marcas.forEach((m) => {
      const [x, y] = aPantalla(m.svg, v);
      m.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      const tapada = r && (esMovil() ? y > r.top - 6 : x < r.right + 24 && y > r.top - 40 && y < r.bottom + 40);
      m.el.classList.toggle("marca--fuera", tapada || x < 12 || x > W - 12 || y < 40 || y > H - 8);
    });
  }

  function irA(v, dur = 1100) {
    destino = v;
    cancelAnimationFrame(anim);
    cancelAnimationFrame(bucle); bucle = 0; obj = null; vel = { x: 0, y: 0 };
    if (quieto) { vista = v.slice(); asentar(); return; }
    empezar();
    const desde = vista.slice(), t0 = performance.now();
    const paso = (t) => {
      const u = Math.min(1, (t - t0) / dur), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
      vista = desde.map((a, i) => a + (v[i] - a) * e);
      if (explorando) pintarMini();
      if (u < 1) { aplicarVista(vista); anim = requestAnimationFrame(paso); } else asentar();
    };
    anim = requestAnimationFrame(paso);
  }

  /* ---------- Marcas sobre el mapa ---------- */
  const capaMarcas = document.getElementById("marcas");
  const marcas = LUGARES.map((l) => {
    const el = document.createElement("button");
    el.type = "button";
    el.className = `marca marca--${l.grupo}`;
    el.dataset.lugar = l.id;
    el.dataset.ver = l.ver.join(" ");
    if (l.lado) el.dataset.lado = l.lado;
    if (l.menor) el.classList.add("marca--menor");
    el.innerHTML = `<span class="marca__caja"><span class="marca__cap">${l.cap}</span><span class="marca__nom">${l.nombre}</span></span>`;
    capaMarcas.appendChild(el);
    let svg = null;
    const pos = l.en();
    if (l.este) K.east(() => { svg = K.P(...pos); }); else svg = K.P(...pos);
    return { el, svg, lugar: l };
  });
  capaMarcas.addEventListener("click", (e) => {
    const b = e.target.closest(".marca");
    if (b) ir(LUGARES.find((l) => l.id === b.dataset.lugar).ir);
  });

  /* ---------- Capítulos ---------- */
  const relato = document.getElementById("relato");
  relato.innerHTML = CAPITULOS.map((c, i) => {
    const varios = c.pasos.length > 1;
    const tabs = c.pestanas ? `<div class="pestanas" role="tablist" aria-label="${c.titulo}">${c.pasos.map((p, k) => `<button type="button" role="tab" data-ir="${c.id}:${p.id}"${k ? "" : ' aria-selected="true"'}>${p.tab}${p.nombre && p.nombre !== p.tab ? `<span>${p.nombre}</span>` : ""}</button>`).join("")}</div>` : "";
    const vistas = c.pasos.some((p) => p.html) ? `<div class="vistas">${c.pasos.map((p, k) => `<div class="vista" id="${c.id === "proyectos" ? "p-" : ""}${p.id}" data-paso="${k}"${k ? " hidden" : ""}>${p.html}</div>`).join("")}</div>` : "";
    return `
    <section class="capitulo capitulo--${c.id}${varios ? " capitulo--pasos" : ""}" id="${c.id}" data-c="${i}" aria-labelledby="${c.id}-t" style="--pasos:${c.pasos.length}">
      <div class="capitulo__fijo"><article class="tarjeta${c.ancho ? " tarjeta--ancha" : ""}${c.tabla ? " tarjeta--tabla" : ""}">${c.cabeza.replace(/<(h1|h2)([^>]*)>/, `<$1$2 id="${c.id}-t">`)}${tabs}${vistas}${varios ? `
        <div class="pasos-nav"><button type="button" class="pasos-nav__b" data-mover="-1" aria-label="Paso anterior">Anterior</button><span class="pasos-nav__n" aria-live="polite">1 de ${c.pasos.length}</span><button type="button" class="pasos-nav__b" data-mover="1" aria-label="Paso siguiente">Siguiente</button></div>` : ""}</article>${i === 0 ? `
        <a class="bajar" href="#${CAPITULOS[1].id}" data-ir="${CAPITULOS[1].id}:${CAPITULOS[1].pasos[0].id}">Baja para recorrer la ciudad</a>` : ""}</div>
      <div class="capitulo__pasos" aria-hidden="true">${c.pasos.map((p, k) => `<div class="paso" data-c="${i}" data-p="${k}"></div>`).join("")}</div>
    </section>`;
  }).join("");
  const secciones = [...relato.querySelectorAll(".capitulo")];
  ELEMENTOS.iniciar(document.getElementById("stack"));

  const indice = document.getElementById("indice");
  indice.innerHTML = `<ol>${CAPITULOS.slice(1).map((c) => `<li><a href="#${c.id}" data-c="${c.id}">${c.titulo}</a></li>`).join("")}</ol>`;
  indice.addEventListener("click", (e) => { const a = e.target.closest("a[data-c]"); if (a) { e.preventDefault(); if (explorando) salirExplorar(); ir([a.dataset.c]); } });

  /* Progreso de lectura */
  const progreso = document.getElementById("progreso");
  let pidiendo = false;
  addEventListener("scroll", () => {
    if (pidiendo) return;
    pidiendo = true;
    requestAnimationFrame(() => {
      pidiendo = false;
      const total = document.documentElement.scrollHeight - innerHeight;
      progreso.style.transform = `scaleX(${total > 0 ? (scrollY / total).toFixed(4) : 0})`;
      raiz.classList.toggle("bajado", scrollY > 40);
    });
  }, { passive: true });

  let actual = { c: 0, p: 0 };
  const pasoActual = () => CAPITULOS[actual.c].pasos[actual.p];

  function marcar() {
    const cap = CAPITULOS[actual.c], p = pasoActual();
    sombra.querySelectorAll(".activa").forEach((e) => e.classList.remove("activa"));
    if (!explorando) {
      if (p.zona) sombra.querySelectorAll(`.zone[data-zone="${p.zona}"]`).forEach((e) => e.classList.add("activa"));
      (p.extra || [p.zona]).forEach((z) => sombra.querySelectorAll(`.zona-extra[data-zona="${z}"]`).forEach((e) => e.classList.add("activa")));
    }
    capaMarcas.dataset.ver = explorando ? "explora" : cap.marcas.join(" ");
    marcas.forEach((m) => m.el.classList.toggle("activa", !explorando && (m.lugar.id === p.id || (cap.id === "sala" && m.lugar.id === "d-sala"))));
    indice.querySelectorAll("a").forEach((a) => a.toggleAttribute("aria-current", a.dataset.c === cap.id));
    const sec = secciones[actual.c];
    sec.querySelectorAll(".vista").forEach((v) => (v.hidden = +v.dataset.paso !== actual.p));
    sec.querySelectorAll(".pestanas button").forEach((b, k) => b.setAttribute("aria-selected", String(k === actual.p)));
    const n = sec.querySelector(".pasos-nav__n");
    if (n) {
      n.textContent = `${actual.p + 1} de ${cap.pasos.length}`;
      sec.querySelector('[data-mover="-1"]').disabled = actual.p === 0;
      sec.querySelector('[data-mover="1"]').disabled = actual.p === cap.pasos.length - 1;
    }
    if (cap.tabla) sec.classList.add("visto");
  }

  /* Pasar de paso con los botones o con las flechas del teclado */
  function mover(d) {
    const cap = CAPITULOS[actual.c], p = actual.p + d;
    if (cap.pasos.length > 1 && p >= 0 && p < cap.pasos.length) ir([cap.id, cap.pasos[p].id]);
  }
  relato.addEventListener("click", (e) => { const b = e.target.closest("[data-mover]"); if (b) mover(+b.dataset.mover); });
  addEventListener("keydown", (e) => {
    if (explorando || e.altKey || e.metaKey || e.ctrlKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if (e.key === "ArrowRight") { mover(1); e.preventDefault(); }
    if (e.key === "ArrowLeft") { mover(-1); e.preventDefault(); }
  });

  function activar(c, p) {
    if (c === actual.c && p === actual.p && lienzo && lienzo.getAttribute("viewBox")) return;
    const cambiaCap = c !== actual.c;
    actual = { c, p };
    marcar();
    if (cambiaCap) { const t = secciones[c].querySelector(".tarjeta"); t.classList.remove("entra"); void t.offsetWidth; t.classList.add("entra"); }
    if (!explorando) irA(encuadre(pasoActual().camara));
  }

  const obs = new IntersectionObserver((ents) => {
    ents.forEach((e) => { if (e.isIntersecting) activar(+e.target.dataset.c, +e.target.dataset.p); });
  }, { rootMargin: "-50% 0px -50% 0px" });
  relato.querySelectorAll(".paso").forEach((s) => obs.observe(s));
  addEventListener("resize", () => { if (!explorando) { vista = encuadre(pasoActual().camara); destino = vista.slice(); } asentar(); });

  /* Lleva a un paso del recorrido, o abre su ficha si se está explorando */
  function ir([capId, pasoId]) {
    const c = CAPITULOS.findIndex((x) => x.id === capId);
    if (c < 0) return;
    const p = Math.max(0, CAPITULOS[c].pasos.findIndex((x) => x.id === pasoId));
    if (explorando) { abrirFicha(c, p); return; }
    const paso = secciones[c].querySelectorAll(".paso")[p];
    const top = secciones[c].offsetTop, y = p ? paso.offsetTop + top - innerHeight / 2 + 24 : top;
    scrollTo({ top: Math.max(top, y), behavior: quieto ? "auto" : "smooth" });
  }
  relato.addEventListener("click", (e) => {
    const a = e.target.closest("[data-ir]");
    if (a) { e.preventDefault(); ir(a.dataset.ir.split(":")); return; }
    if (e.target.closest("[data-explorar]")) entrarExplorar();
  });

  /* Tocar un lugar del mundo lleva a su paso */
  const ZONA = { nikan: ["quien", "sobre-mi"], reactores: ["quien", "quimica"], servidores: ["quien", "sistemas"], obra: ["proyectos", "obra"],
    control: ["sala", "sala"] };
  ["mina", "tolva", "chancado", "planta", "cribado", "molienda", "flotacion", "espesado", "despacho"].forEach((z) => (ZONA[z] = ["stack", "stack"]));
  DATOS.proyectos.forEach((p) => (ZONA[p.id] = ["proyectos", p.id]));
  sombra.addEventListener("click", (e) => {
    if (arrastre.movido) return;
    const z = e.target.closest && e.target.closest("[data-zone],[data-zona]");
    const destinoZona = z && ZONA[z.dataset.zone || z.dataset.zona];
    if (destinoZona) ir(destinoZona);
  });

  /* ---------- Explorar: el mapa entero, todas las marcas y una ficha por lugar ---------- */
  let explorando = false;
  const bExplorar = document.getElementById("explorar"), panelExplora = document.getElementById("explora"), ficha = document.getElementById("ficha");
  const arrastre = { activo: false, movido: false, x: 0, y: 0, v: null };
  // en pantallas angostas el mundo entero queda diminuto: se empieza por la ciudad y la planta
  const vistaTotal = () => (esMovil() ? { pantalla: [260, 300, 1150, 760] } : { pantalla: [40, 140, 2220, 1060] });

  function entrarExplorar() {
    explorando = true;
    raiz.classList.add("explorando");
    bExplorar.setAttribute("aria-pressed", "true");
    panelExplora.hidden = false;
    ayuda.classList.remove("oculta");
    clearTimeout(ayudaT); ayudaT = setTimeout(ocultarAyuda, 6000);
    dibujarMini();
    marcar();
    irA(encuadre(vistaTotal()), 900);
  }
  function salirExplorar() {
    explorando = false;
    raiz.classList.remove("explorando");
    bExplorar.setAttribute("aria-pressed", "false");
    panelExplora.hidden = true;
    cerrarFicha();
    marcar();
    irA(encuadre(pasoActual().camara), 900);
  }
  function abrirFicha(c, p) {
    const cap = CAPITULOS[c], paso = cap.pasos[p];
    const cuerpo = paso.html || cap.ficha || `<h3>${cap.titulo}</h3>${cap.cabeza.replace(/<h[12][^>]*>.*?<\/h[12]>/, "")}`;
    ficha.querySelector(".ficha__cuerpo").innerHTML = cuerpo.replace(/\sid="[^"]*"/g, "");
    ficha.querySelector("[data-recorrido]").dataset.destino = `${cap.id}:${paso.id}`;
    ficha.hidden = false;
    ficha.scrollTop = 0;
    sombra.querySelectorAll(".activa").forEach((e) => e.classList.remove("activa"));
    if (paso.zona) sombra.querySelectorAll(`.zone[data-zone="${paso.zona}"]`).forEach((e) => e.classList.add("activa"));
    (paso.extra || [paso.zona]).forEach((z) => sombra.querySelectorAll(`.zona-extra[data-zona="${z}"]`).forEach((e) => e.classList.add("activa")));
    marcas.forEach((m) => m.el.classList.toggle("activa", m.lugar.ir[0] === cap.id && m.lugar.ir[1] === paso.id));
    // la cámara se acerca dejando libre el lado de la ficha
    const cam = paso.camara;
    if (cam && !cam.pantalla) {
      let [x, y, w, h] = cajaDe(cam);
      const libre = esMovil() ? { x: 0, y: 0.08, w: 1, h: 0.4 } : { x: 0.02, y: 0.1, w: 0.62, h: 0.86 };
      const cx = x + w / 2, cy = y + h / 2; w *= 1.8; h *= 1.8;
      const asp = (innerWidth * libre.w) / (innerHeight * libre.h);
      if (w / h > asp) h = w / asp; else w = h * asp;
      const VW = w / libre.w, VH = h / libre.h;
      irA([cx - w / 2 - libre.x * VW, cy - h / 2 - libre.y * VH, VW, VH], 900);
    }
  }
  function cerrarFicha() { ficha.hidden = true; marcas.forEach((m) => m.el.classList.remove("activa")); }

  bExplorar.addEventListener("click", () => (explorando ? salirExplorar() : entrarExplorar()));
  document.getElementById("volver").addEventListener("click", salirExplorar);
  ficha.querySelector(".ficha__cerrar").addEventListener("click", () => { cerrarFicha(); irA(encuadre(vistaTotal()), 800); });
  ficha.querySelector("[data-recorrido]").addEventListener("click", (e) => { const d = e.currentTarget.dataset.destino.split(":"); salirExplorar(); ir(d); });
  ficha.addEventListener("click", (e) => { const a = e.target.closest("[data-ir]"); if (a) { e.preventDefault(); ir(a.dataset.ir.split(":")); } });
  panelExplora.querySelectorAll("[data-lugar]").forEach((b) => b.addEventListener("click", () => ir(LUGARES.find((l) => l.id === b.dataset.lugar).ir)));
  addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !explorando) return;
    if (!ficha.hidden) { cerrarFicha(); irA(encuadre(vistaTotal()), 800); } else salirExplorar();
  });

  /* ---------- Cámara libre: arrastre con inercia, zoom hacia el cursor, gestos y teclado ----------
     La cámara se describe por su centro (x, y) en unidades del mapa y su escala s en píxeles por unidad. */
  const Wp = () => host.clientWidth, Hp = () => host.clientHeight;
  const camDe = (v) => ({ x: v[0] + v[2] / 2, y: v[1] + v[3] / 2, s: Math.max(Wp() / v[2], Hp() / v[3]) });
  const vistaDe = (c) => [c.x - Wp() / (2 * c.s), c.y - Hp() / (2 * c.s), Wp() / c.s, Hp() / c.s];
  const entre = (v, a, b) => Math.min(b, Math.max(a, v));
  const sMin = () => (esMovil() ? Wp() / 1300 : Math.min(Wp() / (ANCHO + 300), Hp() / (ALTO + 100)));
  const sMax = () => (esMovil() ? 2.6 : 3.4);
  // el centro de la cámara no sale del terreno: el paralelogramo que va de los reactores a la mina y del cerro al mar
  const TERRENO = (() => { const wx = 60 + K.getEX() * 1.6; return [[0.5, 0.5], [wx, 0.5], [wx, 19.5], [0.5, 19.5]].map(([x, y]) => K.P(x, y, 0)); })();
  function dentro([x, y]) {
    let fuera = false;
    for (let i = 0; i < 4; i++) { const [ax, ay] = TERRENO[i], [bx, by] = TERRENO[(i + 1) % 4]; if ((bx - ax) * (y - ay) - (by - ay) * (x - ax) < 0) fuera = true; }
    if (!fuera) return [x, y];
    let mejor = null, d = Infinity;
    for (let i = 0; i < 4; i++) {
      const [ax, ay] = TERRENO[i], [bx, by] = TERRENO[(i + 1) % 4], L = (bx - ax) ** 2 + (by - ay) ** 2;
      const t = entre(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / L, 0, 1), q = [ax + (bx - ax) * t, ay + (by - ay) * t], dq = Math.hypot(q[0] - x, q[1] - y);
      if (dq < d) { d = dq; mejor = q; }
    }
    return mejor;
  }
  const limitar = (c) => { const [x, y] = dentro([c.x, c.y]); return { s: entre(c.s, sMin(), sMax()), x, y }; };

  function verCam(c) {
    vista = destino = vistaDe(c);
    empezar();
    aplicarVista(vista);
    pintarMini();
  }
  /* Acerca la cámara al objetivo de forma suave; también aplica la inercia al soltar */
  function tick() {
    bucle = 0;
    if (!obj) return;
    if (vel.x || vel.y) {
      obj = { ...obj, x: obj.x + vel.x, y: obj.y + vel.y };
      vel = { x: vel.x * 0.88, y: vel.y * 0.88 };
      if (Math.hypot(vel.x, vel.y) * obj.s < 0.25) vel = { x: 0, y: 0 };
    }
    obj = limitar(obj);
    const c = camDe(vista), t = 0.2;
    let n = { s: Math.exp(Math.log(c.s) + (Math.log(obj.s) - Math.log(c.s)) * t), x: c.x + (obj.x - c.x) * t, y: c.y + (obj.y - c.y) * t };
    const listo = !vel.x && !vel.y && Math.abs(n.s / obj.s - 1) < 0.002 && Math.hypot(n.x - obj.x, n.y - obj.y) * n.s < 0.4;
    if (listo) n = obj;
    verCam(n);
    if (listo) asentar(); else bucle = requestAnimationFrame(tick);
  }
  function animar() {
    cancelAnimationFrame(anim);
    if (quieto) { obj = limitar(obj); vel = { x: 0, y: 0 }; verCam(obj); asentar(); return; }
    if (!bucle) bucle = requestAnimationFrame(tick);
  }
  /* Zoom que deja fijo el punto del mapa que está bajo el cursor */
  function zoomEn(f, px = Wp() / 2, py = Hp() / 2) {
    const b = obj || camDe(vista), s2 = entre(b.s * f, sMin(), sMax());
    const X = b.x + (px - Wp() / 2) / b.s, Y = b.y + (py - Hp() / 2) / b.s;
    obj = { s: s2, x: X - (px - Wp() / 2) / s2, y: Y - (py - Hp() / 2) / s2 };
    vel = { x: 0, y: 0 };
    animar();
  }
  function desplazar(dx, dy, suave = true) {
    const b = obj || camDe(vista);
    obj = limitar({ ...b, x: b.x + dx / b.s, y: b.y + dy / b.s });
    vel = { x: 0, y: 0 };
    if (suave) animar(); else { cancelAnimationFrame(bucle); bucle = 0; verCam(obj); }
  }

  const ayuda = document.getElementById("explora-ayuda");
  let ayudaT = 0;
  function ocultarAyuda() { ayuda.classList.add("oculta"); }

  panelExplora.querySelectorAll("[data-zoom]").forEach((b) => b.addEventListener("click", () => zoomEn(+b.dataset.zoom > 0 ? 1.6 : 1 / 1.6)));
  document.getElementById("ver-todo").addEventListener("click", () => { cerrarFicha(); irA(encuadre(vistaTotal()), 800); });

  /* Rueda del ratón: zoom. Trackpad: dos dedos desplazan y pellizcar hace zoom. */
  // en todo el documento, para que también funcione sobre las marcas
  addEventListener("wheel", (e) => {
    if (!explorando || e.target.closest(".ficha, .explora__barra, .minimapa, .barra")) return;
    e.preventDefault();
    ocultarAyuda();
    const r = host.getBoundingClientRect(), px = e.clientX - r.left, py = e.clientY - r.top;
    const k = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? Hp() : 1, dx = e.deltaX * k, dy = e.deltaY * k;
    const rueda = e.deltaMode !== 0 || (dx === 0 && Math.abs(dy) >= 40 && Number.isInteger(dy));
    if (e.ctrlKey) zoomEn(Math.exp(-dy * 0.012), px, py);
    else if (rueda) zoomEn(Math.exp(-dy * 0.0022), px, py);
    else desplazar(dx, dy, false);
  }, { passive: false });

  /* Arrastre con uno o dos dedos (o el ratón) */
  const punteros = new Map();
  let gesto = null;
  const local = (e) => { const r = host.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
  function iniciarGesto() { gesto = { cam: camDe(vista), pts: [...punteros.values()].map((p) => ({ ...p })), hist: [] }; }
  host.addEventListener("pointerdown", (e) => {
    if (!explorando || (e.pointerType === "mouse" && e.button !== 0)) return;
    cancelAnimationFrame(anim); cancelAnimationFrame(bucle); bucle = 0;
    obj = null; vel = { x: 0, y: 0 };
    punteros.set(e.pointerId, local(e));
    if (punteros.size === 1) arrastre.movido = false;
    iniciarGesto();
  });
  host.addEventListener("pointermove", (e) => {
    if (!punteros.has(e.pointerId) || !gesto) return;
    punteros.set(e.pointerId, local(e));
    const pts = [...punteros.values()], g = gesto;
    let c;
    if (pts.length === 1) {
      const dx = pts[0].x - g.pts[0].x, dy = pts[0].y - g.pts[0].y;
      if (!arrastre.movido && Math.hypot(dx, dy) < 4) return;
      c = { s: g.cam.s, x: g.cam.x - dx / g.cam.s, y: g.cam.y - dy / g.cam.s };
    } else {
      const m0 = { x: (g.pts[0].x + g.pts[1].x) / 2, y: (g.pts[0].y + g.pts[1].y) / 2 }, m = { x: (pts[0].x + pts[1].x) / 2, y: (pts[0].y + pts[1].y) / 2 };
      const d0 = Math.hypot(g.pts[0].x - g.pts[1].x, g.pts[0].y - g.pts[1].y) || 1, d = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
      const s2 = entre(g.cam.s * d / d0, sMin(), sMax());
      const X = g.cam.x + (m0.x - Wp() / 2) / g.cam.s, Y = g.cam.y + (m0.y - Hp() / 2) / g.cam.s;
      c = { s: s2, x: X - (m.x - Wp() / 2) / s2, y: Y - (m.y - Hp() / 2) / s2 };
    }
    if (!arrastre.movido) { arrastre.movido = true; host.setPointerCapture(e.pointerId); host.classList.add("arrastrando"); ocultarAyuda(); }
    obj = limitar(c);
    g.hist.push({ t: performance.now(), x: obj.x, y: obj.y, s: obj.s });
    while (g.hist.length > 2 && performance.now() - g.hist[0].t > 90) g.hist.shift();
    verCam(obj);
  });
  function soltar(e) {
    if (!punteros.delete(e.pointerId)) return;
    if (punteros.size) { iniciarGesto(); return; }
    host.classList.remove("arrastrando");
    const h = gesto && gesto.hist;
    gesto = null;
    if (h && h.length > 1 && performance.now() - h[h.length - 1].t < 60) {
      const a = h[0], b = h[h.length - 1], dt = Math.max(8, b.t - a.t);
      vel = { x: ((b.x - a.x) / dt) * 16.7, y: ((b.y - a.y) / dt) * 16.7 };
      // tope de velocidad: unos 36 px por cuadro en pantalla
      const rap = Math.hypot(vel.x, vel.y) * b.s || 0, tope = 36;
      if (rap > tope) vel = { x: (vel.x * tope) / rap, y: (vel.y * tope) / rap };
    }
    if (vel.x || vel.y) animar(); else if (moviendo) asentar();
    setTimeout(() => (arrastre.movido = false), 0);
  }
  host.addEventListener("pointerup", soltar);
  host.addEventListener("pointercancel", soltar);
  host.addEventListener("dblclick", (e) => { if (!explorando) return; const p = local(e); zoomEn(e.shiftKey ? 1 / 2 : 2, p.x, p.y); });

  /* Teclado: flechas para moverse, + y − para el zoom, 0 para ver todo */
  addEventListener("keydown", (e) => {
    if (!explorando || e.altKey || e.metaKey || e.ctrlKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    const paso = 140, mapa = { ArrowLeft: [-paso, 0], ArrowRight: [paso, 0], ArrowUp: [0, -paso], ArrowDown: [0, paso] };
    if (mapa[e.key]) { desplazar(...mapa[e.key]); e.preventDefault(); }
    else if (e.key === "+" || e.key === "=") zoomEn(1.5);
    else if (e.key === "-" || e.key === "_") zoomEn(1 / 1.5);
    else if (e.key === "0") irA(encuadre(vistaTotal()), 800);
    else return;
    ocultarAyuda();
  });

  /* ---------- Minimapa: el mundo entero con el recuadro de lo que se ve ---------- */
  const MINI = [0, 120, ANCHO, ALTO - 160];
  const mini = document.getElementById("minimapa"), miniLienzo = mini.querySelector("canvas"), miniVista = mini.querySelector(".minimapa__vista");
  function dibujarMini() {
    if (!bitsListo) return;
    const r = Math.min(2, devicePixelRatio || 1), w = mini.clientWidth || 220, h = Math.round(w * MINI[3] / MINI[2]);
    miniLienzo.width = w * r; miniLienzo.height = h * r;
    miniLienzo.style.height = h + "px";
    miniLienzo.getContext("2d").drawImage(bits, (MINI[0] - RB[0]) * escala, (MINI[1] - RB[1]) * escala, MINI[2] * escala, MINI[3] * escala, 0, 0, miniLienzo.width, miniLienzo.height);
    pintarMini();
  }
  function pintarMini() {
    const v = vista, L = (v[0] - MINI[0]) / MINI[2], T = (v[1] - MINI[1]) / MINI[3];
    const a = Math.max(0, L), b = Math.max(0, T), c = Math.min(1, L + v[2] / MINI[2]), d = Math.min(1, T + v[3] / MINI[3]);
    miniVista.style.left = a * 100 + "%"; miniVista.style.top = b * 100 + "%";
    miniVista.style.width = Math.max(0, c - a) * 100 + "%"; miniVista.style.height = Math.max(0, d - b) * 100 + "%";
  }
  function irMini(e) {
    const r = miniLienzo.getBoundingClientRect();
    const x = MINI[0] + ((e.clientX - r.left) / r.width) * MINI[2], y = MINI[1] + ((e.clientY - r.top) / r.height) * MINI[3];
    obj = limitar({ ...(obj || camDe(vista)), x, y });
    vel = { x: 0, y: 0 };
    animar();
  }
  let enMini = false;
  mini.addEventListener("pointerdown", (e) => { enMini = true; mini.setPointerCapture(e.pointerId); irMini(e); ocultarAyuda(); });
  mini.addEventListener("pointermove", (e) => { if (enMini) irMini(e); });
  mini.addEventListener("pointerup", () => (enMini = false));
  mini.addEventListener("pointercancel", () => (enMini = false));

  /* ---------- Tema ---------- */
  const bTema = document.getElementById("tema");
  const pintarTema = () => { const n = raiz.dataset.tema === "noche"; bTema.textContent = n ? "Día" : "Noche"; bTema.setAttribute("aria-pressed", String(n)); };
  bTema.addEventListener("click", () => {
    raiz.dataset.tema = raiz.dataset.tema === "noche" ? "dia" : "noche";
    try { localStorage.setItem("tema", raiz.dataset.tema); } catch (e) {}
    pintarTema();
    dibujar();
  });
  pintarTema();

  vista = encuadre(pasoActual().camara);
  destino = vista.slice();
  dibujar();
  secciones[0].querySelector(".tarjeta").classList.add("entra");
})();
