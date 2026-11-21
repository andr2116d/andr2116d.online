/* Capítulos del recorrido: qué se cuenta en cada parada y hacia dónde mira la cámara.
   camara.zona usa los recintos de la ciudadela; camara.mundo es un rectángulo en
   coordenadas del mundo [x0, y0, x1, y1, alto]; este indica que está al otro lado
   de la Panamericana. */
var CAPITULOS = (function () {
  "use strict";
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const ROMANO = ["I", "II", "III", "IV", "V", "VI"];

  /* Textos del sitio para cada ciudadela */
  const TEXTO = { quikko: "quikko", unitru: "unitru-academic", gemelo: "gemelo-socioeconomico", deconsta: "deconsta", previa: "la-previa", lambda: "serverless-image-processor" };
  const texto = (id) => PROYECTOS.find((p) => p.id === TEXTO[id]);

  const logo = (clave, clase = "") => {
    const i = ICONS[clave];
    if (!i) return "";
    const oscuro = (h) => { const n = parseInt(h, 16); return 0.2126 * (n >> 16) + 0.7152 * ((n >> 8) & 255) + 0.0722 * (n & 255) < 60; };
    const dentro = i.path ? `<path fill="${oscuro(i.hex) ? "currentColor" : "#" + i.hex}" d="${i.path}"/>` : String(i.svg).replace(/(fill|stroke)="#([0-9a-fA-F]{6})"/g, (m, a, h) => (oscuro(h) ? `${a}="currentColor"` : m));
    return `<svg class="logo ${clase}" viewBox="${i.viewBox || "0 0 24 24"}" aria-hidden="true">${dentro}</svg>`;
  };
  const herramientas = (fams) => `<ul class="herr">${DATOS.stack.filter((x) => fams.includes(x.fam)).map((x) => `<li>${logo(x.icon)}<span>${esc(x.name)}</span></li>`).join("")}</ul>`;

  const caps = [];

  caps.push({
    id: "inicio", grupo: "Inicio", camara: { pantalla: [150, 300, 2050, 880], todo: true },
    html: `<h1 class="portada__nombre">Andreé Vargas</h1>
      <p class="portada__lead">Desarrollo backend y frontend desde Trujillo. Estudio Ingeniería Química y Sistemas e IA.</p>
      <p>Esta es la ciudad que he ido levantando. Como en Chan Chan, cada proyecto construye su propia ciudadela; al otro lado de la Panamericana están la mina y la planta donde se procesa todo.</p>
      <div class="acciones"><a class="boton" href="#sobre-mi">Recorrer la ciudad</a><button class="boton boton--claro" type="button" data-explorar>Explorar el mapa</button></div>`,
  });

  caps.push({
    id: "sobre-mi", grupo: "Sobre mí", zona: "nikan", camara: { zona: "nikan", aire: 1.6 },
    html: `<p class="cap">Nik An, la casa del centro</p><h2>Sobre mí</h2>
      <p>Empecé a programar por curiosidad: quería entender cómo funcionaba por dentro una web. Hoy llevo dos ingenierías en paralelo.</p>
      <p>Construyo APIs y aplicaciones completas, de la base de datos a la interfaz. Me gusta inventar, aprendo rápido y no me gustan las cosas mal hechas.</p>
      <blockquote>Paso de balances de materia a balanceadores de carga sin cambiar de cuaderno.</blockquote>`,
  });

  caps.push({
    id: "quimica", grupo: "Formación", zona: "reactores", camara: { zona: "reactores", aire: 1.5 },
    html: `<p class="cap">Barrio de reactores</p><h2>Ingeniería Química</h2><p class="sub">Universidad Nacional de Trujillo, sexto ciclo de diez</p>
      <p>De aquí viene mi forma de pensar: todo es un proceso, con lo que entra, lo que se transforma y lo que sale. La columna de destilación, el matraz que hace de tanque de agua y el rombo de seguridad son de este barrio.</p>
      <p>Lo que sale de los reactores baja por el canal chimú hasta los servidores.</p>`,
  });

  caps.push({
    id: "sistemas", grupo: "Formación", zona: "servidores", camara: { zona: "servidores", aire: 1.5 },
    html: `<p class="cap">Barrio de servidores</p><h2>Ingeniería de Sistemas e IA</h2><p class="sub">Universidad Privada Antenor Orrego, sexto ciclo de diez</p>
      <p>De aquí salen las herramientas para automatizar esos procesos. El canal trae los datos como un pipeline, y el letrero repite lo de cada día: git push, build, tests, deploy.</p>
      <p>Hoy aprendo aprendizaje por refuerzo y redes neuronales sobre grafos.</p>`,
  });

  DATOS.proyectos.forEach((pr, k) => {
    const t = texto(pr.id);
    if (!t) return;
    const img = t.img ? `<a class="captura" href="${t.demo || t.repo}" target="_blank" rel="noopener"><img src="${t.img}" alt="Captura de ${esc(t.name)}"${/la-previa|unitru/.test(t.id) ? ' style="object-position:center"' : ""}></a>` : "";
    caps.push({
      id: "p-" + pr.id, grupo: "Proyectos", zona: pr.id, camara: { zona: pr.id, aire: 1.35 }, ancho: true,
      html: `<p class="cap">Ciudadela ${ROMANO[k]}${t.team ? ", en equipo" : ""}</p><h2>${esc(t.name)}</h2><p class="sub">${esc(t.tagline)}</p>
        ${img}
        <p>${esc(t.problem)}</p>
        <ul class="como">${t.approach.slice(0, 3).map((a) => `<li>${esc(a)}</li>`).join("")}</ul>
        ${t.role ? `<p class="rol">${esc(t.role)}</p>` : ""}
        <p class="stack">${t.stack.map(esc).join(", ")}</p>
        <div class="acciones">${t.demo ? `<a class="boton" href="${t.demo}" target="_blank" rel="noopener">Abrir demo</a>` : ""}<a class="boton boton--claro" href="${t.repo}" target="_blank" rel="noopener">Ver código</a></div>`,
    });
  });

  caps.push({
    id: "obra", grupo: "En obra", zona: "obra", camara: { zona: "obra", aire: 1.5 },
    html: `<p class="cap">En obra, ahora mismo</p><h2>doggie-assistant</h2><p class="sub">Asistente personal self-hosted, en Go</p>
      <p>${esc(DATOS.obra.es)}</p>
      <p>Este recinto cambia solo: siempre muestra el repositorio en el que estoy trabajando.</p>
      <div class="acciones"><a class="boton boton--claro" href="https://github.com/${DATOS.obra.repo}" target="_blank" rel="noopener">Ver código</a></div>`,
  });

  caps.push({
    id: "mina", grupo: "La mina", zona: "mina", camara: { mundo: [50, -2, 60, 9, 6], este: true, aire: 1.25 },
    html: `<p class="cap">Bocamina</p><h2>De donde sale todo</h2>
      <p>Cada proyecto empieza como material en bruto: una idea, un problema, el primer commit. Como en las minas andinas, el Muqui cuida la entrada.</p>
      <p>La veta que estoy siguiendo ahora es la inteligencia artificial: aprendizaje por refuerzo y redes neuronales sobre grafos.</p>
      ${herramientas(["entrada"])}`,
  });

  caps.push({
    id: "chancado", grupo: "La planta", zona: "chancado", extra: ["tolva", "chancado"], camara: { mundo: [47.8, 9.8, 51.4, 12.4, 2.4], este: true, aire: 1.5 },
    html: `<p class="cap">Planta concentradora, etapa 1 de 4</p><h2>Chancado: el backend</h2>
      <p>El carro minero vacía la roca en la tolva y la chancadora de quijada la parte en trozos de unos 15 cm. El backend hace lo mismo: recibe el problema entero y lo rompe en piezas manejables.</p>
      ${herramientas(["backend"])}`,
  });

  caps.push({
    id: "cribado", grupo: "La planta", zona: "cribado", camara: { mundo: [44, 10.4, 47.2, 12.2, 2.4], este: true, aire: 1.6 },
    html: `<p class="cap">Planta concentradora, etapa 2 de 4</p><h2>Cribado: el frontend</h2>
      <p>La zaranda vibra y separa por tamaño: lo fino sigue, lo grueso vuelve a chancarse. El frontend es esa malla: solo pasa lo que la persona necesita ver.</p>
      ${herramientas(["frontend"])}`,
  });

  caps.push({
    id: "flotacion", grupo: "La planta", zona: "flotacion", extra: ["molienda", "flotacion"], camara: { mundo: [35.8, 10.4, 43.4, 13.0, 2.2], este: true, aire: 1.3 },
    html: `<p class="cap">Planta concentradora, etapa 3 de 4</p><h2>Molienda y flotación: datos e IA</h2>
      <p>El molino libera el mineral y, en las celdas, el xantato hace que las partículas valiosas se peguen a las burbujas y suban a la espuma. Con los datos pasa igual: de mucha pulpa sin forma, separar lo que vale.</p>
      ${herramientas(["datos"])}`,
  });

  caps.push({
    id: "despacho", grupo: "La planta", zona: "espesado", extra: ["espesado", "despacho"], camara: { mundo: [33.0, 10.6, 36.6, 14.2, 1.4], este: true, aire: 1.6 },
    html: `<p class="cap">Planta concentradora, etapa 4 de 4</p><h2>Espesado y despacho: datos guardados y en producción</h2>
      <p>El espesador recupera el agua, el filtro deja el concentrado seco y el camión sale por la Panamericana. Lo que se guarda va a una base de datos; lo que se entrega, a la nube.</p>
      ${herramientas(["bases", "cloud"])}`,
  });

  caps.push({
    id: "control", grupo: "Sala de control", zona: "control", camara: { mundo: [28.6, 6.6, 48.2, 14.6, 1.8], este: true, aire: 1.1 },
    html: `<p class="cap">Sala de control</p><h2>Donde se juntan las dos carreras</h2>
      <p>Ninguna planta moderna se opera a ojo. La línea punteada lleva las señales de la planta hasta el barrio de servidores, y ahí se cierra el lazo:</p>
      <ol class="lazo"><li><b>Medir.</b> Sensores de nivel, densidad y ley.</li><li><b>Guardar.</b> Un historiador de series de tiempo.</li><li><b>Predecir.</b> Un modelo que estima la ley antes del laboratorio.</li><li><b>Actuar.</b> El control ajusta la dosis de xantato.</li></ol>
      <p>Química para entender el proceso, sistemas para automatizarlo e IA para mejorarlo.</p>`,
  });

  caps.push({
    id: "contacto", grupo: "Contacto", zona: "nikan", camara: { pantalla: [150, 300, 2050, 880], todo: true },
    html: `<p class="cap">Portada norte</p><h2>Una sola entrada, siempre abierta</h2>
      <p>Busco seguir aprendiendo en proyectos reales de backend, frontend, IA o software para la industria química. Si tienes uno, escríbeme.</p>
      <ul class="salidas">
        <li><a href="https://www.linkedin.com/in/johel-andre%C3%A9-vargas-villanueva-2309862b8" target="_blank" rel="noopener"><b>LinkedIn</b><span>Johel Andreé Vargas Villanueva</span></a></li>
        <li><a href="https://github.com/andr2116d" target="_blank" rel="noopener"><b>GitHub</b><span>@andr2116d</span></a></li>
        <li><a href="https://www.instagram.com/andvtr_2" target="_blank" rel="noopener"><b>Instagram</b><span>@andvtr_2</span></a></li>
        <li><a href="https://andr2116d.online/cv/" target="_blank" rel="noopener"><b>Currículum</b><span>PDF en A4</span></a></li>
      </ul>`,
  });

  return caps;
})();
