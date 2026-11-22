/* Capítulos del recorrido. Cada capítulo tiene uno o más pasos; al bajar, la tarjeta
   queda fija y cambia de paso mientras la cámara se mueve por el mundo.
   camara.zona usa los recintos de la ciudadela; camara.mundo es un rectángulo en
   coordenadas del mundo [x0, y0, x1, y1, alto]; este indica que está al otro lado
   de la Panamericana. LUGARES son las marcas que se dibujan sobre el mapa. */
var CAPITULOS, LUGARES, LOGO;
(function () {
  "use strict";
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const ROMANO = ["I", "II", "III", "IV", "V", "VI"];
  const NOMBRE = Object.fromEntries(DATOS.proyectos.map((p) => [p.id, p.short || p.name]));

  /* Textos del sitio para cada ciudadela */
  const TEXTO = { quikko: "quikko", unitru: "unitru-academic", gemelo: "gemelo-socioeconomico", deconsta: "deconsta", previa: "la-previa", lambda: "serverless-image-processor" };
  const texto = (id) => PROYECTOS.find((p) => p.id === TEXTO[id]);
  // "Producto · Proyecto en equipo" se lee como "producto"; el equipo se indica aparte
  const tipo = (kind) => { const [a, b] = kind.split("·").map((x) => x.trim().toLowerCase()); return b && !/equipo/.test(b) ? b : a; };

  const logo = (clave, clase = "") => {
    const i = ICONS[clave];
    if (!i) return "";
    const oscuro = (h) => { const n = parseInt(h, 16); return 0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255) < 60; };
    const dentro = i.path ? `<path fill="${oscuro(i.hex) ? "currentColor" : "#" + i.hex}" d="${i.path}"/>` : String(i.svg).replace(/(fill|stroke)="#([0-9a-fA-F]{6})"/g, (m, a, h) => (oscuro(h) ? `${a}="currentColor"` : m));
    return `<svg class="logo ${clase}" viewBox="${i.viewBox || "0 0 24 24"}" aria-hidden="true">${dentro}</svg>`;
  };
  const porNombre = Object.fromEntries(DATOS.stack.map((x) => [x.name.toLowerCase(), x]));
  const fichaStack = (nombre) => { const x = porNombre[nombre.toLowerCase()]; return `<li>${x ? logo(x.icon) : ""}${esc(nombre)}</li>`; };

  LOGO = logo;
  const caps = [];

  /* ---------- Portada ---------- */
  const PRINCIPALES = ["go", "python", "typescript", "react", "nextdotjs", "fastapi", "postgresql", "docker", "aws", "pytorch"];
  caps.push({
    id: "inicio", titulo: "Inicio", marcas: ["distrito"],
    pasos: [{ id: "inicio", camara: { cajas: [[0, 0, 22, 17.5, 3], [22, -1.5, 59, 15, 4, true]], aire: 0.92, libre: { x: 0.25, y: 0.1, w: 0.71, h: 0.86 } } }],
    cabeza: `<p class="estado"><span class="estado__punto"></span>Abierto a prácticas y proyectos</p>
      <h1 class="portada__nombre">Andreé Vargas</h1>
      <p class="portada__lead">Desarrollo backend y frontend en Trujillo, Perú.</p>
      <p>Estudio Ingeniería Química en la UNT e Ingeniería de Sistemas e IA en la UPAO. Una me enseña cómo funcionan los procesos; la otra, a automatizarlos.</p>
      <div class="portada__stack"><p>Trabajo con</p><ul>${PRINCIPALES.map((k) => { const x = DATOS.stack.find((s) => s.icon === k); return x ? `<li title="${esc(x.name)}">${logo(k)}<span>${esc(x.name)}</span></li>` : ""; }).join("")}</ul></div>
      <div class="acciones"><a class="boton" href="#proyectos">Ver proyectos</a><a class="boton boton--claro" href="https://andr2116d.online/cv/" target="_blank" rel="noopener">Descargar CV</a></div>
      <p class="pista">Esta ciudad es el mapa de lo que he construido. Toca un lugar o baja para recorrerla.</p>`,
  });

  /* ---------- Proyectos: una ciudadela por proyecto ---------- */
  const pasosP = [];
  DATOS.proyectos.forEach((pr, k) => {
    const t = texto(pr.id);
    if (!t) return;
    const img = t.img ? `<a class="captura" href="${t.demo || t.repo}" target="_blank" rel="noopener"><img src="${t.img}" alt="Captura de ${esc(t.name)}"${/la-previa|unitru/.test(t.id) ? ' style="object-position:center"' : ""}></a>` : "";
    pasosP.push({
      id: pr.id, tab: ROMANO[k], nombre: NOMBRE[pr.id], zona: pr.id, camara: { zona: pr.id, aire: 2.3 },
      html: `<p class="cap">Ciudadela ${ROMANO[k]}, ${esc(tipo(t.kind))}${t.team ? ", en equipo" : ""}</p>
        <h3>${esc(t.name)}</h3><p class="sub">${esc(t.tagline)}</p>
        ${img}
        <div class="acciones">${t.demo ? `<a class="boton" href="${t.demo}" target="_blank" rel="noopener">Abrir demo</a>` : ""}<a class="boton boton--claro" href="${t.repo}" target="_blank" rel="noopener">Ver código</a></div>
        <p class="problema">${esc(t.problem)}</p>
        <ul class="como">${t.approach.slice(0, 3).map((a) => `<li>${esc(a)}</li>`).join("")}</ul>
        ${t.role ? `<p class="rol">${esc(t.role)}</p>` : ""}
        <ul class="fichas">${t.stack.map(fichaStack).join("")}</ul>`,
    });
  });
  pasosP.push({
    id: "obra", tab: "En obra", nombre: DATOS.obra.name, zona: "obra", camara: { zona: "obra", aire: 2.4 },
    html: `<p class="cap">En obra, ahora mismo</p><h3>doggie-assistant</h3><p class="sub">Asistente personal self-hosted, en Go</p>
      <p>${esc(DATOS.obra.es)}</p>
      <p>Este recinto siempre muestra el repositorio en el que estoy trabajando: la grúa sigue levantando muros.</p>
      <ul class="fichas">${DATOS.obra.stack.map(fichaStack).join("")}</ul>
      <div class="acciones"><a class="boton boton--claro" href="https://github.com/${DATOS.obra.repo}" target="_blank" rel="noopener">Ver código</a></div>`,
  });
  caps.push({
    id: "proyectos", titulo: "Proyectos", marcas: ["proyecto"], pestanas: true, ancho: true,
    cabeza: `<h2>Proyectos</h2><p class="intro">Como en Chan Chan, cada proyecto levanta su propia ciudadela.</p>`,
    pasos: pasosP,
  });

  /* ---------- Stack: la tabla periódica, a pantalla completa sobre la planta ---------- */
  caps.push({
    id: "stack", titulo: "Stack", marcas: [], tabla: true,
    pasos: [{ id: "stack", zona: "planta", extra: ["tolva", "chancado", "cribado", "molienda", "flotacion", "espesado", "despacho"], camara: { mundo: [31, 4, 56, 15, 2.5], este: true, libre: { x: 0, y: 0.05, w: 1, h: 0.95 } } }],
    cabeza: ELEMENTOS.html(),
    ficha: `<p class="cap">La planta concentradora</p><h3>De la mina al concentrado</h3>
      <p>La mina, la chancadora, la zaranda, las celdas de flotación y el espesador: el proceso que estudio en Ingeniería Química, dibujado entero al otro lado de la Panamericana.</p>
      <p>Las herramientas con las que trabajo están ordenadas en la tabla periódica del stack.</p>`,
  });

  /* ---------- Sala de control: química, sistemas e IA juntas ---------- */
  caps.push({
    id: "sala", titulo: "Sala de control", marcas: ["sala"], ancho: true,
    pasos: [{ id: "sala", zona: "control", extra: ["control", "flotacion"], camara: { mundo: [28.6, 6.6, 48.2, 14.6, 1.8], este: true, aire: 1.05 } }],
    cabeza: `<h2>Sala de control</h2>
      <p class="intro">Aquí se juntan las dos carreras. La línea punteada lleva las señales de la planta hasta el barrio de servidores, donde un modelo decide cuánto reactivo echar.</p>
      <div class="hmi" id="hmi">
        <div class="hmi__cab"><b>Celdas de flotación</b><span>Simulación</span></div>
        <svg class="hmi__graf" id="hmi-graf" viewBox="0 0 320 150" role="img" aria-label="Recuperación y ley del concentrado según la dosis de xantato"></svg>
        <label class="hmi__control">Dosis de xantato <output id="hmi-dosis">25 g/t</output><input id="hmi-rango" type="range" min="5" max="80" step="1" value="25"></label>
        <div class="hmi__lect"><p><span>Recuperación</span><b id="hmi-rec">0 %</b></p><p><span>Ley del concentrado</span><b id="hmi-ley">0 %</b></p></div>
        <button class="boton" type="button" id="hmi-auto">Que decida el modelo</button>
      </div>
      <p class="nota">Más xantato recupera más mineral, pero ensucia el concentrado. Química para entender la curva, sistemas para medirla y un modelo para encontrar el mejor punto.</p>`,
    ficha: `<p class="cap">Sala de control</p><h3>IA y procesos</h3>
      <p>Aquí se juntan las dos carreras. La línea punteada lleva las señales de la planta hasta el barrio de servidores, donde un modelo decide cuánto xantato echar a las celdas de flotación.</p>
      <p>En el recorrido hay un panel donde puedes mover la dosis y ver cómo cambian la recuperación y la ley del concentrado.</p>`,
  });

  /* ---------- Quién soy ---------- */
  caps.push({
    id: "quien", titulo: "Quién soy", marcas: ["quien"], pestanas: true,
    pasos: [
      { id: "sobre-mi", tab: "Sobre mí", zona: "nikan", camara: { zona: "nikan", aire: 1.7 },
        html: `<p class="cap">Nik An, la casa del centro</p><h3>Sobre mí</h3>
          <p>Empecé a programar por curiosidad: quería entender cómo funcionaba una web por dentro. Hoy construyo APIs y aplicaciones completas, de la base de datos a la interfaz.</p>
          <p>Me gusta inventar, aprendo rápido y no me gustan las cosas mal hechas.</p>
          <blockquote>Paso de balances de materia a balanceadores de carga sin cambiar de cuaderno.</blockquote>` },
      { id: "quimica", tab: "Química", zona: "reactores", camara: { zona: "reactores", aire: 1.6 },
        html: `<p class="cap">Barrio de reactores</p><h3>Ingeniería Química</h3><p class="sub">Universidad Nacional de Trujillo, sexto ciclo de diez</p>
          <p>De aquí viene mi forma de pensar: todo es un proceso, con lo que entra, lo que se transforma y lo que sale. Balances, cinética y control de procesos.</p>
          <p>Lo que sale de los reactores baja por el canal chimú hasta los servidores.</p>` },
      { id: "sistemas", tab: "Sistemas e IA", zona: "servidores", camara: { zona: "servidores", aire: 1.6 },
        html: `<p class="cap">Barrio de servidores</p><h3>Ingeniería de Sistemas e IA</h3><p class="sub">Universidad Privada Antenor Orrego, sexto ciclo de diez</p>
          <p>De aquí salen las herramientas para automatizar esos procesos. El letrero repite lo de cada día: git push, build, tests, deploy.</p>
          <p>Hoy estudio aprendizaje por refuerzo y redes neuronales sobre grafos.</p>` },
    ],
    cabeza: `<h2>Quién soy</h2>`,
  });

  /* ---------- Contacto ---------- */
  caps.push({
    id: "contacto", titulo: "Contacto", marcas: ["distrito"],
    pasos: [{ id: "contacto", camara: { cajas: [[0, 0, 22, 17.5, 3], [22, -1.5, 59, 15, 4, true]], aire: 0.92, libre: { x: 0.25, y: 0.1, w: 0.71, h: 0.86 } } }],
    cabeza: `<h2>Hablemos</h2>
      <p>Busco seguir aprendiendo en proyectos reales de backend, frontend, IA o software para la industria química. Si tienes uno, escríbeme.</p>
      <ul class="salidas">
        <li><a href="https://www.linkedin.com/in/johel-andre%C3%A9-vargas-villanueva-2309862b8" target="_blank" rel="noopener"><b>LinkedIn</b><span>Johel Andreé Vargas Villanueva</span></a></li>
        <li><a href="https://github.com/andr2116d" target="_blank" rel="noopener"><b>GitHub</b><span>@andr2116d</span></a></li>
        <li><a href="https://www.instagram.com/andvtr_2" target="_blank" rel="noopener"><b>Instagram</b><span>@andvtr_2</span></a></li>
        <li><a href="https://andr2116d.online/cv/" target="_blank" rel="noopener"><b>Currículum</b><span>PDF en A4</span></a></li>
      </ul>`,
  });

  CAPITULOS = caps;

  /* ---------- Marcas sobre el mapa ---------- */
  const R = (id) => Ciudadela.K.REGION[id];
  const centro = (id, z = 3) => { const r = R(id); return [(r[0] + r[2]) / 2, (r[1] + r[3]) / 2, z]; };
  const PE = ["proyecto", "explora"];
  LUGARES = [
    ...DATOS.proyectos.map((p, k) => ({ id: p.id, grupo: "proyecto", ver: PE, nombre: NOMBRE[p.id], cap: "Ciudadela " + ROMANO[k], en: () => centro(p.id, 3.2), ir: ["proyectos", p.id] })),
    { id: "obra", grupo: "proyecto", ver: PE, nombre: "doggie-assistant", cap: "En obra", en: () => centro("obra", 2.6), este: true, ir: ["proyectos", "obra"] },
    { id: "d-ciudad", grupo: "distrito", ver: ["distrito"], nombre: "Proyectos", cap: "Las ciudadelas", en: () => centro(DATOS.proyectos[2].id, 4.2), ir: ["proyectos", DATOS.proyectos[0].id] },
    { id: "d-planta", grupo: "distrito", ver: ["distrito"], lado: "izq", nombre: "Stack", cap: "La planta", en: () => [42.5, 11.3, 3.6], este: true, ir: ["stack", "stack"] },
    { id: "d-sala", grupo: "distrito", ver: ["distrito", "sala", "explora"], lado: "der", menor: true, nombre: "IA y procesos", cap: "Sala de control", en: () => [47.0, 14.0, 1.2], este: true, ir: ["sala", "sala"] },
    { id: "d-quimica", grupo: "distrito", ver: ["distrito", "quien", "explora"], lado: "der", nombre: "Ingeniería Química", cap: "Reactores", en: () => centro("reactores", 3.4), ir: ["quien", "quimica"] },
    { id: "d-sistemas", grupo: "distrito", ver: ["distrito", "quien", "sala", "explora"], menor: true, nombre: "Sistemas e IA", cap: "Servidores", en: () => centro("servidores", 3), este: true, ir: ["quien", "sistemas"] },
    { id: "d-nikan", grupo: "distrito", ver: ["quien", "explora"], nombre: "Sobre mí", cap: "Nik An", en: () => centro("nikan", 3), ir: ["quien", "sobre-mi"] },
    { id: "d-mina", grupo: "distrito", ver: ["distrito"], lado: "izq", menor: true, nombre: "De dónde sale todo", cap: "La mina", en: () => [55.4, 2.6, 6], este: true, ir: ["stack", "stack"] },
  ];
})();
