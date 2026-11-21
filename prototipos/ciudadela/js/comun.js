/* Utilidades compartidas: logos, formato de números y la planta dibujada de cada ciudadela. */
var Comun = (function () {
  "use strict";

  const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  /* Nombre visible de una tecnología → clave en ICONS */
  const CLAVE = {
    Go: "go", Echo: "echo", "Next.js": "nextdotjs", TypeScript: "typescript", JavaScript: "javascript", MongoDB: "mongodb",
    Redis: "redis", InfluxDB: "influxdb", Docker: "docker", Python: "python", FastAPI: "fastapi", Playwright: "playwright",
    React: "react", "PyTorch Geometric": "pytorch", PyTorch: "pytorch", Vue: "vuedotjs", PostgreSQL: "postgresql",
    Celery: "celery", PaddleOCR: "paddlepaddle", Terraform: "terraform", Tailwind: "tailwindcss", "Tailwind CSS": "tailwindcss",
    AWS: "aws", "Node.js": "nodedotjs", Git: "git", Linux: "linux", Vercel: "vercel", Supabase: "supabase",
  };

  /* Logos casi negros se pintan con el color del texto para que se lean de noche. */
  function oscuro(hex) {
    const n = parseInt(hex, 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    return 0.2126 * r + 0.7152 * g + 0.0722 * b < 60;
  }

  /* Contenido del logo: un path de Simple Icons o un SVG propio con sus colores */
  function interior(i) {
    if (i.path) return `<path fill="${oscuro(i.hex) ? "currentColor" : "#" + i.hex}" d="${i.path}"/>`;
    return String(i.svg || "").replace(/(fill|stroke)="#([0-9a-fA-F]{6})"/g, (m, a, h) => (oscuro(h) ? `${a}="currentColor"` : m));
  }

  function logo(clave, clase = "") {
    const i = window.ICONS && ICONS[clave];
    if (!i) return "";
    const vb = i.viewBox || "0 0 24 24";
    return `<svg class="logo ${clase}" viewBox="${vb}" aria-hidden="true" focusable="false">${interior(i)}</svg>`;
  }

  const logoDe = (nombre, clase) => (CLAVE[nombre] ? logo(CLAVE[nombre], clase) : "");

  const fmtK = (n) => (n >= 1000 ? (n / 1000).toFixed(1).replace(".", ",") + " k" : String(n));
  const fmtMiles = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  const pisos = (loc) => Math.max(1, Math.min(6, 1 + Math.round(Math.log2(Math.max(loc || 1500, 1500) / 1500))));
  const ROMANO = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X"];

  const COLOR_LENG = { TypeScript: "#3178C6", Go: "#00ADD8", Python: "#E3BF45", Vue: "#41B883", JavaScript: "#E2C33A", Java: "#B07219", PLpgSQL: "#336790", HCL: "#844FBA", other: "#A39A8C" };

  function barraLenguajes(langs) {
    const seg = langs.map(([n, p]) => `<span style="flex:${p};background:${COLOR_LENG[n] || COLOR_LENG.other}" title="${esc(n === "other" ? "Otros" : n)} ${p} %"></span>`).join("");
    const ley = langs.filter(([n]) => n !== "other").map(([n, p]) => `<li><i style="background:${COLOR_LENG[n] || COLOR_LENG.other}"></i>${esc(n)} <b>${String(p).replace(".", ",")} %</b></li>`).join("");
    return `<div class="lengs"><div class="lengs__barra">${seg}</div><ul class="lengs__ley">${ley}</ul></div>`;
  }

  /* Tipo de ciudadela según lo que hace el proyecto, y el emblema de su plaza */
  function tipo(pr) {
    if (pr.kind && pr.kind !== "auto") return pr.kind;
    const t = [pr.name, pr.es, ...(pr.stack || [])].join(" ").toLowerCase();
    if (/graph|grafo|torch|gemelo/.test(t)) return "graph";
    if (/scrap|playwright|automatiza/.test(t)) return "net";
    if (/pago|finan|gasto|obligac|deuda/.test(t)) return "quipu";
    if (/url|tiempo real|websocket/.test(t)) return "antenna";
    return "stele";
  }
  const TIPO = {
    antenna: ["Tiempo real", "antena"],
    net: ["Automatización", "red de pesca"],
    graph: ["Grafos y aprendizaje", "red de nodos"],
    quipu: ["Pagos y finanzas", "quipu"],
    stele: ["Servicios", "estela"],
  };

  function emblema(kind, cx, cy, k = 1) {
    const g = (s) => `<g class="pl-emb" transform="translate(${cx} ${cy}) scale(${k})">${s}</g>`;
    switch (kind) {
      case "antenna":
        return g(`<path d="M0 10V-6M-7 10l7-16 7 16"/><path d="M-6-12a8 8 0 0 1 12 0M-10-16a14 14 0 0 1 20 0"/><circle cx="0" cy="-7" r="1.8"/>`);
      case "net":
        return g(`<path d="M-11-9h22v18h-22z"/><path d="M-11-3h22M-11 3h22M-4-9v18M4-9v18"/><path d="M-11-9l22 18M11-9l-22 18" opacity=".45"/>`);
      case "graph":
        return g(`<path d="M-9 6L-2-8 8-2 4 9z M-2-8L4 9"/><circle cx="-9" cy="6" r="2.6"/><circle cx="-2" cy="-8" r="2.6"/><circle cx="8" cy="-2" r="2.6"/><circle cx="4" cy="9" r="2.6"/>`);
      case "quipu":
        return g(`<path d="M-12-9h24"/><path d="M-8-9v18M-3-9v14M2-9v19M7-9v12"/><circle cx="-8" cy="0" r="1.6"/><circle cx="-3" cy="3" r="1.6"/><circle cx="2" cy="-2" r="1.6"/><circle cx="2" cy="5" r="1.6"/><circle cx="7" cy="1" r="1.6"/>`);
      default:
        return g(`<path d="M-6 10V-8l6-4 6 4v18z"/><path d="M-3-4h6M-3 0h6M-3 4h6"/>`);
    }
  }

  /* Planta de una ciudadela, siempre a la misma escala para que se puedan comparar.
     Norte a la derecha. Sur: plataforma funeraria, un escalón por nivel. Centro: depósitos,
     audiencia y pozo. Norte: plaza con rampa, emblema y la única entrada. */
  function plano(pr, o = {}) {
    const t = pisos(pr.loc), w = 3.7 + 1.0 * t, d = 3.0 + 0.3 * t, S = o.escala || 52;
    const VW = o.vw || 600, VH = o.vh || 360, ox = (VW - w * S) / 2 - 10, oy = (VH - d * S) / 2 + 4;
    const X = (x) => +(ox + x * S).toFixed(1), Y = (y) => +(oy + y * S).toFixed(1), L = (v) => +(v * S).toFixed(1);
    const kind = tipo(pr), n = Math.max(3, (pr.stack || []).length);
    let s = `<svg class="plano" viewBox="0 0 ${VW} ${VH}" role="img" aria-label="Planta de la ciudadela de ${esc(pr.name)}: ${t} niveles, ${n} depósitos.">`;
    s += `<defs><pattern id="pl-cuad-${pr.id}" width="${S / 4}" height="${S / 4}" patternUnits="userSpaceOnUse" x="${ox}" y="${oy}"><path d="M${S / 4} 0H0V${S / 4}" class="pl-cuad"/></pattern></defs>`;
    s += `<rect width="${VW}" height="${VH}" fill="url(#pl-cuad-${pr.id})"/>`;

    // doble muralla y la entrada al norte
    const g = d / 2;
    s += `<rect class="pl-muro" x="${X(0)}" y="${Y(0)}" width="${L(w)}" height="${L(d)}"/>`;
    s += `<rect class="pl-piso" x="${X(0.18)}" y="${Y(0.18)}" width="${L(w - 0.36)}" height="${L(d - 0.36)}"/>`;
    s += `<rect class="pl-muro2" x="${X(0.34)}" y="${Y(0.34)}" width="${L(w - 0.68)}" height="${L(d - 0.68)}"/>`;
    s += `<rect class="pl-vano" x="${X(w - 0.36)}" y="${Y(g - 0.26)}" width="${L(0.4)}" height="${L(0.52)}"/>`;
    s += `<circle class="pl-estatua" cx="${X(w + 0.2)}" cy="${Y(g - 0.42)}" r="3"/><circle class="pl-estatua" cx="${X(w + 0.2)}" cy="${Y(g + 0.42)}" r="3"/>`;

    // tabiques entre sectores, con un paso en zigzag
    const xs = w * 0.31, xn = w * 0.63;
    s += `<path class="pl-tabique" d="M${X(xs)} ${Y(0.34)}V${Y(d * 0.38)}M${X(xs)} ${Y(d * 0.52)}V${Y(d - 0.34)}M${X(xn)} ${Y(0.34)}V${Y(d * 0.58)}M${X(xn)} ${Y(d * 0.72)}V${Y(d - 0.34)}"/>`;

    // sur: plataforma escalonada, un escalón por nivel
    const pw = Math.min(xs - 0.8, d - 1.1), pcx = (0.34 + xs) / 2, pcy = d * 0.46;
    for (let i = 0; i < t; i++) {
      const k = pw * (1 - i / (t + 0.6));
      s += `<rect class="pl-nivel" style="--i:${i}" x="${X(pcx - k / 2)}" y="${Y(pcy - k / 2)}" width="${L(k)}" height="${L(k)}"/>`;
    }
    s += `<path class="pl-rampa" d="M${X(pcx - pw / 2)} ${Y(pcy + pw / 2 + 0.12)}h${L(pw)}"/>`;

    // centro: depósitos en cuadrícula, audiencia en U y pozo
    const cols = 4, rows = Math.ceil(n / cols), cw = 0.36, cx0 = xs + 0.3, cy0 = 0.62;
    for (let i = 0; i < n; i++) {
      const c = i % cols, r = Math.floor(i / cols);
      s += `<rect class="pl-deposito" x="${X(cx0 + c * (cw + 0.1))}" y="${Y(cy0 + r * (cw + 0.1))}" width="${L(cw)}" height="${L(cw)}"/>`;
    }
    const ay = cy0 + rows * (cw + 0.1) + 0.25, ax = xs + 0.35, aw = Math.min(1.4, xn - xs - 0.7), ah = Math.max(0.7, d - ay - 0.7);
    s += `<path class="pl-audiencia" d="M${X(ax + aw)} ${Y(ay)}H${X(ax)}V${Y(ay + ah)}H${X(ax + aw)}"/>`;
    s += `<circle class="pl-pozo" cx="${X(xn - 0.45)}" cy="${Y(d - 0.85)}" r="${L(0.28)}"/><circle class="pl-pozo2" cx="${X(xn - 0.45)}" cy="${Y(d - 0.85)}" r="${L(0.15)}"/>`;

    // norte: plaza con rampa y emblema
    const qx = xn + 0.25, qw = w - 0.6 - qx, qy = 0.6, qh = d - 1.2;
    s += `<rect class="pl-plaza" x="${X(qx)}" y="${Y(qy)}" width="${L(qw)}" height="${L(qh)}"/>`;
    for (let i = 0; i < 5; i++) s += `<path class="pl-rampa" d="M${X(qx + 0.12)} ${Y(qy + 0.15 + i * 0.12)}h${L(0.5)}"/>`;
    s += emblema(kind, X(qx + qw * 0.58), Y(qy + qh * 0.55), 1.05);

    // rótulos cartográficos con líneas guía
    const rot = (x, y, tx, ty, txt, anc = "start") =>
      `<path class="pl-guia" d="M${x} ${y}L${tx} ${ty}"/><text class="pl-rot" x="${tx + (anc === "start" ? 4 : anc === "end" ? -4 : 0)}" y="${ty + 4}" text-anchor="${anc}">${esc(txt)}</text>`;
    s += rot(X(pcx), Y(pcy - pw / 2), X(0) - 6, Y(0) - 22, `Plataforma, ${t} ${t === 1 ? "nivel" : "niveles"}`, "start");
    s += rot(X(cx0 + 0.6), Y(cy0), Math.max(X(cx0 + 0.9), X(0) + 150), Y(0) - 22, `${n} depósitos`, "start");
    s += rot(X(xn - 0.45), Y(d - 0.85), X(xn - 0.2), Y(d) + 26, "Pozo", "start");
    s += rot(X(ax), Y(ay + ah / 2), X(ax) - 30, Y(d) + 26, "Audiencia", "end");
    s += rot(X(qx + qw * 0.58), Y(qy + qh * 0.55 + 0.35), X(qx + qw * 0.58), Y(d) + 26, "Plaza", "middle");
    s += rot(X(w + 0.2), Y(g + 0.42), X(w) + 26, Y(g) + 46, "Entrada", "start");

    // norte y escala
    const nx = VW - 34, ny = 38;
    s += `<g class="pl-norte" transform="translate(${nx} ${ny})"><path d="M-12 0H12M6-6L12 0 6 6"/><text x="0" y="22" text-anchor="middle">N</text></g>`;
    s += `<g class="pl-escala" transform="translate(24 ${VH - 22})"><path d="M0 0H${S}M0-5V5M${S / 2}-3V3M${S}-5V5"/><text x="${S + 8}" y="4">misma escala en todas las láminas</text></g>`;
    return s + "</svg>";
  }

  return { esc, logo, interior, logoDe, CLAVE, fmtK, fmtMiles, pisos, ROMANO, COLOR_LENG, barraLenguajes, tipo, TIPO, emblema, plano };
})();
