/* Plano interactivo de la ciudadela: rótulo al pasar, ficha al tocar, zoom y arrastre. */
var Mapa = (function () {
  "use strict";
  const { esc, logoDe, fmtK, pisos, ROMANO, barraLenguajes, tipo, TIPO, plano } = Comun;
  const C = window.Ciudadela;
  C.K.setProjects(DATOS.proyectos);

  /* Textos de los recintos que no son proyectos */
  const RECINTOS = {
    nikan: {
      cap: "Nik An, casa del centro", titulo: "Sobre mí",
      cuerpo: "El palacio del dueño de la ciudad. Desarrollo backend y frontend, de forma autodidacta, desde Trujillo. De la química traigo el pensamiento en procesos; de sistemas, las herramientas para automatizarlos.",
      ir: ["#sobre-mi", "Leer la cédula completa"],
    },
    reactores: {
      cap: "Barrio de reactores", titulo: "Ingeniería Química",
      sub: "Universidad Nacional de Trujillo, 6.º ciclo de 10",
      cuerpo: "De aquí viene el pensamiento en procesos: entradas, transformaciones y salidas. La columna de destilación, el matraz que hace de tanque de agua y el rombo NFPA son de este barrio. Lo que sale de los reactores baja por el canal hasta los servidores.",
      ir: ["#planta", "Ver la planta concentradora"],
    },
    servidores: {
      cap: "Barrio de servidores", titulo: "Sistemas e IA",
      sub: "Universidad Privada Antenor Orrego, 6.º ciclo de 10",
      cuerpo: "De aquí salen las herramientas para automatizar esos procesos. El canal chimú trae los datos como un pipeline y el letrero LED repite lo de siempre: git push, build, tests, deploy.",
      ir: ["#planta", "Ver la sala de control"],
    },
    obra: {
      cap: "En obra, ahora mismo", titulo: DATOS.obra.name,
      cuerpo: DATOS.obra.es,
      obra: true,
    },
  };

  const vista = document.getElementById("mapa-vista");
  const rotulo = document.getElementById("rotulo");
  const ficha = document.getElementById("ficha");
  const cuerpo = document.getElementById("ficha-cuerpo");
  const indice = document.getElementById("indice");
  const raiz = vista.attachShadow({ mode: "open" });
  let zoom = 1, activa = null, origen = null;

  const ESTILO = `
    :host { display: block; }
    svg { display: block; width: calc(var(--zoom, 1) * var(--base, 100%)); height: auto; user-select: none; -webkit-user-select: none; }
    .zone { cursor: pointer; outline: none; }
    .zone .hl { animation: none !important; opacity: 0; transition: opacity .2s ease; }
    .zone:hover .hl, .zone.activa .hl, .zone:focus-visible .hl { opacity: 1; fill-opacity: .22; }
    .lift { animation: none !important; transition: transform .28s cubic-bezier(.2,.7,.2,1); }
    .zone:hover .lift, .zone.activa .lift, .zone:focus-visible .lift { transform: translateY(-6px); }
    .lab { cursor: pointer; }
    .lab text { font-family: "Overpass", "Avenir Next", sans-serif; transition: fill .2s; }
    .lab .nm { font-weight: 800; }
    .lab.activa .nm { fill: var(--oro-texto); }
  `;

  const nombre = (id) => {
    const p = DATOS.proyectos.find((x) => x.id === id);
    return p ? p.name : RECINTOS[id] ? RECINTOS[id].titulo : id;
  };
  const cap = (id) => {
    const k = DATOS.proyectos.findIndex((x) => x.id === id);
    if (k >= 0) return `Ciudadela ${ROMANO[k]}, ${fmtK(DATOS.proyectos[k].loc)} líneas`;
    return RECINTOS[id] ? RECINTOS[id].cap : "";
  };

  function dibujar() {
    const tema = document.documentElement.dataset.tema === "noche" ? "dark" : "light";
    raiz.innerHTML = `<style>${ESTILO}</style>` + C.build("es", tema, { bare: true });
    raiz.querySelectorAll(".zone").forEach((z) => {
      z.setAttribute("tabindex", "0");
      z.setAttribute("role", "button");
      z.setAttribute("aria-label", `${nombre(z.dataset.zone)}. Abrir ficha`);
    });
    if (activa) marcar(activa);
  }

  function marcar(id) {
    raiz.querySelectorAll(".activa").forEach((e) => e.classList.remove("activa"));
    if (id) raiz.querySelectorAll(`[data-zone="${id}"]`).forEach((e) => e.classList.add("activa"));
    indice.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.zone === id)));
  }

  /* Rótulo flotante que sigue al cursor */
  function mostrarRotulo(id, x, y) {
    const r = document.getElementById("mapa").getBoundingClientRect();
    rotulo.innerHTML = `<span class="rotulo__cap">${esc(cap(id))}</span><span class="rotulo__nom">${esc(nombre(id))}</span>`;
    rotulo.hidden = false;
    const w = rotulo.offsetWidth;
    rotulo.style.transform = `translate(${Math.min(Math.max(8, x - r.left - w / 2), r.width - w - 8)}px, ${Math.max(8, y - r.top - 78)}px)`;
  }

  raiz.addEventListener("pointermove", (e) => {
    const z = e.target.closest && e.target.closest("[data-zone]");
    if (z && !arrastrando) mostrarRotulo(z.dataset.zone, e.clientX, e.clientY);
    else rotulo.hidden = true;
  });
  raiz.addEventListener("pointerleave", () => (rotulo.hidden = true));
  raiz.addEventListener("click", (e) => {
    if (movido) return;
    const z = e.target.closest && e.target.closest("[data-zone]");
    if (z) abrir(z.dataset.zone, z);
  });
  raiz.addEventListener("keydown", (e) => {
    const z = e.target.closest && e.target.closest("[data-zone]");
    if (z && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      abrir(z.dataset.zone, z);
    }
  });

  /* Ficha del recinto */
  function htmlProyecto(pr, k) {
    const t = pisos(pr.loc), [tipoNom, emb] = TIPO[tipo(pr)];
    const chips = pr.stack.map((s) => `<li>${logoDe(s, "logo--chip")}<span>${esc(s)}</span></li>`).join("");
    const links = [
      `<a class="boton" href="https://github.com/${pr.repo}" target="_blank" rel="noopener">Repositorio</a>`,
      pr.demo ? `<a class="boton boton--claro" href="https://${pr.demo}" target="_blank" rel="noopener">Abrir demo</a>` : "",
    ].join("");
    return `
      <p class="ficha__cap">Ciudadela ${ROMANO[k]}${pr.team ? ", en equipo" : ""}</p>
      <h2 class="ficha__titulo" id="ficha-titulo">${esc(pr.name)}</h2>
      <p class="ficha__lema">${esc(pr.tagline)}</p>
      <div class="ficha__plano">${plano(pr, { escala: 40, vw: 480, vh: 300 })}</div>
      <dl class="ficha__datos">
        <div><dt>Líneas</dt><dd>${fmtK(pr.loc)}</dd></div>
        <div><dt>Plataforma</dt><dd>${t} ${t === 1 ? "nivel" : "niveles"}</dd></div>
        <div><dt>Emblema</dt><dd>${emb}</dd></div>
      </dl>
      <p class="ficha__texto">${esc(pr.es)}</p>
      ${barraLenguajes(pr.langs)}
      <ul class="chips">${chips}</ul>
      <p class="ficha__tipo">Tipo: ${tipoNom}</p>
      <div class="ficha__acciones">${links}<a class="enlace" href="#proyectos" data-atlas="${pr.id}">Ver en el atlas</a></div>`;
  }

  function htmlRecinto(id) {
    const r = RECINTOS[id];
    let s = `<p class="ficha__cap">${esc(r.cap)}</p><h2 class="ficha__titulo" id="ficha-titulo">${esc(r.titulo)}</h2>`;
    if (r.sub) s += `<p class="ficha__lema">${esc(r.sub)}</p>`;
    s += `<p class="ficha__texto">${esc(r.cuerpo)}</p>`;
    if (r.obra) {
      const o = DATOS.obra;
      s += `<dl class="ficha__datos"><div><dt>Líneas</dt><dd>${fmtK(o.loc)}</dd></div><div><dt>Último commit</dt><dd>${o.ago}</dd></div></dl>`;
      s += barraLenguajes(o.langs);
      s += `<ul class="chips">${o.stack.map((x) => `<li>${logoDe(x, "logo--chip")}<span>${esc(x)}</span></li>`).join("")}</ul>`;
      s += `<p class="ficha__nota">Este recinto cambia solo: siempre muestra el repositorio de mi último commit que aún no es proyecto.</p>`;
      s += `<div class="ficha__acciones"><a class="boton" href="https://github.com/${o.repo}" target="_blank" rel="noopener">Repositorio</a></div>`;
    }
    if (r.ir) s += `<div class="ficha__acciones"><a class="enlace" href="${r.ir[0]}">${esc(r.ir[1])}</a></div>`;
    return s;
  }

  function abrir(id, desde) {
    activa = id;
    origen = desde || document.activeElement;
    marcar(id);
    const k = DATOS.proyectos.findIndex((x) => x.id === id);
    cuerpo.innerHTML = k >= 0 ? htmlProyecto(DATOS.proyectos[k], k) : htmlRecinto(id);
    ficha.hidden = false;
    requestAnimationFrame(() => ficha.classList.add("abierta"));
    document.getElementById("ficha-cerrar").focus({ preventScroll: true });
  }

  function cerrar() {
    if (ficha.hidden) return;
    ficha.classList.remove("abierta");
    activa = null;
    marcar(null);
    setTimeout(() => (ficha.hidden = true), 280);
    if (origen && origen.focus) origen.focus({ preventScroll: true });
  }

  document.getElementById("ficha-cerrar").addEventListener("click", cerrar);
  document.addEventListener("keydown", (e) => e.key === "Escape" && cerrar());
  cuerpo.addEventListener("click", (e) => {
    const a = e.target.closest("a[href^='#']");
    if (!a) return;
    if (a.dataset.atlas && window.Atlas) Atlas.elegir(a.dataset.atlas);
    cerrar();
  });

  /* Índice accesible de recintos, en el orden en que se recorren */
  const ORDEN = ["nikan", ...DATOS.proyectos.map((p) => p.id), "reactores", "servidores", "obra"];
  indice.innerHTML = ORDEN.map((id) => `<li><button type="button" data-zone="${id}" aria-pressed="false"><span>${esc(cap(id))}</span>${esc(nombre(id))}</button></li>`).join("");
  indice.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-zone]");
    if (b) abrir(b.dataset.zone, b);
  });
  indice.addEventListener("pointerover", (e) => {
    const b = e.target.closest("button[data-zone]");
    if (b && !activa) marcar(b.dataset.zone);
  });
  indice.addEventListener("pointerleave", () => !activa && marcar(null));

  /* Zoom con botones y arrastre para recorrer el plano ampliado */
  const marco = vista;
  let arrastrando = false, movido = false, px = 0, py = 0, sl = 0, st = 0;
  function aplicarZoom(z, cx = 0.5, cy = 0.5) {
    const antes = { w: marco.scrollWidth, h: marco.scrollHeight };
    const fx = (marco.scrollLeft + marco.clientWidth * cx) / antes.w, fy = (marco.scrollTop + marco.clientHeight * cy) / antes.h;
    zoom = Math.min(3, Math.max(1, z));
    marco.style.setProperty("--zoom", zoom);
    marco.classList.toggle("ampliado", zoom > 1);
    marco.scrollLeft = fx * marco.scrollWidth - marco.clientWidth * cx;
    marco.scrollTop = fy * marco.scrollHeight - marco.clientHeight * cy;
  }
  document.querySelectorAll("[data-zoom]").forEach((b) =>
    b.addEventListener("click", () => {
      const d = +b.dataset.zoom;
      aplicarZoom(d === 0 ? 1 : zoom + d * 0.5);
    })
  );
  marco.addEventListener("pointerdown", (e) => {
    if (zoom === 1 || e.pointerType === "touch") return;
    arrastrando = true; movido = false; px = e.clientX; py = e.clientY; sl = marco.scrollLeft; st = marco.scrollTop;
  });
  window.addEventListener("pointermove", (e) => {
    if (!arrastrando) return;
    const dx = e.clientX - px, dy = e.clientY - py;
    if (Math.abs(dx) + Math.abs(dy) > 4) { movido = true; marco.classList.add("arrastrando"); rotulo.hidden = true; }
    marco.scrollLeft = sl - dx; marco.scrollTop = st - dy;
  });
  window.addEventListener("pointerup", () => {
    arrastrando = false;
    marco.classList.remove("arrastrando");
    setTimeout(() => (movido = false), 0);
  });

  dibujar();
  if (marco.scrollWidth > marco.clientWidth + 1) marco.scrollLeft = (marco.scrollWidth - marco.clientWidth) * 0.55;
  return { dibujar, abrir };
})();
