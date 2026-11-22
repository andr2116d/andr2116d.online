/* Tabla periódica del stack: cada herramienta es un elemento, agrupado por familia
   como los bloques s, d y p de la tabla real. Al pasar o tocar un elemento se muestra
   para qué lo uso y en qué proyectos. */
var ELEMENTOS = (function () {
  "use strict";
  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");

  const FAMILIAS = {
    backend: "Backend", frontend: "Frontend", datos: "Datos e IA", bases: "Bases de datos", cloud: "Nube", entrada: "Herramientas",
  };
  const SIMBOLO = {
    Go: "Go", Python: "Py", FastAPI: "Fa", "Node.js": "Nd", Echo: "Ec", Celery: "Ce", Java: "Jv", "Spring Boot": "Sb",
    Git: "Gt", Playwright: "Pw", Linux: "Lx", PyTorch: "Pt", PaddleOCR: "Po", "scikit-learn": "Sk", pandas: "Pd",
    PostgreSQL: "Pg", MongoDB: "Mg", Redis: "Rd", InfluxDB: "If", Supabase: "Su",
    TypeScript: "Ts", JavaScript: "Js", React: "Re", "Next.js": "Nx", Vue: "Vu", "Tailwind CSS": "Tw", Astro: "As",
    Docker: "Dk", AWS: "Aw", Terraform: "Tf", Vercel: "Vc", Cloudflare: "Cf", Railway: "Rw",
  };
  /* Posición [columna, fila] en una tabla de 10 columnas: bloque s a la izquierda,
     bloque d al centro desde la fila 2 y bloque p a la derecha con un elemento arriba */
  const ORDEN = [
    ["Go", 1, 1], ["Python", 2, 1], ["TypeScript", 10, 1],
    ["FastAPI", 1, 2], ["Node.js", 2, 2], ["Git", 3, 2], ["Playwright", 4, 2], ["Linux", 5, 2], ["PyTorch", 6, 2], ["JavaScript", 7, 2], ["React", 8, 2], ["Next.js", 9, 2], ["Vue", 10, 2],
    ["Echo", 1, 3], ["Celery", 2, 3], ["PaddleOCR", 3, 3], ["scikit-learn", 4, 3], ["pandas", 5, 3], ["PostgreSQL", 6, 3], ["Tailwind CSS", 7, 3], ["Astro", 8, 3], ["Docker", 9, 3], ["AWS", 10, 3],
    ["Java", 1, 4], ["Spring Boot", 2, 4], ["MongoDB", 3, 4], ["Redis", 4, 4], ["InfluxDB", 5, 4], ["Supabase", 6, 4], ["Terraform", 7, 4], ["Vercel", 8, 4], ["Cloudflare", 9, 4], ["Railway", 10, 4],
  ];
  // número atómico: orden de lectura de la tabla
  const LISTA = ORDEN.map(([nombre, col, fila]) => ({ ...DATOS.stack.find((x) => x.name === nombre), col, fila }))
    .sort((a, b) => a.fila - b.fila || a.col - b.col)
    .map((x, i) => ({ ...x, z: i + 1, sim: SIMBOLO[x.name] }));
  const NOMBRE = Object.fromEntries(DATOS.proyectos.map((p) => [p.id, p.short || p.name]));
  const CORTO = { "Tailwind CSS": "Tailwind" };
  const usos = (x) => (x.usa.length ? (x.usa.length === 1 ? "1 proyecto" : x.usa.length + " proyectos") : "Fuera de estos proyectos");

  function html() {
    const celdas = LISTA.map((x) => `
      <button type="button" class="el el--${x.fam}${x.usa.length ? "" : " el--suelto"}" style="grid-column:${x.col};grid-row:${x.fila};--i:${x.z}" data-el="${x.z}" aria-label="${esc(x.name)}, ${FAMILIAS[x.fam]}">
        <span class="el__z">${x.z}</span>${LOGO(x.icon, "el__logo")}<b class="el__sim">${x.sim}</b><span class="el__nom">${esc(CORTO[x.name] || x.name)}</span>
      </button>`).join("");
    const leyenda = Object.entries(FAMILIAS).map(([k, v]) => `<li><button type="button" class="fam fam--${k}" data-fam="${k}" aria-pressed="false">${v}</button></li>`).join("");
    return `
      <div class="tabla">
        <div class="tabla__rejilla">
          <div class="tabla__cab">
            <h2>Tabla periódica del stack</h2>
            <p>Cada herramienta es un elemento y cada color una familia. Toca uno para ver para qué lo uso y en qué proyecto.</p>
            <ul class="tabla__fams" aria-label="Familias">${leyenda}</ul>
          </div>
          ${celdas}
        </div>
        <aside class="tabla__detalle" id="el-detalle" aria-live="polite"></aside>
      </div>`;
  }

  function detalle(x) {
    return `
      <div class="el el--${x.fam} el--grande"><span class="el__z">${x.z}</span>${LOGO(x.icon, "el__logo")}<b class="el__sim">${x.sim}</b><span class="el__nom">${esc(x.name)}</span></div>
      <p class="tabla__fam tabla__fam--${x.fam}">${FAMILIAS[x.fam]}</p>
      <p>${esc(x.txt)}</p>
      <p class="tabla__usos">${usos(x)}</p>
      ${x.usa.length ? `<p class="herr__usa">${x.usa.map((u) => `<a href="#p-${u}" data-ir="proyectos:${u}">${esc(NOMBRE[u])}</a>`).join("")}</p>` : ""}`;
  }

  /* Interacción: se llama una vez que el capítulo está en la página */
  function iniciar(raiz) {
    const panel = raiz.querySelector("#el-detalle"), botones = [...raiz.querySelectorAll(".tabla__rejilla .el")];
    let fijo = LISTA[0];
    const mostrar = (x) => {
      panel.innerHTML = detalle(x);
      botones.forEach((b) => b.classList.toggle("el--activo", +b.dataset.el === x.z));
    };
    const de = (b) => LISTA[+b.dataset.el - 1];
    botones.forEach((b) => {
      b.addEventListener("pointerenter", () => mostrar(de(b)));
      b.addEventListener("focus", () => mostrar(de(b)));
      b.addEventListener("click", () => { fijo = de(b); mostrar(fijo); });
    });
    raiz.querySelector(".tabla__rejilla").addEventListener("pointerleave", () => mostrar(fijo));
    // filtrar por familia
    const fams = [...raiz.querySelectorAll("[data-fam]")];
    fams.forEach((f) => f.addEventListener("click", () => {
      const on = f.getAttribute("aria-pressed") !== "true";
      fams.forEach((g) => g.setAttribute("aria-pressed", String(on && g === f)));
      raiz.querySelector(".tabla").dataset.fam = on ? f.dataset.fam : "";
    }));
    mostrar(fijo);
  }

  return { html, iniciar };
})();
