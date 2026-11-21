/* Recorrido: arma el mundo, mueve la cámara según el capítulo visible y permite explorar libremente. */
(function () {
  "use strict";
  const C = window.Ciudadela, K = C.K;
  const ANCHO = 2300, ALTO = 1300;
  const raiz = document.documentElement;
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* Paleta de día más cálida: tarde en la costa de Trujillo */
  Object.assign(K.PAL.light, {
    sky1: "#C3D5DA", sky2: "#F2E1C3", hill1: "#D8BF99", hill2: "#C9A97F", cloud: "#FBF6EC",
    sand: "#E6CC9E", beach: "#F0DDB7", floor: "#E9D5AF", gravel: "#DBC59D", pad: "#DED5C4", path: "#EFDEBD",
    at: "#DDB683", al: "#C69464", ar: "#9F7047", at2: "#E5C291", basel: "#B28B5D", baser: "#916D46",
    sea: "#3F8D8C", sea2: "#86BDB4", seaD: "#2C6B6D", foam: "#F8F3E8",
  });

  K.setProjects(DATOS.proyectos);
  const EX = K.getEX();

  /* ---------- Mundo dentro de un shadow root, para que sus estilos no se mezclen ---------- */
  const host = document.getElementById("mundo");
  const sombra = host.attachShadow({ mode: "open" });
  const ESTILO = `
    :host { display: block; width: 100%; height: 100%; }
    svg { display: block; width: 100%; height: 100%; }
    .zone, .zona-extra, .lab { cursor: pointer; }
    .zone .hl { animation: none !important; opacity: 0; transition: opacity .3s; }
    .zone.activa .hl, .zone:hover .hl { opacity: 1; fill-opacity: .22; }
    .lift { animation: none !important; transition: transform .35s cubic-bezier(.2,.7,.2,1); }
    .zone.activa .lift { transform: translateY(-6px); }
    .zona-extra { transition: filter .3s; }
    .zona-extra.activa { filter: drop-shadow(0 0 2px #F2B54C) drop-shadow(0 0 6px rgba(242,181,76,.7)); }
    .zona-extra:hover { filter: brightness(1.08); }
    .lab text { font-family: "Figtree", sans-serif; }
    .lab .nm { font-weight: 800; }
    .lab.activa .nm { fill: #A9432B; }
    .step, .tick, .tickon { display: none; }
  `;

  function rotulos() {
    return K.east(() => Distritos.ROTULOS.map((r) => {
      const [x, y] = K.P(...r.en);
      return `<g class="lab" data-zone="${r.zona}" transform="translate(${x.toFixed(1)},${y.toFixed(1)})"><text class="cap" text-anchor="middle" y="-8">${r.cap.toUpperCase()}</text><text class="nm" text-anchor="middle" y="9">${r.nom}</text></g>`;
    }).join(""));
  }

  function dibujar() {
    const tema = raiz.dataset.tema === "noche" ? "dark" : "light";
    let svg = C.build("es", tema, { mundo: true, ancho: ANCHO, alto: ALTO, wx: 64, extra: (k) => Distritos.dibujar(k, tema) + rotulos() });
    svg = svg.replace("</style>", Distritos.css(tema) + "</style>").replace("<svg ", '<svg preserveAspectRatio="xMidYMid slice" ');
    sombra.innerHTML = `<style>${ESTILO}</style>` + svg;
    lienzo = sombra.querySelector("svg");
    rotulosMapa = [...sombra.querySelectorAll(".lab")].map((g) => [g, g.getAttribute("transform")]);
    aplicarVista(vista);
    marcar(actual);
  }

  /* ---------- Cámara ---------- */
  let lienzo = null, vista = [0, 0, ANCHO, ALTO], destino = vista.slice(), anim = null;

  function cajaMundo([x0, y0, x1, y1, alto = 2], este) {
    const ps = [];
    const toma = () => [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].forEach(([x, y]) => { ps.push(K.P(x, y, 0)); ps.push(K.P(x, y, alto)); });
    if (este) K.east(toma); else toma();
    const xs = ps.map((p) => p[0]), ys = ps.map((p) => p[1]);
    return [Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)];
  }

  function cajaDe(cam) {
    if (cam.pantalla) return cam.pantalla.slice();
    if (cam.mundo) return cajaMundo(cam.mundo, cam.este);
    const r = K.REGION[cam.zona];
    const este = cam.zona === "servidores" || cam.zona === "obra";
    return cajaMundo([r[0], r[1], r[2], r[3], 2.6], este);
  }

  /* Encuadra la caja en la parte del escenario que la tarjeta deja libre */
  function encuadre(cam) {
    let [x, y, w, h] = cajaDe(cam);
    const aire = cam.aire || 1;
    const cx = x + w / 2, cy = y + h / 2;
    w *= aire; h *= aire;
    const vw = innerWidth, vh = innerHeight, movil = vw < 820;
    const libre = movil ? { x: 0, y: 0.06, w: 1, h: 0.46 } : cam.todo ? { x: 0.12, y: 0.04, w: 0.88, h: 0.96 } : { x: 0.44, y: 0.06, w: 0.56, h: 0.94 };
    const aspecto = (vw * libre.w) / (vh * libre.h);
    if (w / h > aspecto) h = w / aspecto; else w = h * aspecto;
    const VW = w / libre.w, VH = h / libre.h;
    return [cx - w / 2 - libre.x * VW, cy - h / 2 - libre.y * VH, VW, VH];
  }

  /* Los rótulos del mapa conservan su tamaño en pantalla aunque la cámara se acerque */
  let rotulosMapa = [];
  function aplicarVista(v) {
    if (!lienzo) return;
    lienzo.setAttribute("viewBox", v.map((n) => n.toFixed(1)).join(" "));
    const r = host.clientWidth / host.clientHeight, unidad = (r > v[2] / v[3] ? v[2] : v[3] * r) / host.clientWidth;
    const k = Math.min(1.5, Math.max(0.55, unidad * 1.15)).toFixed(3);
    rotulosMapa.forEach(([g, base]) => g.setAttribute("transform", `${base} scale(${k})`));
  }

  function irA(v, dur = 1100) {
    destino = v;
    cancelAnimationFrame(anim);
    if (quieto) { vista = v.slice(); aplicarVista(vista); return; }
    const desde = vista.slice(), t0 = performance.now();
    const paso = (t) => {
      const u = Math.min(1, (t - t0) / dur), e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
      vista = desde.map((a, i) => a + (v[i] - a) * e);
      aplicarVista(vista);
      if (u < 1) anim = requestAnimationFrame(paso);
    };
    anim = requestAnimationFrame(paso);
  }

  /* ---------- Capítulos ---------- */
  const relato = document.getElementById("relato");
  relato.innerHTML = CAPITULOS.map((c, i) => `
    <section class="capitulo${i === 0 ? " capitulo--portada" : ""}" id="${c.id}" data-i="${i}" aria-labelledby="${c.id}-t">
      <article class="tarjeta${c.ancho ? " tarjeta--ancha" : ""}">${c.html.replace(/<(h1|h2)([^>]*)>/, `<$1$2 id="${c.id}-t">`)}</article>
    </section>`).join("");

  const grupos = [...new Set(CAPITULOS.map((c) => c.grupo))];
  const indice = document.getElementById("indice");
  indice.innerHTML = `<ol>${grupos.map((g) => { const c = CAPITULOS.find((x) => x.grupo === g); return `<li><a href="#${c.id}" data-grupo="${g}"><span>${g}</span></a></li>`; }).join("")}</ol>`;

  let actual = 0;
  function marcar(i) {
    const c = CAPITULOS[i];
    sombra.querySelectorAll(".activa").forEach((e) => e.classList.remove("activa"));
    if (c.zona) sombra.querySelectorAll(`[data-zone="${c.zona}"]`).forEach((e) => e.classList.add("activa"));
    (c.extra || [c.zona]).forEach((z) => sombra.querySelectorAll(`.zona-extra[data-zona="${z}"]`).forEach((e) => e.classList.add("activa")));
    indice.querySelectorAll("a").forEach((a) => a.toggleAttribute("aria-current", a.dataset.grupo === c.grupo));
  }

  function activar(i) {
    if (i === actual && lienzo && lienzo.getAttribute("viewBox")) return;
    actual = i;
    marcar(i);
    if (!explorando) irA(encuadre(CAPITULOS[i].camara));
  }

  const secciones = [...relato.querySelectorAll(".capitulo")];
  const obs = new IntersectionObserver((ents) => {
    ents.forEach((e) => { if (e.isIntersecting) activar(+e.target.dataset.i); });
  }, { rootMargin: "-45% 0px -45% 0px" });
  secciones.forEach((s) => obs.observe(s));
  addEventListener("resize", () => { if (!explorando) { vista = encuadre(CAPITULOS[actual].camara); aplicarVista(vista); } });

  /* Tocar un lugar del mundo lleva a su capítulo */
  const ZONA_A_CAP = {};
  CAPITULOS.forEach((c, i) => { [c.zona, ...(c.extra || [])].forEach((z) => { if (z && !(z in ZONA_A_CAP)) ZONA_A_CAP[z] = i; }); });
  Object.assign(ZONA_A_CAP, { planta: ZONA_A_CAP.chancado, tolva: ZONA_A_CAP.chancado, molienda: ZONA_A_CAP.flotacion, despacho: ZONA_A_CAP.despacho });
  const nombreZona = (z) => { const i = ZONA_A_CAP[z]; return i === undefined ? null : CAPITULOS[i].html.match(/<h[12][^>]*>([^<]+)/)[1]; };

  const rotulo = document.getElementById("rotulo");
  sombra.addEventListener("pointermove", (e) => {
    const z = e.target.closest && e.target.closest("[data-zone],[data-zona]");
    const id = z && (z.dataset.zone || z.dataset.zona), nom = id && nombreZona(id);
    if (!nom || arrastre.activo) { rotulo.hidden = true; return; }
    rotulo.textContent = nom;
    rotulo.hidden = false;
    rotulo.style.transform = `translate(${e.clientX + 14}px, ${e.clientY + 14}px)`;
  });
  sombra.addEventListener("pointerleave", () => (rotulo.hidden = true));
  sombra.addEventListener("click", (e) => {
    if (arrastre.movido) return;
    const z = e.target.closest && e.target.closest("[data-zone],[data-zona]");
    const i = z && ZONA_A_CAP[z.dataset.zone || z.dataset.zona];
    if (i === undefined || i === null) return;
    if (explorando) salirExplorar();
    secciones[i].scrollIntoView({ behavior: quieto ? "auto" : "smooth" });
  });

  /* ---------- Explorar libremente ---------- */
  let explorando = false;
  const bExplorar = document.getElementById("explorar"), ayuda = document.getElementById("explora-ayuda");
  const arrastre = { activo: false, movido: false, x: 0, y: 0, v: null };
  function entrarExplorar() {
    explorando = true;
    raiz.classList.add("explorando");
    bExplorar.setAttribute("aria-pressed", "true");
    ayuda.hidden = false;
    irA(encuadre({ pantalla: [40, 120, 2220, 1080] }), 900);
  }
  function salirExplorar() {
    explorando = false;
    raiz.classList.remove("explorando");
    bExplorar.setAttribute("aria-pressed", "false");
    ayuda.hidden = true;
    irA(encuadre(CAPITULOS[actual].camara), 900);
  }
  bExplorar.addEventListener("click", () => (explorando ? salirExplorar() : entrarExplorar()));
  document.getElementById("volver").addEventListener("click", salirExplorar);
  relato.addEventListener("click", (e) => { if (e.target.closest("[data-explorar]")) entrarExplorar(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape" && explorando) salirExplorar(); });

  function zoom(f, cx = 0.5, cy = 0.5) {
    const [x, y, w, h] = destino, nw = Math.min(ANCHO * 1.2, Math.max(260, w / f)), nh = nw * (h / w);
    irA([x + (w - nw) * cx, y + (h - nh) * cy, nw, nh], 260);
  }
  ayuda.querySelectorAll("[data-zoom]").forEach((b) => b.addEventListener("click", () => zoom(+b.dataset.zoom > 0 ? 1.4 : 1 / 1.4)));
  host.addEventListener("wheel", (e) => {
    if (!explorando) return;
    e.preventDefault();
    const r = host.getBoundingClientRect();
    zoom(e.deltaY < 0 ? 1.15 : 1 / 1.15, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
  }, { passive: false });
  host.addEventListener("pointerdown", (e) => {
    if (!explorando) return;
    Object.assign(arrastre, { activo: true, movido: false, x: e.clientX, y: e.clientY, v: destino.slice() });
    host.setPointerCapture(e.pointerId);
  });
  host.addEventListener("pointermove", (e) => {
    if (!arrastre.activo) return;
    const dx = e.clientX - arrastre.x, dy = e.clientY - arrastre.y;
    if (Math.abs(dx) + Math.abs(dy) > 4) arrastre.movido = true;
    const k = arrastre.v[2] / host.clientWidth;
    cancelAnimationFrame(anim);
    vista = destino = [arrastre.v[0] - dx * k, arrastre.v[1] - dy * k, arrastre.v[2], arrastre.v[3]];
    aplicarVista(vista);
  });
  host.addEventListener("pointerup", () => { arrastre.activo = false; setTimeout(() => (arrastre.movido = false), 0); });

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

  vista = encuadre(CAPITULOS[0].camara);
  destino = vista.slice();
  dibujar();
})();
