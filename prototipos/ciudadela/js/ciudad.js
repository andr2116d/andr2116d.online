/* Ciudadela isométrica en SVG: cada proyecto levanta su propio recinto, como en Chan Chan. */
(function (root) {
"use strict";
const U = 24, ZH = 18.9, OX = 478, OY = 196, W0 = 1200, H0 = 800, STEP = 4.5;
const f = n => Math.round(n * 10) / 10, f3 = n => Math.round(n * 1000) / 1000;
let DX = 0, EX = 0; // DX: current east shift (world units); EX: how much the compound grew to the east
const P = (x, y, z = 0) => [OX + (x + DX - y) * U, OY + (x + DX + y) * U / 2 - z * ZH];
const east = fn => { const k = DX; DX = EX; const r = fn(); DX = k; return r; };
const pt = (x, y, z = 0) => { const q = P(x, y, z); return f(q[0]) + "," + f(q[1]); };
const poly = (a, cls, ex = "") => `<polygon class="${cls}" points="${a.map(p => pt(p[0], p[1], p[2] || 0)).join(" ")}"${ex}/>`;
const pl = (a, cls, ex = "") => `<polyline class="${cls}" points="${a.map(p => pt(p[0], p[1], p[2] || 0)).join(" ")}"${ex}/>`;
const ln = (a, b, cls, ex = "") => { const p = P(...a), q = P(...b); return `<line class="${cls}" x1="${f(p[0])}" y1="${f(p[1])}" x2="${f(q[0])}" y2="${f(q[1])}"${ex}/>`; };
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function wrap(text, n) { const out = []; let cur = ""; String(text).split(/\s+/).forEach(w => { if ((cur + " " + w).trim().length > n) { if (cur) out.push(cur); cur = w; } else cur = (cur + " " + w).trim(); }); if (cur) out.push(cur); return out; }

/* ---------- palettes ---------- */
const PAL = {
  light: {
    sky1: "#D5D9D6", sky2: "#E9E1D1", hill1: "#CBC5B5", hill2: "#BFB6A2", cloud: "#F2EEE6",
    sand: "#DAC6A1", beach: "#E6D7B8", floor: "#E4D3B1", gravel: "#CEBD9B", pad: "#D3CDBF", path: "#E8DABD",
    at: "#D3B387", al: "#BC9569", ar: "#98734F", at2: "#DDC095", edge: "rgba(70,45,20,.30)", brick: "rgba(80,50,25,.14)", fz: "rgba(86,55,28,.42)",
    sh: "rgba(70,45,20,.17)", basel: "#A8875F", baser: "#8B6C4A", seaside: "#5F8786",
    sea: "#86A6A2", sea2: "#A7C0BA", foam: "#F1EFE6",
    st1: "#D5DADC", st2: "#A3ACB0", st3: "#737D82", conc: "#CFC8BA", concl: "#B5AD9E", concr: "#9D9586",
    rack: "#55535A", rackl: "#433F47", rackr: "#35323A", led: "#5C8F4E", wood: "#9C7449", woodl: "#86603A", woodr: "#6F4F30",
    gold: "#B8862A", red: "#A9432B", ink: "#2E2419", muted: "#76654F", halo: "rgba(240,233,220,.92)",
    g0: "#5C7286", g1: "#A0573D", g2: "#7B8048", g3: "#B88A3E",
    tree: "#7E8648", tree2: "#949B5B", trunk: "#6B5137", crane: "#C49536", crane2: "#9A7226",
    win: "#6B4E33", glow: 0, person: "#4A3A2C", dog: "#5A4A40", water: "#76A1A0", water2: "#A6C4BF", reed: "#7E8A44", reed2: "#B7A35A",
    card: "rgba(244,238,227,.94)", cardline: "#8A7860", star: 0, moon: 0, cloudo: .55,
    sp1: "#B5402B", sp2: "#2D7672", sp3: "#E0A72E", sp4: "#3B5B8E", spw: "#F6F0E4", spk: "#2A211A",
    ch0: "#1D1A20", ch1: "#EC4A92", ch2: "#F3D33B", ch3: "#46C46A", ch4: "#F0813A",
    glass: "#D9E4E3", glass2: "#9FB4B4", liq: "#5E9C8B", liq2: "#86BFAE", roto: "#3A3B40", roto2: "#2B2C30",
    moto: "#B7472F", moto2: "#8E3522", plyl: "#B99467", aoc: "rgba(60,35,15,.075)", asph: "#8E8678", panel: "#4E6680", seaD: "#5F8784", hic: "rgba(255,248,232,.55)", luzA: .22, luzB: .2, skin: "#8A5E3F", pel: "#8F877A", pel2: "#6E675C", beak: "#D0A04A", bulb: .55, hazard: "#D9A72C",
  },
  dark: {
    sky1: "#0C1120", sky2: "#1B1F31", hill1: "#171B2A", hill2: "#1F2335", cloud: "#2A2F44",
    sand: "#232230", beach: "#2B2A38", floor: "#2E2B3A", gravel: "#232230", pad: "#2A2A35", path: "#35334A",
    at: "#5E5568", al: "#4A4255", ar: "#352F40", at2: "#6A6075", edge: "rgba(0,0,0,.42)", brick: "rgba(0,0,0,.2)", fz: "rgba(222,186,120,.26)",
    sh: "rgba(0,0,0,.16)", basel: "#211F2B", baser: "#1A1822", seaside: "#101C2A",
    sea: "#172839", sea2: "#22384C", foam: "#5E7085",
    st1: "#707B8C", st2: "#4F596A", st3: "#363E4C", conc: "#43424E", concl: "#35343F", concr: "#2A2932",
    rack: "#1F2028", rackl: "#18191F", rackr: "#121318", led: "#F0B34A", wood: "#5B4532", woodl: "#4A3828", woodr: "#3A2C20",
    gold: "#DDAE4E", red: "#DB6646", ink: "#ECE3D2", muted: "#A0978A", halo: "rgba(17,21,34,.9)",
    g0: "#7B93A8", g1: "#C07250", g2: "#9AA062", g3: "#D3A656",
    tree: "#2D3A2E", tree2: "#36453A", trunk: "#2A2220", crane: "#A7843A", crane2: "#735A22",
    win: "#F2B54C", glow: 1, person: "#0D0E15", dog: "#0D0E15", water: "#1A3446", water2: "#2B4C60", reed: "#45523A", reed2: "#7A6B3A",
    card: "rgba(15,19,32,.93)", cardline: "#6F6758", star: 1, moon: 1, cloudo: 0,
    sp1: "#C8573F", sp2: "#3F8E89", sp3: "#D7A845", sp4: "#5677AA", spw: "#CFC6B6", spk: "#141218",
    ch0: "#121015", ch1: "#E0508F", ch2: "#E3C845", ch3: "#52BD72", ch4: "#E0823F",
    glass: "#5D6A78", glass2: "#3E4957", liq: "#3E7F70", liq2: "#5FA593", roto: "#1C1C22", roto2: "#141418",
    moto: "#9E3E2A", moto2: "#76301F", plyl: "#6A513A", aoc: "rgba(0,0,0,.13)", asph: "#1D1C26", panel: "#26344A", seaD: "#0B1622", hic: "rgba(255,226,180,.16)", luzA: .06, luzB: .35, skin: "#5A4033", pel: "#4A4752", pel2: "#36343D", beak: "#B88E45", bulb: 1, hazard: "#B98F2C",
  },
};

/* ---------- content ---------- */
const STACK = [
  { es: "Backend", en: "Backend", items: ["Go", "Python", "Java", "Node.js", "FastAPI", "Spring Boot", "Echo", "Celery"] },
  { es: "Frontend", en: "Frontend", items: ["TypeScript", "JavaScript", "React", "Vue.js", "Next.js", "Tailwind", "Astro"] },
  { es: "Datos e IA", en: "Data & AI", items: ["PyTorch", "scikit-learn", "PaddleOCR", "pandas", "PostgreSQL", "MongoDB", "Redis", "InfluxDB", "Supabase"] },
  { es: "Cloud", en: "Cloud", items: ["AWS", "Cloudflare", "Vercel", "Railway", "Docker", "Terraform", "Git", "Linux", "Playwright"] },
];
const TXT = {
  es: {
    kicker: "PLANO DE LA CIUDADELA", role: "Backend · Frontend · Inteligencia Artificial",
    studies: "Ing. Química · UNT   ×   Ing. de Sistemas e IA · UPAO", place: "Trujillo, Perú · 8°06′ S  79°04′ O", scale: "1:500",
    steps: {
      nikan: { lab: ["NIK AN · CASA DEL CENTRO", "Sobre mí"], cap: "NIK AN · CASA DEL CENTRO", title: "Sobre mí" },
      plaza: { lab: ["PLAZA", "Sobre mí"], cap: "PLAZA DEL FUNDADOR", title: "Sobre mí",
        body: "Desarrollador backend y frontend autodidacta, de Trujillo. De la química traigo el pensamiento en procesos; de sistemas, las herramientas para automatizarlos.",
        detail: ["Construyo APIs y aplicaciones completas, de la base de datos a la interfaz. Hoy aprendo IA: aprendizaje por refuerzo y redes de grafos."] },
      reactores: { lab: ["BARRIO DE REACTORES", "Química"], cap: "BARRIO DE LOS REACTORES", title: "Ingeniería Química", sub: "Universidad Nacional de Trujillo",
        body: "De aquí viene el pensamiento en procesos: entradas, transformaciones y salidas. Lo que sale de los reactores baja por el canal hasta los servidores: mi primer pipeline.",
        detail: ["Paso de balances de materia a balanceadores de carga sin cambiar de cuaderno."] },
      servidores: { lab: ["BARRIO DE SERVIDORES", "Sistemas e IA"], cap: "BARRIO DE LOS SERVIDORES", title: "Sistemas e IA", sub: "Universidad Privada Antenor Orrego",
        body: "De aquí salen las herramientas para automatizar esos procesos. El canal trae los datos; en el muro, el friso de celosía se volvió red neuronal.",
        detail: ["Foco actual: aprendizaje por refuerzo y redes neuronales de grafos."] },
      depositos: { lab: ["DEPÓSITOS", "Stack"], cap: "DEPÓSITOS", title: "Stack",
        body: "Un cuarto por herramienta, como los depósitos donde Chan Chan guardaba lo valioso. Los grafitis del muro dicen lo mismo, pero más fuerte.", stack: true },
      obra: { lab: ["EN OBRA", "doggie-assistant"], cap: "EN OBRA · AHORA MISMO", title: "doggie-assistant",
        body: "El anexo que estoy levantando ahora. Este recinto cambia solo: siempre muestra el repo de mi último commit.",
        link: ["github.com/andr2116d/doggie-assistant"] },
      huachaque: { lab: ["HUACHAQUE", "Actividad"], cap: "HUACHAQUE · ACTIVIDAD EN GITHUB", title: "Actividad",
        body: "El huachaque es mi data lake: aquí se junta todo lo que hago en GitHub.",
        stats: [["2.399", "contribuciones en 12 meses"], ["14", "días de racha más larga"], ["21%", "de días activos"]],
        detail: ["TypeScript 36% · Go 20% · Python 18% · Java 10% · Vue 7%"] },
      portada: { lab: ["PORTADA NORTE", "Contacto"], cap: "PORTADA NORTE · CONTACTO", title: "Contacto",
        body: "Una sola entrada, como en Chan Chan. Abierto a colaborar en backend, frontend, IA y software para la industria química.",
        link: ["github.com/andr2116d", "linkedin.com/in/johel-andreé-vargas-villanueva", "instagram.com/andvtr_2"] },
    },
  },
  en: {
    kicker: "CITADEL SITE PLAN", role: "Backend · Frontend · Artificial Intelligence",
    studies: "Chemical Eng. · UNT   ×   Systems Eng. & AI · UPAO", place: "Trujillo, Peru · 8°06′ S  79°04′ W", scale: "1:500",
    steps: {
      nikan: { lab: ["NIK AN · CENTER HOUSE", "About me"], cap: "NIK AN · CENTER HOUSE", title: "About me" },
      plaza: { lab: ["PLAZA", "About me"], cap: "FOUNDER'S PLAZA", title: "About me",
        body: "Self-taught backend and frontend developer from Trujillo. Chemistry gave me process thinking; systems gave me the tools to automate it.",
        detail: ["I build APIs and full apps, from the database to the interface. Right now I'm learning AI: reinforcement learning and graph networks."] },
      reactores: { lab: ["REACTOR QUARTER", "Chemistry"], cap: "REACTOR QUARTER", title: "Chemical Engineering", sub: "Universidad Nacional de Trujillo",
        body: "This is where my process thinking comes from: inputs, transformations and outputs. Whatever leaves the reactors flows down the canal to the servers: my first pipeline.",
        detail: ["I switch from mass balances to load balancers without changing notebooks."] },
      servidores: { lab: ["SERVER QUARTER", "Systems & AI"], cap: "SERVER QUARTER", title: "Systems & AI", sub: "Universidad Privada Antenor Orrego",
        body: "This is where the tools to automate those processes come from. The canal brings the data in; on the wall, the lattice frieze turned into a neural network.",
        detail: ["Current focus: reinforcement learning and graph neural networks."] },
      depositos: { lab: ["STOREROOMS", "Stack"], cap: "STOREROOMS", title: "Stack",
        body: "One room per tool, like the storerooms where Chan Chan kept its valuables. The graffiti on the wall says the same thing, louder.", stack: true },
      obra: { lab: ["UNDER CONSTRUCTION", "doggie-assistant"], cap: "UNDER CONSTRUCTION · RIGHT NOW", title: "doggie-assistant",
        body: "The annex I'm building right now. This compound updates itself: it always shows the repo of my latest commit.",
        link: ["github.com/andr2116d/doggie-assistant"] },
      huachaque: { lab: ["HUACHAQUE", "Activity"], cap: "HUACHAQUE · GITHUB ACTIVITY", title: "Activity",
        body: "The huachaque is my data lake: everything I do on GitHub pools here.",
        stats: [["2,399", "contributions in 12 months"], ["14", "day longest streak"], ["21%", "of days active"]],
        detail: ["TypeScript 36% · Go 20% · Python 18% · Java 10% · Vue 7%"] },
      portada: { lab: ["NORTH GATE", "Contact"], cap: "NORTH GATE · CONTACT", title: "Contact",
        body: "A single entrance, as in Chan Chan. Open to working together on backend, frontend, AI and software for the chemical industry.",
        link: ["github.com/andr2116d", "linkedin.com/in/johel-andreé-vargas-villanueva", "instagram.com/andvtr_2"] },
    },
  },
};
const GRAF = {
  es: { cart: "EMOLIENTE", soon: "PRÓXIMAMENTE" },
  en: { cart: "EMOLIENTE", soon: "COMING SOON" },
};
let LANG = "es";
/* Projects come from data; the citadel builds one audiencia per project. */
const LANGC = { TypeScript: "#3178C6", Go: "#00ADD8", Python: "#E3BF45", Vue: "#41B883", JavaScript: "#E2C33A", Java: "#B07219", PLpgSQL: "#336790", other: "#A39A8C" };
const PROJECTS = [
  { id: "quikko", name: "Quikko", kind: "auto", repo: "andr2116d/Quikko", demo: "quikko.vercel.app",
    es: "Acortador de URLs con API en Go, métricas en tiempo real por WebSocket, GeoIP y dashboard en Next.js.",
    en: "URL shortener with a Go API, real-time metrics over WebSockets, GeoIP and a Next.js dashboard.",
    loc: 16700, tag: { es: "Acortador de URLs con métricas en tiempo real.", en: "URL shortener with real-time metrics." }, stack: ["Go", "Next.js", "MongoDB", "Redis", "InfluxDB"], langs: [["TypeScript", 55.0], ["Go", 44.4], ["other", .6]] },
  { id: "unitru", name: "UNITRU Academic", kind: "auto", repo: "andr2116d/UNITRU-ACADEMIC", demo: "unitru-academic.vercel.app",
    es: "Dashboard académico para estudiantes de la UNT: automatiza el SUV, predice notas y optimiza horarios.",
    en: "Academic dashboard for UNT students: automates the university portal, predicts grades and optimizes schedules.",
    loc: 7200, tag: { es: "Dashboard académico para estudiantes de la UNT.", en: "Academic dashboard for UNT students." }, stack: ["FastAPI", "Playwright", "Next.js", "Docker"], langs: [["Python", 62.3], ["TypeScript", 36.6], ["other", 1.1]] },
  { id: "gemelo", name: "Gemelo Socioeconómico LL", short: "Gemelo LL", kind: "auto", repo: "andr2116d/gemelo-socioeconomico-ll", demo: "gemelo-socioeconomico-ll.vercel.app",
    es: "Grafo de los 83 distritos de La Libertad con GraphSAGE, detección de comunidades y simulador de escenarios.",
    en: "Graph of La Libertad's 83 districts with GraphSAGE, community detection and a scenario simulator.",
    loc: 3000, tag: { es: "Gemelo digital de los 83 distritos de La Libertad.", en: "Digital twin of La Libertad's 83 districts." }, stack: ["PyTorch Geometric", "FastAPI", "Next.js", "Leaflet"], langs: [["TypeScript", 84.6], ["Python", 12.9], ["other", 2.5]] },
  { id: "deconsta", name: "Deconsta", kind: "auto", repo: "andr2116d/Deconsta", demo: "",
    es: "Gestión de pagos y obligaciones: roles de gerente y asistente, calendario de vencimientos y aprobación de gastos.",
    en: "Payments and obligations: manager and assistant roles, a due-date calendar and expense approval.",
    loc: 57000, tag: { es: "Pagos y obligaciones, con roles y calendario.", en: "Payments and obligations, with roles and a calendar." }, stack: ["Python", "Vue", "TypeScript", "PL/pgSQL", "Terraform"], langs: [["Python", 53.5], ["Vue", 28.4], ["TypeScript", 16.5], ["other", 1.6]] },
];
const NOW = { name: "doggie-assistant", repo: "andr2116d/doggie-assistant", ago: { es: "hace 2 días", en: "2 days ago" },
  es: "Asistente personal con IA, self-hosted y en Go: un agente LLM que actúa con tareas asíncronas sobre un bus de eventos NATS JetStream, con herramientas MCP y una interfaz de terminal.",
  en: "Self-hosted AI personal assistant in Go: an LLM agent that acts through async tasks on an embedded NATS JetStream event bus, with MCP tools and a full-screen terminal UI.",
  tag: { es: "Asistente personal con IA, self-hosted, en Go: un agente LLM que trabaja con tareas asíncronas, herramientas MCP y una interfaz de terminal.", en: "Self-hosted AI personal assistant in Go: an LLM agent working through async tasks, MCP tools and a terminal UI." },
  loc: 38600, stack: ["Go", "NATS JetStream", "MCP", "TUI"], langs: [["Go", 99.9], ["other", .1]] };
const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
let AUD = [], ORDER = [];
const REGION = {
  plaza: [10.6, 10.6, 17.6, 14.5], reactores: [.5, 4.4, 4.9, 13.2], servidores: [23, 1, 29.2, 7.8], depositos: [6.85, 3.7, 21.45, 5.95],
  obra: [23, 9.2, 29.4, 15.8], huachaque: [17.9, 10.7, 21.35, 14.35], portada: [12.2, 13.9, 16, 16.4],
};
// label: [screenX, screenY, anchor world point or null]
const LABEL = {
  plaza: [[16.2, 13.3, 0], null], portada: [[12.9, 17.6, 0], [13.9, 15.2, 0]], reactores: [[2.9, 15.3, 0], [2.6, 12.4, 0]],
  depositos: [[588, 229], [11.5, 4.3, .6]], servidores: [[1040, 384], [26.6, 3.4, 1.9]],
  obra: [[28.3, 17.4, 0], [27.2, 14.1, 0]], huachaque: [[19.62, 12.5, -.95], null],
};

/* The citadel grows: one audiencia per project, in a row; past four, the compound stretches east. */
const kfmt = (n, lang) => n >= 1000 ? String((n / 1000).toFixed(n >= 100000 ? 0 : 1)).replace(".", lang === "es" ? "," : ".") + " k" : String(n);
const tiers = loc => Math.max(1, Math.min(6, 1 + Math.round(Math.log2(Math.max(loc || 1500, 1500) / 1500))));
/* The city: like Chan Chan, every new ruler (project) builds its own ciudadela, sized by its lines of code.
   Compounds are packed in north–south columns (north = +x, sea to the west = +y); gaps become SIAR barrios and huachaques. */
let CITY = [], FILL = [];
const CY0 = 2.1, CY1 = 14.7, CX0 = 5.7, CXMAX = 22.4;
function classify(pr) {
  if (pr.kind && pr.kind !== "auto") return pr.kind;
  const t = [pr.name, pr.es, pr.en, ...(pr.stack || [])].join(" ").toLowerCase();
  if (/graph|grafo|torch|gemelo|twin|machine|ml\b/.test(t)) return "graph";
  if (/scrap|playwright|crawler|automatiza|automates/.test(t)) return "net";
  if (/pago|payment|finan|gasto|expense|contab|obligac/.test(t)) return "quipu";
  if (/url|tiempo real|real-time|websocket|api/.test(t)) return "antenna";
  return "stele";
}
function setProjects(list) {
  [...AUD, { id: "nikan" }].forEach(p => { delete REGION[p.id]; delete LABEL[p.id]; });
  AUD = list.slice(0, 12);
  const items = AUD.map(pr => { const t = tiers(pr.loc); return { id: pr.id, pr, kind: classify(pr), t, w: 3.7 + 1.0 * t, d: 3.0 + .3 * t }; })
    .sort((a, b) => b.w * b.d - a.w * a.d);
  items.splice(Math.min(1, items.length), 0, { id: "nikan", kind: "founder", t: 0, w: 6.6, d: 4.5 });
  // greedy columns, filled from the back (small y) to the front
  CITY = []; FILL = [];
  let x = CX0, col = [], colW = 0, y = CY0;
  const closeCol = () => { if (!col.length) return; if (CY1 - y > 1.2) FILL.push([x, y, x + colW, CY1]); x += colW + .85; col = []; colW = 0; y = CY0; };
  items.forEach(it => {
    if (y + it.d > CY1 + .01) closeCol();
    it.x0 = x; it.y0 = y; col.push(it); colW = Math.max(colW, it.w); y += it.d + .8;
    CITY.push(it);
  });
  closeCol();
  // centre narrower compounds inside their column, and push the founder's palace toward the viewer
  EX = Math.max(0, x - .85 + .5 + .9 - 22.3); // keep the perimeter wall clear of the canal and the server quarter
  ORDER = ["nikan", ...AUD.map(p => p.id), "reactores", "servidores", "obra"];
  CITY.forEach(c => { REGION[c.id] = [c.x0, c.y0, c.x0 + c.w, c.y0 + c.d]; LABEL[c.id] = [[c.x0 + c.w * .55, c.y0 + c.d * .5, 2.9], null]; });
}
setProjects(PROJECTS);
const kfmt0 = (n, lang) => n >= 1000 ? String((n / 1000).toFixed(n >= 100000 ? 0 : 1)).replace(".", lang === "es" ? "," : ".") + " k" : String(n);
const tiers0 = loc => Math.max(1, Math.min(6, 1 + Math.round(Math.log2(Math.max(loc || 1500, 1500) / 1500))));
const PSTEP = (pr, lang, k) => ({ lab: [kfmt(pr.loc, lang) + (lang === "es" ? " LÍNEAS" : " LINES"), pr.short || pr.name], cap: (lang === "es" ? "CIUDADELA " : "CIUDADELA ") + ROMAN[k], title: pr.name, body: pr[lang] });

/* ---------- primitives ---------- */
let SH = [];
let NOSH = false;
let REAL = false; // luz y sombras más naturales: degradado en las caras y sombras difusas
function shadow(x, y, w, d, h) { if (NOSH) return; const a = h * .55, b = h * .14; SH.push(poly([[x, y], [x + w, y], [x + w + a, y + b], [x + w + a, y + d + b], [x + a, y + d + b], [x, y + d]].map(p => [p[0], p[1], .004]), "sh")); }
function box(x, y, z, w, d, h, cls = "adobe", o = {}) {
  const T = z + h;
  const top = [[x, y, T], [x + w, y, T], [x + w, y + d, T], [x, y + d, T]];
  const L = [[x, y + d, z], [x + w, y + d, z], [x + w, y + d, T], [x, y + d, T]];
  const R = [[x + w, y, z], [x + w, y + d, z], [x + w, y + d, T], [x + w, y, T]];
  if (o.shadow !== false && z < .05 && h > .25) shadow(x, y, w, d, h);
  let s = `<g class="${cls}">` + poly(L, "l") + poly(R, "r");
  const brick = o.brick !== undefined ? o.brick : /adobe/.test(cls);
  if (brick) s += poly(L, "ov", ' fill="url(#bkL)"') + poly(R, "ov", ' fill="url(#bkR)"');
  if (o.fz) s += poly(L, "ov", ` fill="url(#${o.fz}L)"`) + poly(R, "ov", ` fill="url(#${o.fz}R)"`);
  if (o.ao !== false && h >= .45 && z < .05 && /adobe|conc|ply/.test(cls)) {
    const a1 = Math.min(.6, h * .42), a2 = a1 * .45;
    [a1, a2].forEach(a => { s += poly([[x, y + d, 0], [x + w, y + d, 0], [x + w, y + d, a], [x, y + d, a]], "ao") + poly([[x + w, y, 0], [x + w, y + d, 0], [x + w, y + d, a], [x + w, y, a]], "ao"); });
  }
  if (REAL && h >= .3 && (w > .3 || d > .3)) s += poly(L, "luz", ' fill="url(#gLuzL)"') + poly(R, "luz", ' fill="url(#gLuzR)"');
  s += poly(top, "t");
  if (REAL && (w > .6 || d > .6)) s += poly(top, "luz", ' fill="url(#gLuzT)"');
  if (w > .2 || d > .2) s += pl([[x, y + d, T], [x + w, y + d, T], [x + w, y, T]], "hi");
  return s + (o.extra || "") + "</g>";
}
const faceL = (Y, u0, v0, u1, v1, cls) => poly([[u0, Y, v0], [u1, Y, v0], [u1, Y, v1], [u0, Y, v1]], cls);
const faceR = (X, u0, v0, u1, v1, cls) => poly([[X, u0, v0], [X, u1, v0], [X, u1, v1], [X, u0, v1]], cls);
const topQ = (x, y, z, w, d, cls, ex = "") => poly([[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]], cls, ex);
function cyl(x, y, z, r, h, cls, fill, sh = true) {
  if (sh && z < .05) shadow(x - r * .7, y - r * .7, r * 1.4, r * 1.4, h);
  const [cx, yb] = P(x, y, z), yt = yb - h * ZH, rx = r * U * 1.414, ry = rx / 2;
  return `<g class="${cls}"><path class="cb" d="M${f(cx - rx)} ${f(yb)}A${f(rx)} ${f(ry)} 0 0 0 ${f(cx + rx)} ${f(yb)}L${f(cx + rx)} ${f(yt)}L${f(cx - rx)} ${f(yt)}Z" fill="${fill}"/><ellipse class="ct" cx="${f(cx)}" cy="${f(yt)}" rx="${f(rx)}" ry="${f(ry)}"/></g>`;
}
let PK = 0;
function person(x, y, z = 0, cls = "person") {
  const [px, py] = P(x, y, z), k = PK++ % 6;
  return `<g class="${cls}"><path class="legs" d="M${f(px - .7)} ${f(py - 3.4)}V${f(py)}M${f(px + .7)} ${f(py - 3.4)}V${f(py)}"/><rect class="shirt s${k}" x="${f(px - 1.5)}" y="${f(py - 8)}" width="3" height="5" rx="1.2"/><circle class="head" cx="${f(px)}" cy="${f(py - 9.6)}" r="1.6"/></g>`;
}
function hcyl(x0, x1, y, z, r, cls) { // horizontal cylinder along x
  const ring = x => [...Array(28)].map((_, i) => { const a = i / 28 * Math.PI * 2; return P(x, y + r * Math.cos(a), z + r + r * Math.sin(a)); });
  const pts = ring(x0).concat(ring(x1)).sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  pts.forEach(q => { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); });
  pts.slice().reverse().forEach(q => { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); });
  const hull = lo.slice(0, -1).concat(up.slice(0, -1));
  const d = a => "M" + a.map(q => f(q[0]) + " " + f(q[1])).join("L") + "Z";
  return `<g class="${cls}"><path class="hb" d="${d(hull)}"/><path class="hc" d="${d(ring(x1))}"/></g>`;
}
function nfpa(px, py, k = 1) { // NFPA 704 diamond
  const q = 4.2 * k, sq = (dx, dy, c, n) => `<path class="nf ${c}" d="M${f(px + dx)} ${f(py + dy - q)}L${f(px + dx + q)} ${f(py + dy)}L${f(px + dx)} ${f(py + dy + q)}L${f(px + dx - q)} ${f(py + dy)}Z"/><text class="nft" x="${f(px + dx)}" y="${f(py + dy + 1.6 * k)}" font-size="${f(4.4 * k)}" text-anchor="middle">${n}</text>`;
  return `<g>${sq(0, -q, "nr", 3)}${sq(-q, 0, "nb", 2)}${sq(q, 0, "ny", 1)}${sq(0, q, "nw", "")}</g>`;
}
function valve(x, y, z) { const [a, b] = P(x, y, z); return `<g class="valve"><circle cx="${f(a)}" cy="${f(b - 3.2)}" r="2.6"/><path d="M${f(a - 2.6)} ${f(b - 3.2)}h5.2M${f(a)} ${f(b - 5.8)}v5.2M${f(a)} ${f(b - .6)}v1"/></g>`; }
function dog(x, y) {
  const [px, py] = P(x, y, 0);
  return `<g class="dogwalk"><g class="dog"><path d="M${f(px - 4)} ${f(py - 4.2)}h7.2a1.2 1.2 0 0 1 0 2.4h-7.2z"/><circle cx="${f(px + 4.4)}" cy="${f(py - 5.6)}" r="1.5"/><path d="M${f(px + 4.6)} ${f(py - 7.3)}l.9 -2.2l.6 2z"/><path d="M${f(px - 4)} ${f(py - 3.8)}l-2.2 -2.4" class="tail"/><rect x="${f(px - 3.6)}" y="${f(py - 2)}" width=".9" height="2.2"/><rect x="${f(px - 1.9)}" y="${f(py - 2)}" width=".9" height="2.2"/><rect x="${f(px + 1)}" y="${f(py - 2)}" width=".9" height="2.2"/><rect x="${f(px + 2.5)}" y="${f(py - 2)}" width=".9" height="2.2"/></g></g>`;
}
function tree(x, y, s = 1) {
  shadow(x - .5 * s, y - .5 * s, 1 * s, 1 * s, .9 * s);
  const [tx, ty] = P(x, y, 0), [cx, cy] = P(x, y, 1.05 * s);
  return `<g class="treeg"><path class="trunk" d="M${f(tx)} ${f(ty)}L${f(tx)} ${f(cy + 5)}M${f(tx)} ${f(cy + 9)}l-5 -5M${f(tx)} ${f(cy + 7)}l6 -4"/><ellipse class="cn1" cx="${f(cx - 6 * s)}" cy="${f(cy + 2)}" rx="${f(11 * s)}" ry="${f(5.2 * s)}"/><ellipse class="cn1" cx="${f(cx + 7 * s)}" cy="${f(cy + 1.5)}" rx="${f(12 * s)}" ry="${f(5.6 * s)}"/><ellipse class="cn2" cx="${f(cx)}" cy="${f(cy - 2.5)}" rx="${f(12.5 * s)}" ry="${f(5.4 * s)}"/></g>`;
}
function torch(x, y, z) {
  const [px, py] = P(x, y, z);
  return `<g><circle class="halo" cx="${f(px)}" cy="${f(py - 4)}" r="26" fill="url(#gGlow)"/><path class="flame" d="M${f(px)} ${f(py)}c-2.6 -3 -1.4 -6.4 0 -8.6c1.4 2.2 2.6 5.6 0 8.6z"/></g>`;
}
function walls2(x0, y0, x1, y1, fz = "bd") { // U-shaped audiencia walls
  const t = .32, h = 1.1; let back = "", side = "";
  for (let u = x0 + .55; u + .32 < x1 - .35; u += .78) back += faceL(y0 + t, u, .28, u + .3, .74, "niche");
  for (let u = y0 + .62; u + .32 < y1 - .3; u += .78) side += faceR(x0 + t, u, .28, u + .3, .74, "niche");
  return { back: box(x0, y0, 0, x1 - x0, t, h, "adobe", { fz, extra: back }) + box(x0, y0 + t, 0, t, y1 - y0 - t, h, "adobe", { fz, extra: side }),
           front: box(x1 - t, y0 + t, 0, t, y1 - y0 - t, .55, "adobe") };
}

/* ---------- paint on walls ---------- */
// local coords: 1 unit = 1/U world along the wall, y grows downward along the wall height
const onL = (Y, u, v, inner) => { const [ex, ey] = P(u, Y, v); return `<g transform="matrix(1,.5,0,${f3(ZH / U)},${f(ex)},${f(ey)})">${inner}</g>`; };
const onR = (X, u, v, inner) => { const [ex, ey] = P(X, u, v); return `<g transform="matrix(1,-.5,0,${f3(ZH / U)},${f(ex)},${f(ey)})">${inner}</g>`; };
// graffiti: piece (outlined + halo), fill, stencil, script
function tag(txt, x, y, size, style, col, o = {}) {
  const rot = o.rot ? ` transform="rotate(${o.rot} ${x} ${y})"` : "", ls = o.ls ? ` letter-spacing="${o.ls}"` : "";
  const t = (cls) => `<text class="${cls}" x="${x}" y="${y}" font-size="${size}"${ls}${rot}>${esc(txt)}</text>`;
  let s = "";
  if (style === "piece") s += t(`gf halo`) + t(`gf piece ${col}`);
  else s += t(`gf ${style} ${col}`);
  if (o.drip) {
    const r = rng(o.drip), w = txt.length * size * (style === "script" ? .42 : .66), n = o.dn || Math.max(2, Math.round(txt.length * .5));
    for (let i = 0; i < n; i++) { const dx = x + 3 + r() * (w - 6), len = 3 + r() * (size * .35); s += `<path class="drip ${col}" d="M${f(dx)} ${f(y - 1)}v${f(len)}"${rot}/>`; }
  }
  return s;
}
const rotoplas = (x, y, z) => { const [cx, cy] = P(x, y, z + .5); return cyl(x, y, z, .24, .46, "roto", "url(#gRoto)", false) + `<ellipse class="rotolid" cx="${f(cx)}" cy="${f(cy)}" rx="3.2" ry="1.6"/>`; };
function pelican(x, y, flip = 1) {
  const [px, py] = P(x, y, 0), k = flip;
  return `<g class="pel"><ellipse class="pb" cx="${f(px)}" cy="${f(py - 5)}" rx="5.2" ry="3.2"/><path class="pw" d="M${f(px - 4.5 * k)} ${f(py - 6)}q${f(3 * k)} -2 ${f(7 * k)} 0"/><path class="pn" d="M${f(px + 3 * k)} ${f(py - 6.5)}q${f(1.8 * k)} -3 ${f(.4 * k)} -6"/><circle class="pb" cx="${f(px + 3.4 * k)}" cy="${f(py - 12.6)}" r="1.8"/><path class="pk" d="M${f(px + 4.6 * k)} ${f(py - 12.6)}l${f(6.5 * k)} 3.2l${f(-6.2 * k)} -.8z"/><path class="pl" d="M${f(px - 1)} ${f(py - 2)}v2M${f(px + 1.4)} ${f(py - 2)}v2"/></g>`;
}
function mototaxi(x, y) {
  let s = "";
  shadow(x, y, 1.35, .6, .9);
  const wheel = (wx, wy) => { const [a, b] = P(wx, wy, .14); return `<ellipse class="tyre" cx="${f(a)}" cy="${f(b)}" rx="3.4" ry="4"/>`; };
  s += wheel(x + .15, y + .6) + wheel(x + .8, y + .6);
  s += box(x, y, .14, .95, .6, .42, "moto", { brick: false, shadow: false });
  s += ln([x + .06, y + .58, .56], [x + .06, y + .58, 1.02], "mpost") + ln([x + .86, y + .58, .56], [x + .86, y + .58, 1.02], "mpost") + ln([x + .86, y + .02, .56], [x + .86, y + .02, 1.02], "mpost");
  s += box(x - .04, y - .02, 1.02, 1.04, .66, .07, "mroof", { brick: false, shadow: false });
  s += box(x + .95, y + .2, .14, .32, .2, .5, "moto", { brick: false, shadow: false });
  s += ln([x + 1.27, y + .3, .14], [x + 1.36, y + .3, .82], "mpost") + ln([x + 1.3, y + .12, .82], [x + 1.3, y + .5, .82], "mpost");
  s += wheel(x + 1.36, y + .3) + person(x + 1.05, y + .32, .3);
  return s;
}
function cart(x, y, lbl) { // emoliente cart with parasol
  let s = box(x, y, 0, .75, .5, .55, "cart", { brick: false });
  s += onL(y + .5, x + .06, .12, `<text class="cartt" x="0" y="0" font-size="4.6" textLength="15" lengthAdjust="spacingAndGlyphs">${esc(lbl)}</text>`);
  const [ux, uy] = P(x + .38, y + .25, 1.75);
  s += ln([x + .38, y + .25, .55], [x + .38, y + .25, 1.75], "mpost");
  s += `<path class="para1" d="M${f(ux - 17)} ${f(uy + 4)}Q${f(ux)} ${f(uy - 9)} ${f(ux + 17)} ${f(uy + 4)}Z"/><path class="para2" d="M${f(ux - 6)} ${f(uy - 2)}Q${f(ux)} ${f(uy - 9)} ${f(ux + 6)} ${f(uy - 2)}L${f(ux + 6.5)} ${f(uy + 3)}Q${f(ux)} ${f(uy + 1)} ${f(ux - 6.5)} ${f(uy + 3)}Z"/>`;
  return s + person(x + .5, y + .85);
}
function flask(x, y) { // erlenmeyer water tower
  let s = "";
  const z0 = 1.1, z1 = 2.85, rb = .7, rn = .17;
  [[x - .5, y + .35], [x + .35, y - .5], [x + .5, y + .45]].forEach(([lx, ly]) => { s += ln([lx, ly, 0], [x + (lx - x) * .7, y + (ly - y) * .7, z0], "leg"); });
  s += ln([x - .5, y + .35, .55], [x + .5, y + .45, .55], "post");
  shadow(x - .6, y - .6, 1.2, 1.2, 2.8);
  const [bx, by] = P(x, y, z0), [tx, ty] = P(x, y, z1), RB = rb * U * 1.414, RN = rn * U * 1.414;
  const rxAt = z => RB + (RN - RB) * (z - z0) / (z1 - z0);
  s += `<path class="glass" d="M${f(bx - RB)} ${f(by)}A${f(RB)} ${f(RB / 2)} 0 0 0 ${f(bx + RB)} ${f(by)}L${f(tx + RN)} ${f(ty)}V${f(ty - 14)}H${f(tx - RN)}V${f(ty)}Z"/>`;
  const zl = 1.8, [lx, ly] = P(x, y, zl), RL = rxAt(zl);
  s += `<path class="liq" d="M${f(bx - RB)} ${f(by)}A${f(RB)} ${f(RB / 2)} 0 0 0 ${f(bx + RB)} ${f(by)}L${f(lx + RL)} ${f(ly)}A${f(RL)} ${f(RL / 2)} 0 0 1 ${f(lx - RL)} ${f(ly)}Z"/><ellipse class="liqt" cx="${f(lx)}" cy="${f(ly)}" rx="${f(RL)}" ry="${f(RL / 2)}"/>`;
  [.35, .7, 1.05, 1.4].forEach((d, i) => { const [gx, gy] = P(x, y, z0 + d), rr = rxAt(z0 + d); s += `<path class="grad" d="M${f(gx - rr + 2)} ${f(gy + rr * .28)}h${i % 2 ? 5 : 8}"/>`; });
  const r = rng(77); let bub = "";
  for (let i = 0; i < 6; i++) { const bxx = bx + (r() - .5) * RB * 1.1, byy = by - 3 - r() * 4; bub += `<circle class="bub" cx="${f(bxx)}" cy="${f(byy)}" r="${f(1 + r() * 1.3)}" style="animation-delay:${f(-r() * 3)}s"/>`; }
  s += bub;
  s += `<path class="glassh" d="M${f(bx - RB * .62)} ${f(by - 3)}L${f(tx - RN * .4)} ${f(ty + 6)}"/>`;
  s += `<ellipse class="lip" cx="${f(tx)}" cy="${f(ty - 14)}" rx="${f(RN + 1.2)}" ry="${f((RN + 1.2) / 2)}"/>`;
  s += `<g class="steam">${[0, -2, -4].map((d, i) => `<circle cx="${f(tx + i * 2 - 2)}" cy="${f(ty - 20)}" r="${4 + i}" style="animation-delay:${d}s"/>`).join("")}</g>`;
  return s;
}
function benzene(cx, cy, z0, R) { // standing hexagon sculpture in the plane y = cy, on a plinth at z0
  const zc = z0 + .32 + R * 1.5;
  const v = [...Array(6)].map((_, k) => { const a = Math.PI / 2 + k * Math.PI / 3; return [cx + R * Math.cos(a), cy, zc + R * Math.sin(a)]; });
  const hv = v.map(([x, y, z]) => [cx + (x - cx) * 1.45, y, zc + (z - zc) * 1.45]);
  let s = box(cx - .32, cy - .22, z0, .64, .44, .3, "adobe2", { shadow: z0 < .05 });
  s += ln([cx, cy, z0 + .3], v[3], "bond");
  hv.forEach((h, k) => { s += ln(v[k], h, "bondh"); });
  s += poly(v, "ringb");
  const inner = [...Array(24)].map((_, k) => { const a = k * Math.PI / 12; return [cx + R * .55 * Math.cos(a), cy, zc + R * .55 * Math.sin(a)]; });
  s += poly(inner, "ringa");
  hv.forEach(h => { const [a, b] = P(...h); s += `<circle class="atomh" cx="${f(a)}" cy="${f(b)}" r="2.2"/>`; });
  v.forEach(q => { const [a, b] = P(...q); s += `<circle class="atom" cx="${f(a)}" cy="${f(b)}" r="3.4"/>`; });
  return s;
}
function lights(a, b, n, sag) { // string of party bulbs between two world points
  const [ax, ay] = P(...a), [bx, by] = P(...b), mx = (ax + bx) / 2, my = (ay + by) / 2 + sag;
  let s = `<path class="wire" d="M${f(ax)} ${f(ay)}Q${f(mx)} ${f(my + sag)} ${f(bx)} ${f(by)}"/>`;
  const cols = ["sp3", "sp1", "sp2", "ch3", "sp4"];
  for (let i = 1; i < n; i++) { const t = i / n, x = (1 - t) * (1 - t) * ax + 2 * t * (1 - t) * mx + t * t * bx, y = (1 - t) * (1 - t) * ay + 2 * t * (1 - t) * (my + sag) + t * t * by; s += `<circle class="bulbh" cx="${f(x)}" cy="${f(y + 2)}" r="6" fill="url(#gGlow)"/><circle class="bulb ${cols[i % 5]}" cx="${f(x)}" cy="${f(y + 2)}" r="1.7" style="animation-delay:${f(-i * .37)}s"/>`; }
  return s;
}

/* ---------- compounds ---------- */
const C = {};

C.depositos = () => {
  let s = ""; const all = STACK.flatMap((g, gi) => g.items.map(n => gi));
  const NC = 17 + Math.round(EX / .845);
  for (let r = 0; r < 2; r++) for (let c = 0; c < NC; c++) {
    const i = r * NC + c, x = 7.0 + c * .845, y = 3.85 + r * 1.08, w = .72, d = .9, h = .55;
    let ex = topQ(x + .1, y + .1, h, w - .2, d - .2, "room");
    if (i < all.length) { const [jx, jy] = P(x + w / 2, y + d / 2, h - .25); ex += `<ellipse class="jar g${all[i]}" cx="${f(jx)}" cy="${f(jy)}" rx="5.4" ry="3.6"/><ellipse class="jarm" cx="${f(jx)}" cy="${f(jy - .8)}" rx="2" ry="1.2"/>`; }
    s += box(x, y, 0, w, d, h, "adobe", { extra: ex, shadow: false });
  }
  shadow(7, 3.85, 14.3 + EX, 2, .55);
  return s;
};
function audi(id, x0, y0, x1, y1) {
  const k = AUD.findIndex(p => p.id === id), kind = AUD[k] ? AUD[k].kind : "stele";
  const w = walls2(x0, y0, x1, y1, k % 2 ? "bd" : "fw"), cx = (x0 + x1) / 2 + .1, cy = (y0 + y1) / 2 + .25;
  let s = w.back + box(x0 + .32, y0 + .32, 0, x1 - x0 - .64, .55, .22, "adobe2", { shadow: false }); // bench
  const n = tiers(AUD[k] && AUD[k].loc), r0 = 1.05, st = .11, th = .3;
  let z = 0;
  for (let i = 0; i < n; i++) { const r = r0 - i * st; s += box(cx - r, cy - r, z, 2 * r, 2 * r, th, i === n - 1 ? "adobe2" : "adobe", { fz: i % 2 ? "bd" : "fw", shadow: i === 0, ao: i === 0 }); z += th; }
  // stair up the front face
  const rt = r0 - (n - 1) * st;
  s += poly([[cx - .18, cy + rt, z], [cx + .18, cy + rt, z], [cx + .18, cy + r0 + .45, 0], [cx - .18, cy + r0 + .45, 0]], "ramp");
  const [ax, ay] = P(cx, cy, 0), sc = Math.min(1, (rt * 2 + .3) / 2.3);
  NOSH = true;
  s += `<g transform="translate(${f(ax)},${f(ay - z * ZH)}) scale(${f3(sc)}) translate(${f(-ax)},${f(-ay)})">${(CENTER[kind] || CENTER.stele)(cx, cy)}</g>`;
  NOSH = false;
  s += person(cx + .55, cy + r0 + .55) + person(cx - .6, cy + r0 + .4);
  return s + w.front;
}
const CENTER = {
  stele: (cx, cy) => {
    let s = box(cx - .3, cy - .2, 0, .6, .3, 1.5, "adobe2", { brick: false });
    const [gx, gy] = P(cx, cy + .1, 1.15);
    s += `<path class="relief" d="M${f(gx - 10)} ${f(gy)}l5 -4l5 4l5 -4l4 3" fill="none"/>`;
    return s + person(cx + .8, cy + 1.0);
  },
  antenna: (cx, cy) => {
    let s = "";
    [[cx - .9, cy + .8], [cx + .9, cy + .6], [cx - .5, cy - .9]].forEach(([gx, gy]) => { s += ln([gx, gy, 0], [cx, cy, 2.4], "guy"); });
    s += box(cx - .07, cy - .07, 0, .14, .14, 2.9, "steel", { brick: false });
    const [dx, dy] = P(cx, cy, 2.55);
    s += `<path class="dish" d="M${f(dx + 1)} ${f(dy - 6)}a7 4.5 -20 0 1 9 7z"/><circle class="lamp" cx="${f(dx)}" cy="${f(dy - 6.5)}" r="1.7"/><circle class="halo" cx="${f(dx)}" cy="${f(dy - 6.5)}" r="14" fill="url(#gGlow)"/>`;
    s += person(cx + .9, cy + 1.1);
    return s;
  },
  tiles: (cx, cy) => {
    let s = ""; const on = { "0,1": 0, "1,3": 1, "2,0": 2, "3,2": 3, "4,1": 1, "2,2": 0, "1,0": 3, "4,3": 2 };
    for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) { const k = on[i + "," + j]; s += topQ(cx - 1.2 + i * .48, cy - .95 + j * .48, .006, .42, .42, k === undefined ? "tile" : "tile g" + k); }
    s += person(cx - .3, cy + 1.25) + person(cx + .35, cy + 1.3);
    return s;
  },
  model: (cx, cy) => {
    let s = box(cx - 1.05, cy - .85, 0, 2.1, 1.7, .5, "wood", { brick: false });
    const r = rng(83), cells = [];
    for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) cells.push([cx - .95 + i * .33, cy - .75 + j * .31, .05 + r() * .42, Math.floor(r() * 4)]);
    cells.forEach(([x, y, h, g]) => { s += box(x, y, .5, .25, .23, h, "blk g" + g, { brick: false, shadow: false }); });
    return s + person(cx + 1.25, cy + .9);
  },
  quipu: (cx, cy) => {
    let s = box(cx - 1.1, cy - .2, 0, .12, .12, 1.6, "wood", { brick: false }) + box(cx + .95, cy - .2, 0, .12, .12, 1.6, "wood", { brick: false });
    s += box(cx - 1.1, cy - .2, 1.6, 2.17, .12, .1, "wood", { brick: false, shadow: false });
    const r = rng(4), cols = ["g0", "g1", "g2", "g3", "gold"];
    for (let k = 0; k < 12; k++) {
      const u = cx - .95 + k * .17, len = .55 + r() * .75, [ax, ay] = P(u, cy - .14, 1.6), [bx, by] = P(u, cy - .14, 1.6 - len), cl = cols[Math.floor(r() * 5)];
      s += `<line class="cord ${cl}" x1="${f(ax)}" y1="${f(ay)}" x2="${f(bx)}" y2="${f(by)}"/>`;
      for (let n = 0; n < 1 + Math.floor(r() * 3); n++) { const tt = .25 + r() * .7; s += `<circle class="knot ${cl}" cx="${f(ax + (bx - ax) * tt)}" cy="${f(ay + (by - ay) * tt)}" r="1.3"/>`; }
    }
    s += person(cx + .2, cy + 1.1);
    return s;
  },
};
/* ---------- the ciudadelas ---------- */
function pit(x0, y0, x1, y1, N, reeds) { // sunken garden / walk-in well, terraced
  const ins = k => k * .3, zz = k => -k * .28;
  const rect = (k, z) => { const i = ins(k); return [[x0 + i, y0 + i, z], [x1 - i, y0 + i, z], [x1 - i, y1 - i, z], [x0 + i, y1 - i, z]]; };
  const path = a => "M" + a.map(p => pt(...p)).join("L") + "Z";
  let s = poly(rect(N, zz(N)), "water");
  const [wx, wy] = P((x0 + x1) / 2, (y0 + y1) / 2, zz(N));
  s += `<path class="ripple" d="M${f(wx - 14)} ${f(wy + 2)}q7 -3 14 0t14 0"/>`;
  for (let k = N - 1; k >= 0; k--) { const i1 = ins(k + 1); s += faceR(x0 + i1, y0 + i1, zz(k + 1), y1 - i1, zz(k), "pitR") + faceL(y0 + i1, x0 + i1, zz(k + 1), x1 - i1, zz(k), "pitL") + `<path class="rim" d="${path(rect(k, zz(k)))}${path(rect(k + 1, zz(k)))}"/>`; }
  if (reeds) { const r = rng(Math.round(x0 * 7 + y0)); [[x0 + .25, y0 + .3], [x1 - .4, y0 + .25], [x0 + .3, y1 - .4]].forEach(([x, y]) => { const [bx, by] = P(x, y, 0); for (let i = 0; i < 5; i++) { const dx = (r() - .5) * 6, hh = 8 + r() * 7; s += `<path class="reed" d="M${f(bx)} ${f(by)}Q${f(bx + dx)} ${f(by - hh * .6)} ${f(bx + dx * 1.2)} ${f(by - hh)}"/>`; } }); }
  return s;
}
function stairPlatform(x0, y0, w, d, n, cls = "adobe") { // stepped burial platform with a ramp on the visible side
  let s = "", z = 0; const th = .32, st = Math.min(.16, Math.min(w, d) / (2 * n + 2));
  for (let i = 0; i < n; i++) { const k = i * st; s += box(x0 + k, y0 + k, z, w - 2 * k, d - 2 * k, th, i === n - 1 ? "adobe2" : cls, { fz: i % 2 ? "bd" : "fw", shadow: i === 0, ao: i === 0 }); z += th; }
  const k = (n - 1) * st, ym = y0 + d - k;
  s += poly([[x0 + k + .15, ym, z], [x0 + k + .55, ym, z], [x0 + w + .1, y0 + d + .45, 0], [x0 + w - .3, y0 + d + .45, 0]], "ramp");
  return [s, z, [x0 + w / 2, y0 + d / 2]];
}
CENTER.net = (cx, cy) => { // scraping = a Chimú fishing net, drying between two posts, over a schedule of tiles
  let s = CENTER.tiles(cx + .2, cy + .55);
  const y = cy - .55;
  s += ln([cx - 1, y, 0], [cx - 1, y, 1.45], "pole") + ln([cx + 1, y, 0], [cx + 1, y, 1.45], "pole") + pl([[cx - 1, y, 1.42], [cx + 1, y, 1.42]], "pole");
  s += poly([[cx - .95, y, 1.4], [cx + .95, y, 1.4], [cx + .8, y, .35], [cx - .8, y, .35]], "mesh", ' fill="url(#meshL)"');
  return s;
};
CENTER.graph = (cx, cy) => { // a graph network raised on poles: nodes = districts
  const r = rng(83), N = [];
  for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + r() * .4; N.push([cx + Math.cos(a) * (.55 + r() * .45), cy + Math.sin(a) * (.55 + r() * .45), .6 + r() * 1.1, i % 4]); }
  N.push([cx, cy, 1.5, 0]);
  let s = "";
  N.forEach(([x, y, z]) => { s += ln([x, y, 0], [x, y, z], "gpole"); });
  N.forEach((a, i) => N.forEach((b, j) => { if (j > i && (j === 8 || (j - i) % 8 === 1 || (j - i) % 8 === 3)) s += ln(a, b, "gedge"); }));
  N.forEach(([x, y, z, g]) => { const [a, b] = P(x, y, z); s += `<circle class="gnode g${g}" cx="${f(a)}" cy="${f(b)}" r="3.2"/>`; });
  return s + person(cx + 1.0, cy + .9);
};
let CLIPN = 0;
function fitTags(Y, u0, len, hgt, rows, seed, o = {}) { // rows: [[text, style, colour, weight]...] per row; scaled to fit and clipped to the wall face
  const L = len * U, Hh = hgt * U, id = "wc" + (CLIPN++), r = rng(seed);
  const est = (t, st, sz) => t.length * sz * (st === "script" ? .46 : st === "stencil" ? .62 : .74);
  let s = `<clipPath id="${id}"><rect x="0" y="${f(-Hh)}" width="${f(L)}" height="${f(Hh)}"/></clipPath><g clip-path="url(#${id})">`;
  rows.forEach((row, ri) => {
    const base = o.size ? o.size[ri] : ri === 0 ? Math.min(30, Hh * .5) : Math.min(16, Hh * .28);
    const sizes = row.map(([t, st, c, wgt]) => base * (wgt || 1));
    const need = row.reduce((a, [t, st], k) => a + est(t, st, sizes[k]), 0), k = Math.min(1, (L - 16) / (need + 14 * row.length));
    const gap = Math.max(8, (L - 16 - need * k) / Math.max(1, row.length));
    let x = 8 + gap * .3 * r();
    const y = o.y ? o.y[ri] : ri === 0 ? -6 : -(Hh * .58);
    row.forEach(([t, st, c], j) => { const sz = sizes[j] * k; s += tag(t, f(x), f(y + (r() - .5) * 4), f(sz), st, c, { rot: f((r() - .5) * 7), drip: st === "piece" || st === "fill" ? seed + j : 0 }); x += est(t, st, sz) + gap; });
  });
  return onL(Y, u0, 0, s + "</g>");
}
function wallTags(Y, u0, len, items, seed) { // graffiti of a project's stack on a long wall, laid out to fit its length
  const r = rng(seed), styles = ["piece", "fill", "script", "stencil", "fill"], cols = ["sp3", "sp2", "sp1", "sp4", "spk", "ch3"];
  let s = "", x = 4, row = 0; const L = len * U - 6;
  items.forEach((t, i) => {
    const st = styles[i % 5], size = i === 0 ? 22 : st === "script" ? 19 : 13 + Math.round(r() * 3), w = t.length * size * (st === "script" ? .45 : .7);
    if (x + w > L) { if (row) return; row = 1; x = 10 + r() * 20; }
    s += tag(t, f(x), row ? -30 : -8, size, st, cols[(i + seed) % 6], { rot: f((r() - .5) * 8), drip: st === "piece" || st === "fill" ? seed + i : 0 });
    x += w + 10 + r() * 14;
  });
  return onL(Y, u0, 0, s);
}
function ciudadela(c, lang) {
  const { x0, y0, w, d } = c, x1 = x0 + w, y1 = y0 + d, T = .3, H = 1.75, HI = 1.25, IN = .55;
  const ix0 = x0 + IN + T + .1, iy0 = y0 + IN + T + .1, ix1 = x1 - IN - T - .1, iy1 = y1 - IN - T - .1, L = ix1 - ix0, D = iy1 - iy0;
  const pr = c.pr, founder = c.kind === "founder";
  let s = topQ(x0, y0, .004, w, d, "cfloor") + topQ(x0 + IN, y0 + IN, .005, w - 2 * IN, d - 2 * IN, "floor");
  const sx1 = ix0 + L * .34, sx2 = ix0 + L * .66; // sector boundaries: south | middle | north
  s += topQ(sx2 + .2, iy0, .006, ix1 - sx2 - .2, D, "plazaf");
  // back walls: double, tall, with friezes; the inner one carries the graffiti / mural
  s += box(x0, y0, 0, w, T, H, "adobe", { fz: "bd" }) + box(x0, y0 + T, 0, T, d - T, H, "adobe", { fz: "fw" });
  s += box(x0 + IN, y0 + IN, 0, w - 2 * IN, T, HI, "adobe", { fz: founder ? "hx" : "fw", ao: true }) + box(x0 + IN, y0 + IN + T, 0, T, d - 2 * IN - T, HI, "adobe", { fz: "bd" });
  // south sector
  if (founder) s += pit(ix0 + .1, iy0 + .2, sx1 - .2, iy1 - .1, 3, true);
  else { const [ps] = stairPlatform(ix0 + .1, iy0 + .15, sx1 - ix0 - .35, D - .75, c.t); s += ps; }
  // dividing wall south|middle with a doorway
  const door = (X, h) => box(X, iy0, 0, .22, D * .42, h, "adobe", { fz: "fw" }) + box(X, iy0 + D * .62, 0, .22, D * .38, h, "adobe", { fz: "fw" });
  s += door(sx1, .9);
  // middle sector: storerooms (with the stack's jars in the founder's palace), an audiencia, a walk-in well
  { const cols = Math.max(2, Math.floor((sx2 - sx1 - .4) / .55)), rows = 2, all = founder ? STACK.flatMap((g, gi) => g.items.map(() => gi)) : [];
    let k = 0;
    for (let r = 0; r < rows; r++) for (let q = 0; q < cols; q++) {
      const x = sx1 + .35 + q * .55, y = iy0 + .1 + r * .62;
      let ex = topQ(x + .07, y + .07, .42, .34, .4, "room");
      if (founder && k < all.length) { const [jx, jy] = P(x + .24, y + .27, .2); ex += `<ellipse class="jar g${all[k]}" cx="${f(jx)}" cy="${f(jy)}" rx="3.6" ry="2.4"/>`; }
      k++;
      s += box(x, y, 0, .48, .54, .42, "adobe", { extra: ex, shadow: false });
    }
    const ay = iy0 + 1.45, ax0 = sx1 + .35, ax1 = Math.min(sx2 - .25, ax0 + 2.2);
    if (iy1 - ay > 1.2) { const wa = walls2(ax0, ay, ax1, Math.min(iy1 - .1, ay + 1.8), founder ? "hx" : "bd"); s += wa.back + (founder ? benzene(ax0 + (ax1 - ax0) / 2 + .1, ay + 1.0, 0, .38) : person(ax0 + .7, ay + 1.1)) + wa.front; }
  }
  s += door(sx2, .9);
  // north sector: the plaza, with the project's emblem (or the founder's lights)
  const pcx = sx2 + (ix1 - sx2) / 2 + .15, pcy = iy0 + D / 2 + .1;
  if (founder) {
    s += box(sx2 + .45, iy0 + .25, 0, ix1 - sx2 - .7, .55, .35, "adobe2", { fz: "hx" });
    s += ln([sx2 + .5, iy0 + .9, 0], [sx2 + .5, iy0 + .9, 1.8], "pole") + ln([ix1 - .25, iy0 + .9, 0], [ix1 - .25, iy0 + .9, 1.8], "pole") + lights([sx2 + .5, iy0 + .9, 1.8], [ix1 - .25, iy0 + .9, 1.8], 10, 6);
    s += person(pcx - .4, pcy + .3) + person(pcx + .3, pcy + .8) + person(pcx + .7, pcy - .1) + torch(pcx - 1, iy1 - .3, 0) + torch(ix1 - .2, iy1 - .3, 0);
  } else {
    NOSH = false;
    s += (CENTER[c.kind] || CENTER.stele)(pcx, pcy);
  }
  // front walls: low (cut away) so the inside reads; the north wall keeps the single entrance with its two wooden guardians
  s += box(x0 + IN + T, y1 - IN - T, 0, w - 2 * IN - T, T, .45, "adobe") + box(x1 - IN - T, y0 + IN + T, 0, T, (d - 2 * IN) / 2 - .5 - T, .45, "adobe") + box(x1 - IN - T, y0 + d / 2 + .5, 0, T, (d - 2 * IN) / 2 - .5 - T, .45, "adobe");
  s += box(x0 + T, y1 - T, 0, w - T, T, .6, "adobe", { fz: "fw" }) + box(x1 - T, y0 + T, 0, T, d / 2 - .45 - T, .6, "adobe", { fz: "bd" }) + box(x1 - T, y0 + d / 2 + .45, 0, T, d / 2 - .45 - T, .6, "adobe", { fz: "bd" });
  [-.32, .32].forEach(o => { const [gx, gy] = P(x1 + .05, y0 + d / 2 + o, 0); s += `<g class="idol"><rect x="${f(gx - 1.6)}" y="${f(gy - 11)}" width="3.2" height="11" rx="1"/><circle cx="${f(gx)}" cy="${f(gy - 12.5)}" r="2.1"/><path d="M${f(gx - 2.6)} ${f(gy - 14)}h5.2" stroke-width="1"/></g>`; });
  s += torch(x1 + .25, y0 + d / 2 - .6, 0) + torch(x1 + .25, y0 + d / 2 + .6, 0);
  return s;
}
function siar(x0, y0, x1, y1, seed) { // small irregular agglutinated rooms: the commoners' barrio
  const r = rng(seed); let s = "";
  for (let y = y0 + .1; y < y1 - .45; y += .62) for (let x = x0 + .1; x < x1 - .45; x += .5 + r() * .25) {
    const w = .42 + r() * .2, d = .48 + r() * .1, h = .28 + r() * .12;
    if (r() < .12) { s += person(x + .2, y + .3); continue; }
    s += box(x, y, 0, w, .07, h, "adobe2", { brick: false, shadow: false, ao: false }) + box(x, y + .07, 0, .07, d - .07, h, "adobe2", { brick: false, shadow: false, ao: false });
    if (r() < .3) s += box(x + .07, y + .07, h - .02, w - .07, d - .07, .05, "thatch", { brick: false, shadow: false, ao: false });
  }
  return s;
}
C.plaza = () => {
  let s = box(11.2, 10.75, 0, 5.9, 1.1, .7, "adobe2", { fz: "hx" });
  // ramp up the middle
  s += poly([[13.62, 11.85, .7], [14.38, 11.85, .7], [14.38, 13.2, 0], [13.62, 13.2, 0]], "ramp");
  s += poly([[14.38, 11.85, 0], [14.38, 13.2, 0], [14.38, 11.85, .7]], "rampside");
  s += torch(11.5, 11.85, .7) + torch(16.8, 11.85, .7);
  s += ln([11.35, 11.0, .7], [11.35, 11.0, 2.5], "pole") + ln([16.95, 11.0, .7], [16.95, 11.0, 2.5], "pole");
  s += lights([11.35, 11.0, 2.5], [16.95, 11.0, 2.5], 14, 7);
  s += person(12.4, 12.9) + person(12.75, 13.1) + person(15.6, 12.8) + person(12.5, 11.3, .7) + person(15.4, 11.4, .7);
  return s;
};
C.garden = () => {
  let s = cyl(9.9, 11.4, 0, .4, .32, "well", "url(#gStone)");
  const [wx, wy] = P(9.9, 11.4, .32);
  s += `<ellipse class="wellw" cx="${f(wx)}" cy="${f(wy)}" rx="9" ry="4.5"/>`;
  s += benzene(8.45, 12.55, 0, .55);
  return s + tree(7.3, 11.1, .95) + tree(9.6, 13.7, 1) + tree(7.3, 13.9, .8) + person(9.1, 12.2);
};
C.barrio = () => {
  if (!EX) return "";
  let s = ""; const r = rng(7), cols = ["sp1", "sp2", "sp3", "sp4"];
  for (let x = 22.6; x < 21.5 + EX; x += 1.6) {
    const k = Math.floor(r() * 3);
    if (k === 0) { s += box(x, 11.0, 0, .9, .7, .5, "adobe2", { brick: false }) + `<g class="awn ${cols[Math.floor(r() * 4)]}">${poly([[x - .05, 11.7, .85], [x + .95, 11.7, .85], [x + .95, 12.1, .55], [x - .05, 12.1, .55]], "awnp")}</g>` + person(x + .4, 12.4); }
    else if (k === 1) s += tree(x + .4, 11.6, .9) + person(x + .9, 12.6);
    else s += box(x, 11.1, 0, .6, .6, .35, "wood", { brick: false }) + box(x + .7, 11.2, 0, .5, .5, .25, "adobe") + person(x + .3, 12.2) + person(x + .55, 12.5);
    if (r() > .5) s += tree(x + .7, 13.6, .8);
  }
  return s;
};
C.huachaque = () => {
  const x0 = 18.1, y0 = 10.9, x1 = 21.15, y1 = 14.15, N = 3, ins = k => k * .32, zz = k => -k * .3;
  const rect = (k, z) => { const i = ins(k); return [[x0 + i, y0 + i, z], [x1 - i, y0 + i, z], [x1 - i, y1 - i, z], [x0 + i, y1 - i, z]]; };
  const path = a => "M" + a.map(p => pt(...p)).join("L") + "Z";
  let s = poly(rect(N, zz(N)), "water");
  const [wx, wy] = P((x0 + x1) / 2, (y0 + y1) / 2, zz(N));
  s += `<path class="ripple" d="M${f(wx - 22)} ${f(wy + 2)}q11 -4 22 0t22 0"/><path class="ripple r2" d="M${f(wx - 14)} ${f(wy + 9)}q7 -3 14 0t14 0"/>`;
  for (let k = N - 1; k >= 0; k--) {
    const i1 = ins(k + 1);
    s += faceR(x0 + i1, y0 + i1, zz(k + 1), y1 - i1, zz(k), "pitR") + faceL(y0 + i1, x0 + i1, zz(k + 1), x1 - i1, zz(k), "pitL");
    s += `<path class="rim" d="${path(rect(k, zz(k)))}${path(rect(k + 1, zz(k)))}"/>`;
  }
  const r = rng(5);
  const tuft = (x, y, z) => { let g = ""; const [bx, by] = P(x, y, z); for (let i = 0; i < 6; i++) { const dx = (r() - .5) * 7, hh = 9 + r() * 8; g += `<path class="reed" d="M${f(bx + dx * .3)} ${f(by)}Q${f(bx + dx)} ${f(by - hh * .6)} ${f(bx + dx * 1.2)} ${f(by - hh)}"/>`; } return g; };
  [[18.5, 11.3, 0], [19.6, 11.15, 0], [20.8, 11.3, 0], [18.4, 12.6, 0], [18.5, 13.7, 0]].forEach(p => { s += tuft(...p); });
  return s;
};
C.reactores = () => {
  let s = "";
  // pipe rack
  const rackY = 9.0;
  [1.2, 2.4, 3.6].forEach(x => { s += ln([x, rackY, 0], [x, rackY, 1.2], "post"); });
  [[[1.9, 6.4, 1.15], [1.9, rackY, 1.15], [4.1, rackY, 1.15]], [[3.7, 7.6, .9], [3.7, rackY - .05, .9], [3.7, rackY - .05, 1.05]], [[1.6, 10, 1.0], [1.6, rackY, 1.0]], [[3.2, 10.6, .8], [3.2, rackY + .1, .8], [3.2, rackY + .1, 1.05]], [[4.2, 12.2, .5], [4.2, rackY, .5], [4.2, rackY, 1.1]]]
    .forEach((p, i) => { s += pl(p, "pipe pc" + (i % 3)); });
  s += pl([[1.5, 13.0, .25], [1.5, 15.62, .25], [1.5, 15.62, .02]], "pipe pc1");
  // control hut
  s += box(2.55, 4.5, 0, 1.4, 1.0, .8, "conc", { extra: faceL(5.5, 2.75, .42, 3.1, .66, "win") + faceL(5.5, 3.3, .42, 3.65, .66, "win") + faceR(3.95, 4.7, .3, 5.05, .58, "win")
    + onL(5.5, 2.66, .1, tag("PV=nRT", 0, 0, 8.5, "stencil", "spk")) + onR(3.95, 5.45, .68, tag("ΔG<0", 0, 0, 7, "fill", "sp1", { rot: -4 })) });
  s += rotoplas(2.9, 4.75, .8) + rotoplas(3.5, 4.8, .8);
  // column
  const [cx, yb] = P(1.9, 6.4, 0), rx = .55 * U * 1.414, ry = rx / 2;
  s += cyl(1.9, 6.4, 0, .55, 4.5, "steel", "url(#gMetal)");
  for (let z = .9; z < 4.4; z += .7) { const y = yb - z * ZH; s += `<path class="ring" d="M${f(cx - rx)} ${f(y)}A${f(rx)} ${f(ry)} 0 0 0 ${f(cx + rx)} ${f(y)}"/>`; }
  s += `<path class="ladder" d="M${f(cx + rx - 3)} ${f(yb - 2)}V${f(yb - 4.3 * ZH)}"/>`;
  [1.75, 3.25].forEach(z => { const y = yb - z * ZH, R = rx + 7; s += `<path class="plat" d="M${f(cx - R)} ${f(y)}A${f(R)} ${f(R / 2)} 0 0 0 ${f(cx + R)} ${f(y)}"/><path class="rail" d="M${f(cx - R)} ${f(y - 6)}A${f(R)} ${f(R / 2)} 0 0 0 ${f(cx + R)} ${f(y - 6)}"/>`; for (let i = 1; i < 6; i++) { const a = Math.PI * i / 6, px = cx - R * Math.cos(a), py = y + R / 2 * Math.sin(a); s += `<path class="rail" d="M${f(px)} ${f(py)}v-6"/>`; } });
  s += nfpa(cx - 4, yb - 1.05 * ZH);
  s += cyl(1.9, 6.4, 4.5, .28, .45, "steel", "url(#gMetal)", false);
  const [sx, sy] = P(1.9, 6.4, 4.95);
  s += `<g class="steam"><circle cx="${f(sx)}" cy="${f(sy - 6)}" r="5"/><circle cx="${f(sx + 3)}" cy="${f(sy - 6)}" r="6" style="animation-delay:-2s"/><circle cx="${f(sx - 2)}" cy="${f(sy - 6)}" r="4.5" style="animation-delay:-4s"/></g>`;
  // sphere
  [[3.15, 7.05], [4.25, 7.05], [3.15, 8.15], [4.25, 8.15]].forEach(([x, y]) => { s += ln([x, y, 0], [(x + 3.7) / 2, (y + 7.6) / 2, 1.0], "leg"); });
  shadow(3, 6.9, 1.4, 1.4, 2.2);
  { const [x, y] = P(3.7, 7.6, 1.35), rr = 22; s += `<circle cx="${f(x)}" cy="${f(y)}" r="${rr}" fill="url(#gSphere)" class="sphere"/><path class="ring" d="M${f(x - rr)} ${f(y)}A${rr} ${f(rr * .32)} 0 0 0 ${f(x + rr)} ${f(y)}"/>`; }
  // tanks
  s += cyl(1.6, 10, 0, .7, 1.3, "steel", "url(#gMetal)") + cyl(3.2, 10.6, 0, .58, 1.05, "steel", "url(#gMetal)");
  [[1.6, 10, .7, "H₂O", .75, -9], [3.2, 10.6, .58, "NaOH", .45, 0]].forEach(([x, y, r, l, z, dx]) => { const [a, b] = P(x, y, z); s += `<text class="tanklbl" x="${f(a + dx)}" y="${f(b + r * U * .7)}" text-anchor="middle">${l}</text>`; });
  s += flask(1.35, 12.35);
  { const [a, b] = P(3.2, 10.6, .5); s += nfpa(a + 12, b + 2, .85); }
  s += box(1.05, 8.05, 0, .14, .3, .32, "steel", { brick: false }) + box(2.35, 8.05, 0, .14, .3, .32, "steel", { brick: false }) + hcyl(.85, 2.75, 8.2, .18, .34, "hx");
  s += valve(1.9, rackY, 1.15) + valve(3.7, 8.4, .9) + valve(3.2, 9.9, .8);
  // flare
  s += cyl(4.2, 12.2, 0, .1, 3.0, "steel", "url(#gMetal)");
  { const [x, y] = P(4.2, 12.2, 3.05); s += `<circle class="halo" cx="${f(x)}" cy="${f(y - 5)}" r="22" fill="url(#gGlow)"/><path class="flame" d="M${f(x)} ${f(y)}c-3.4 -4 -1.8 -8.6 0 -11.5c1.8 2.9 3.4 7.5 0 11.5z"/>`; }
  s += person(2.9, 11.9) + person(4.6, 6.2);
  return s;
};
C.servidores = () => {
  const x0 = 23.6, y0 = 1.6, x1 = 28.6, y1 = 6.6, t = .3, h = 1.75;
  let s = topQ(x0, y0, .006, x1 - x0, y1 - y0, "inner");
  s += box(x0, y0, 0, x1 - x0, t, h, "conc") + box(x0, y0 + t, 0, t, y1 - y0 - t, h, "conc");
  s += box(x0 + t, y0 + t, h - .12, x1 - x0 - t, 2.1, .12, "conc", { shadow: false });
  s += rotoplas(27.95, 3.55, h);
  { const bx = 24.0, by = 2.0, bz = h + .85, bw = 2.9, bh = .78;
    s += ln([bx + .2, by + .1, h], [bx + .2, by + .1, bz], "post") + ln([bx + bw - .2, by + .1, h], [bx + bw - .2, by + .1, bz], "post");
    const code = ["$ git push origin main", "✓ build ✓ tests ✓ deploy", "uptime 99.9% · p95 42ms"];
    s += box(bx, by, bz, bw, .12, bh, "board", { brick: false, shadow: false, extra: onL(by + .12, bx + .1, bz + bh - .12, code.map((l, i) => `<text class="led${i ? "2" : "1"}" x="2.5" y="${4.6 + i * 5.2}" font-size="4.2" textLength="${[46, 58, 58][i]}" lengthAdjust="spacingAndGlyphs">${esc(l)}</text>`).join("") + `<rect class="cursor" x="50" y="1" width="2.2" height="3.8"/>`) }); }
  { const mx = 28.95, my = 7.35; for (const [a, b] of [[[mx - .2, my - .2, 0], [mx, my, 4.4]], [[mx + .2, my + .2, 0], [mx, my, 4.4]], [[mx + .2, my - .2, 0], [mx, my, 4.4]]]) s += ln(a, b, "mast");
    for (let z = .6; z < 4.2; z += .55) { const k = 1 - z / 4.4; s += ln([mx - .2 * k, my - .2 * k, z], [mx + .2 * k, my + .2 * k, z + .45], "mast2"); }
    const [tx, ty] = P(mx, my, 4.45); s += `<circle class="beaconh" cx="${f(tx)}" cy="${f(ty)}" r="10" fill="url(#gRed)"/><circle class="beacon" cx="${f(tx)}" cy="${f(ty)}" r="1.9"/>`; shadow(mx - .2, my - .2, .4, .4, 2); }
  { const [cx, cy] = P(25.35, 3.6, h); s += `<g class="cat"><ellipse cx="${f(cx)}" cy="${f(cy - 2.4)}" rx="4" ry="2.3"/><circle cx="${f(cx + 3.6)}" cy="${f(cy - 4.4)}" r="1.9"/><path d="M${f(cx + 2.4)} ${f(cy - 5.6)}l.5 -2l1 1.4zM${f(cx + 4)} ${f(cy - 5.9)}l1 -1.9l.6 1.8z"/><path class="ctail" d="M${f(cx - 3.8)} ${f(cy - 2)}q-3.5 .6 -2.6 -3.4"/></g>`; }
  [[24.4, 2.3], [25.9, 2.3], [27.3, 2.4]].forEach(([x, y]) => { const [fx, fy] = P(x + .45, y + .4, h + .55); s += box(x, y, h, .9, .8, .55, "steel", { brick: false, shadow: false, extra: `<ellipse class="fan" cx="${f(fx)}" cy="${f(fy)}" rx="7" ry="3.5"/>` }); });
  const r = rng(12);
  for (let row = 0; row < 2; row++) for (let i = 0; i < 4; i++) {
    const x = 24.2 + i * 1.02, y = 4.15 + row * 1.15; let ex = "";
    for (let j = 0; j < 4; j++) { const [lx, ly] = P(x + .62, y + .2 + (j % 2) * .4, .35 + Math.floor(j / 2) * .45); ex += `<circle class="led" cx="${f(lx)}" cy="${f(ly)}" r="1.1" style="animation-delay:${f(r() * 3)}s"/>`; }
    s += box(x, y, 0, .62, .8, 1.25, "rack", { brick: false, extra: ex });
  }
  // neural relief carved on the outer wall
  const X = x1, layers = [[2.1, 3], [3.2, 4], [4.4, 4], [5.6, 2]], nodes = layers.map(([u, n]) => [...Array(n)].map((_, i) => [u, .3 + i * (1.15 / (n - 1))]));
  let net = "";
  for (let l = 0; l < 3; l++) nodes[l].forEach(a => nodes[l + 1].forEach(b => { net += ln([X, a[0], a[1]], [X, b[0], b[1]], "relief"); }));
  nodes.flat().forEach(([u, v]) => { const [nx, ny] = P(X, u, v); net += `<circle class="reliefn" cx="${f(nx)}" cy="${f(ny)}" r="2.4"/>`; });
  net += faceR(X, y0 + t, 0, y1, .14, "hazard");
  net += onR(X, y1 - .1, 1.6, tag("200 OK", 0, 0, 7.5, "stencil", "spk")) + onR(X, 4.75, 1.6, tag(LANG === "es" ? "NO TOCAR · PROD" : "DO NOT TOUCH · PROD", 0, 0, 6, "stencil", "sp1"));
  s += box(x1 - t, y0 + t, 0, t, y1 - y0 - t, h, "conc", { extra: net });
  s += box(x0 + t, y1 - t, 0, x1 - x0 - 2 * t, t, .45, "conc");
  s += person(24.2, 7.3) + person(28.9, 5.0);
  return s;
};
C.obra = () => {
  let s = "";
  s += pl([[26.2, 9.8, .01], [29, 9.8, .01], [29, 15.2, .01], [23.4, 15.2, .01], [23.4, 13.6, .01]], "string");
  // crane (behind the new wall)
  s += box(28.25, 10.25, 0, .3, .3, 6.2, "crane", { brick: false });
  s += pl([[28.4, 10.4, 6.2], [23.2, 10.4, 6.2]], "jib") + pl([[28.4, 10.4, 6.2], [29.7, 10.4, 6.2]], "jib");
  s += pl([[23.9, 10.4, 6.2], [28.4, 10.4, 7.1], [29.6, 10.4, 6.2]], "tie");
  s += box(29.2, 10.2, 5.7, .5, .4, .5, "conc", { shadow: false });
  s += ln([24.4, 10.4, 6.2], [24.4, 10.4, 3.4], "cable");
  s += `<g class="hoist">${box(24.15, 10.15, 2.95, .5, .5, .3, "adobe", { shadow: false })}</g>`;
  // the wall going up: stepped courses
  [[23.4, 1.3], [24.2, 1.3], [25.0, 1.0], [25.8, .7], [26.6, .35]].forEach(([x, h]) => { s += box(x, 9.8, 0, .8, .45, h, "adobe", { shadow: true }); });
  [[10.25, 1.3], [11.05, 1.1], [11.85, .8], [12.65, .5], [13.45, .25]].forEach(([y, h]) => { s += box(23.4, y, 0, .45, .8, h, "adobe"); });
  // scaffolding
  [[24.0, 10.55], [25.3, 10.55], [26.6, 10.55]].forEach(([x, y]) => { s += ln([x, y, 0], [x, y, 2.1], "pole"); });
  [.95, 1.9].forEach(z => { s += pl([[23.75, 10.55, z], [26.85, 10.55, z]], "pole"); });
  s += box(23.9, 10.35, 1.9, 2.8, .35, .05, "wood", { brick: false, shadow: false });
  s += person(24.6, 10.5, 1.95);
  [[26.95, 9.85], [28.55, 12.7]].forEach(([x, y]) => { s += box(x, y, 0, .38, .38, 1.7, "conc", { brick: false }); for (let i = 0; i < 4; i++) { const rx = x + .08 + (i % 2) * .22, ry = y + .08 + Math.floor(i / 2) * .22; s += ln([rx, ry, 1.7], [rx + (i % 2 ? .05 : -.03), ry, 2.35 + (i % 3) * .08], "rebar"); } });
  // brick pallets
  s += box(26.9, 13.2, 0, .9, .7, .45, "adobe") + box(27.1, 12.1, 0, .7, .6, .3, "adobe") + box(25.5, 13.9, 0, .6, .6, .22, "adobe");
  s += person(27.9, 13.9);
  let paws = ""; [[96, -5], [103, -9], [110, -5], [117, -9]].forEach(([x, y]) => { paws += `<g class="paw"><circle cx="${x}" cy="${y}" r="1.7"/><circle cx="${x - 1.8}" cy="${y - 2.6}" r=".7"/><circle cx="${x}" cy="${y - 3.2}" r=".7"/><circle cx="${x + 1.8}" cy="${y - 2.6}" r=".7"/></g>`; });
  s += box(23.6, 15.0, 0, 5.5, .1, .75, "ply", { brick: false, extra: onL(15.1, 23.6, 0, tag("doggie-assistant", 5, -5, 9, "stencil", "spk") + tag(GRAF[LANG].soon, 6, -12.5, 5.5, "fill", "sp1") + paws + tag("WOOF", 98, -12.5, 7, "piece", "sp3", { rot: -6 })) });
  [24.9, 26.3, 27.7].forEach(x => { s += faceL(15.1, x, 0, x + .015, .75, "seam"); });
  s += dog(24.2, 15.62);
  return s;
};
C.portada = () => {
  let s = box(12.55, 14.25, 0, .65, .95, 2.7, "adobe", { fz: "bd" }) + box(14.8, 14.25, 0, .65, .95, 2.7, "adobe", { fz: "bd" });
  s += box(12.55, 14.5, 2.7, 2.9, .45, .16, "wood", { brick: false, shadow: false });
  s += box(12.7, 14.62, 2.86, 2.6, .08, .62, "sign", { brick: false, shadow: false, extra: onL(14.7, 12.84, 3.1, `<text class="signt" x="1" y="0" font-size="10" textLength="58" lengthAdjust="spacingAndGlyphs">ANDR2116D</text>`) });
  s += torch(13.2, 15.2, 1.5) + torch(14.8, 15.2, 1.5);
  return s;
};

/* ---------- full scene ---------- */
function sceneCSS(p, CYC) {
  return `
svg{--sky1:${p.sky1};--sky2:${p.sky2}}
text{font-family:'Avenir Next','Segoe UI','Helvetica Neue',Arial,sans-serif}
.l,.r,.t{stroke:${p.edge};stroke-width:.5;stroke-linejoin:round}
.ov{stroke:none}
.adobe>.t{fill:${p.at}}.adobe>.l{fill:${p.al}}.adobe>.r{fill:${p.ar}}
.adobe2>.t{fill:${p.at2}}.adobe2>.l{fill:${p.al}}.adobe2>.r{fill:${p.ar}}
.conc>.t{fill:${p.conc}}.conc>.l{fill:${p.concl}}.conc>.r{fill:${p.concr}}
.steel>.t{fill:${p.st1}}.steel>.l{fill:${p.st2}}.steel>.r{fill:${p.st3}}
.wood>.t{fill:${p.wood}}.wood>.l{fill:${p.woodl}}.wood>.r{fill:${p.woodr}}
.rack>.t{fill:${p.rack}}.rack>.l{fill:${p.rackl}}.rack>.r{fill:${p.rackr}}
.crane>.t,.crane>.l{fill:${p.crane}}.crane>.r{fill:${p.crane2}}
.slab>.t{fill:${p.sand}}.slab>.l{fill:${p.seaside}}.slab>.r{fill:${p.baser}}
.blk>.t,.blk>.l,.blk>.r{stroke-width:.3}
.g0>.t{fill:${p.g0}}.g1>.t{fill:${p.g1}}.g2>.t{fill:${p.g2}}.g3>.t{fill:${p.g3}}
.blk>.l{fill:${p.woodl}}.blk>.r{fill:${p.woodr}}
.bkp{fill:none;stroke:${p.brick};stroke-width:.025}
.fzp{fill:none;stroke:${p.fz};stroke-width:.035}.fzb{fill:none;stroke:${p.fz};stroke-width:.04;stroke-linecap:round}
.sh{fill:${p.sh}}
.floor{fill:${p.floor}}.gravel{fill:${p.gravel}}.pad{fill:${p.pad}}.inner{fill:${p.floor}}.beach{fill:${p.beach}}.path{fill:${p.path}}
.sea{fill:${p.sea}}.wave{fill:none;stroke:${p.sea2};stroke-width:1.2;stroke-linecap:round;animation:drift 6s ease-in-out infinite alternate}
.foam{fill:none;stroke:${p.foam};stroke-width:1.6;stroke-linecap:round;opacity:.8}
.stip{fill:${p.edge}}
.hill1{fill:${p.hill1}}.hill2{fill:${p.hill2}}.cloud{fill:${p.cloud};opacity:${p.cloudo}}
.room{fill:${p.ar};stroke:none;opacity:.75}
.jar.g0{fill:${p.g0}}.jar.g1{fill:${p.g1}}.jar.g2{fill:${p.g2}}.jar.g3{fill:${p.g3}}.jarm{fill:${p.ink};opacity:.35}
.niche{fill:${p.ar};stroke:none;filter:brightness(.7)}
.win{fill:${p.win};stroke:none}
.ramp{fill:${p.at2};stroke:${p.edge};stroke-width:.5}.rampside{fill:${p.ar};stroke:${p.edge};stroke-width:.5}
.tile{fill:${p.at};stroke:${p.edge};stroke-width:.4}.tile.g0{fill:${p.g0}}.tile.g1{fill:${p.g1}}.tile.g2{fill:${p.g2}}.tile.g3{fill:${p.g3}}
.cord{stroke-width:1.2}.cord.g0{stroke:${p.g0}}.cord.g1{stroke:${p.g1}}.cord.g2{stroke:${p.g2}}.cord.g3{stroke:${p.g3}}.cord.gold{stroke:${p.gold}}
.knot.g0{fill:${p.g0}}.knot.g1{fill:${p.g1}}.knot.g2{fill:${p.g2}}.knot.g3{fill:${p.g3}}.knot.gold{fill:${p.gold}}
.guy{stroke:${p.st3};stroke-width:.6}.dish{fill:${p.st1};stroke:${p.st3};stroke-width:.6}.lamp{fill:${p.red}}
.cb{stroke:${p.edge};stroke-width:.5}.ct{fill:${p.st1};stroke:${p.edge};stroke-width:.5}
.well .ct{fill:${p.at}}.wellw{fill:${p.water}}
.ring{fill:none;stroke:${p.st3};stroke-width:.9}.ladder{stroke:${p.st3};stroke-width:1;stroke-dasharray:1 2}
.sphere{stroke:${p.edge};stroke-width:.5}.leg{stroke:${p.st3};stroke-width:1.8;stroke-linecap:round}
.post{stroke:${p.st3};stroke-width:1.6}.pipe{fill:none;stroke:${p.st2};stroke-width:2.6;stroke-linejoin:round;stroke-linecap:round}
.steam circle{fill:${p.cloud};opacity:0;animation:steam 6s ease-out infinite}
.flame{fill:${p.red};transform-box:fill-box;transform-origin:50% 100%;animation:flick .3s ease-in-out infinite alternate}
.halo{opacity:${p.glow}}
.fan{fill:${p.st3}}.led{fill:${p.led};animation:blink 3s steps(2,jump-none) infinite}
.relief{stroke:${p.fz};stroke-width:1}.reliefn{fill:${p.conc};stroke:${p.fz};stroke-width:1.2}
.pitR{fill:${p.ar};stroke:${p.edge};stroke-width:.4}.pitL{fill:${p.al};stroke:${p.edge};stroke-width:.4}
.rim{fill:${p.at};stroke:${p.edge};stroke-width:.4;fill-rule:evenodd}
.water{fill:${p.water}}.ripple{fill:none;stroke:${p.water2};stroke-width:1;animation:drift 5s ease-in-out infinite alternate}.r2{animation-delay:-2.5s}
.reed{fill:none;stroke:${p.reed};stroke-width:1;stroke-linecap:round}
.trunk{fill:none;stroke:${p.trunk};stroke-width:2;stroke-linecap:round}.cn1{fill:${p.tree}}.cn2{fill:${p.tree2}}
.person{fill:${p.person}}.dog{fill:${p.dog}}.dog .tail{fill:none;stroke:${p.dog};stroke-width:.9}
.dogwalk{animation:walk 14s ease-in-out infinite}
.string{fill:none;stroke:${p.red};stroke-width:.8;stroke-dasharray:3 3;opacity:.7}
.pole{fill:none;stroke:${p.wood};stroke-width:1.5;stroke-linecap:round}
.jib{fill:none;stroke:${p.crane};stroke-width:2.6;stroke-linecap:round}.tie{fill:none;stroke:${p.crane2};stroke-width:.8}
.cable{stroke:${p.ink};stroke-width:.7;transform-box:fill-box;transform-origin:50% 0;animation:stretch 8s ease-in-out infinite}
.hoist{animation:hoist 8s ease-in-out infinite}
.boat{fill:${p.reed2};stroke:${p.edge};stroke-width:.6}.boatg{animation:bob 4s ease-in-out infinite}
.star{fill:#fff;opacity:${p.star}}.moon{fill:#EDE3C8;opacity:${p.moon}}
.hl{fill:${p.gold};fill-opacity:.12;stroke:${p.gold};stroke-width:1.6;stroke-dasharray:5 4;opacity:0;animation:on ${CYC}s linear infinite}
.lift{animation:up ${CYC}s ease-in-out infinite}
.step{opacity:0;animation:on ${CYC}s linear infinite}.step.first{opacity:1}
.tick{fill:${p.cardline};opacity:.35}.tickon{fill:${p.gold};opacity:0;animation:on ${CYC}s linear infinite}.tickon.first{opacity:1}
.lab text{paint-order:stroke;stroke:${p.halo};stroke-width:4;stroke-linejoin:round}
.lab .cap{font-size:10px;letter-spacing:1.4px;fill:${p.muted};font-weight:600}
.lab .nm{font-size:15px;font-weight:700;fill:${p.ink}}
.lead{stroke:${p.muted};stroke-width:.8}.leaddot{fill:${p.ink}}
.tb .k{font-size:11px;letter-spacing:2.4px;fill:${p.gold};font-weight:700}
.tb .n{font-size:50px;font-weight:800;fill:${p.ink};letter-spacing:-1.2px}
.tbband{fill:none;stroke:${p.ink};stroke-width:1}.tbdia{fill:${p.gold}}
.tbcap{font-size:10.5px;letter-spacing:1.6px;font-weight:700;fill:${p.gold}}.tbname{font-size:17px;font-weight:700;fill:${p.ink}}
.tb .r{font-size:17px;fill:${p.ink};font-weight:600}
.tb .s{font-size:12.5px;fill:${p.muted}}
.tb .m{font-size:11px;fill:${p.muted};letter-spacing:.6px}
.tb .rule{stroke:${p.cardline};stroke-width:1}
.card{fill:${p.card};stroke:${p.cardline};stroke-width:1}.card2{fill:none;stroke:${p.cardline};stroke-width:.5}
.c-cap{font-size:10.5px;letter-spacing:1.6px;fill:${p.gold};font-weight:700}
.c-title{font-size:25px;font-weight:800;fill:${p.ink};letter-spacing:-.4px}
.c-sub{font-size:12px;fill:${p.muted};font-style:italic}
.c-body{font-size:13.5px;fill:${p.ink}}
.c-det{font-size:12px;fill:${p.muted}}
.c-link{font-size:12px;fill:${p.ink};font-weight:600}
.c-num{font-size:30px;font-weight:800;fill:${p.ink};letter-spacing:-.5px}
.c-grp{font-size:10px;letter-spacing:1.2px;font-weight:700}
.c-grp.g0{fill:${p.g0}}.c-grp.g1{fill:${p.g1}}.c-grp.g2{fill:${p.g2}}.c-grp.g3{fill:${p.g3}}
.c-step{font-size:10.5px;fill:${p.muted};letter-spacing:1px}
@keyframes on{0%{opacity:0}.9%,8.2%{opacity:1}9.09%,100%{opacity:0}}
@keyframes up{0%,9.09%,100%{transform:translateY(0)}1.4%,7.6%{transform:translateY(-6px)}}
@keyframes wave{to{stroke-dashoffset:-80}}
@keyframes steam{0%{opacity:0;transform:translate(0,0) scale(.6)}20%{opacity:.7}100%{opacity:0;transform:translate(14px,-34px) scale(1.8)}}
@keyframes flick{from{transform:scaleY(.85)}to{transform:scaleY(1.08)}}
@keyframes blink{0%,100%{opacity:1}50%{opacity:.25}}
@keyframes drift{from{transform:translateX(-3px)}to{transform:translateX(3px)}}
@keyframes walk{0%,100%{transform:translate(0,0)}45%,55%{transform:translate(40px,20px)}}
@keyframes flow{to{stroke-dashoffset:-28}}
@keyframes rise{0%{transform:translateY(0);opacity:0}20%{opacity:.9}100%{transform:translateY(-12px);opacity:0}}
@keyframes mist{0%{opacity:0;transform:scale(.6)}30%{opacity:.6}100%{opacity:0;transform:translate(-4px,-3px) scale(1.8)}}
@keyframes gull{0%,100%{transform:translate(0,0)}50%{transform:translate(16px,-6px)}}
@keyframes twinkle{0%,100%{opacity:1}50%{opacity:.55}}
@keyframes stretch{0%,100%{transform:scaleY(1)}50%{transform:scaleY(1.3)}}
@keyframes hoist{0%,100%{transform:translateY(0)}50%{transform:translateY(13.9px)}}
@keyframes bob{0%,100%{transform:translateY(0)}50%{transform:translateY(-2px)}}
.gf{font-family:'Arial Black','Arial',Impact,sans-serif;font-weight:900;paint-order:stroke;stroke-linejoin:round}
.gf.halo{fill:${p.spw};stroke:${p.spw};stroke-width:5;opacity:.95}
.gf.piece{stroke:${p.spk};stroke-width:1.5}
.gf.fill{stroke:${p.spk};stroke-width:.8;stroke-opacity:.6}
.gf.stencil{font-family:'Courier New',Courier,monospace;font-weight:700;opacity:.82}
.gf.script{font-family:'Brush Script MT','Segoe Script','Snell Roundhand',cursive;font-weight:400;font-style:italic}
.sp1{fill:${p.sp1};stroke:${p.sp1}}.sp2{fill:${p.sp2};stroke:${p.sp2}}.sp3{fill:${p.sp3};stroke:${p.sp3}}.sp4{fill:${p.sp4};stroke:${p.sp4}}.spk{fill:${p.spk};stroke:${p.spk}}.spw{fill:${p.spw};stroke:${p.spw}}
.ch1{fill:${p.ch1};stroke:${p.ch1}}.ch2{fill:${p.ch2};stroke:${p.ch2}}.ch3{fill:${p.ch3};stroke:${p.ch3}}.ch4{fill:${p.ch4};stroke:${p.ch4}}
.gf.piece.sp1,.gf.piece.sp2,.gf.piece.sp3,.gf.piece.sp4,.gf.piece.spk,.gf.piece.ch3{stroke:${p.spk}}
.gf.fill.sp1,.gf.fill.sp2,.gf.fill.sp3,.gf.fill.sp4,.gf.fill.spk{stroke:${p.spk}}
.gf.stencil,.gf.script{stroke:none}
.drip{fill:none;stroke-width:1.1;stroke-linecap:round;opacity:.85}
.pst{fill:${p.ch0};stroke:none}.chx{font-family:'Arial Black','Arial',Impact,sans-serif;font-weight:900;stroke:none}
svg{--wall:${p.al}}
.roto .cb{stroke:none}.roto .ct{fill:${p.roto}}.rotolid{fill:${p.roto2}}
.pb{fill:${p.pel}}.pw{fill:none;stroke:${p.pel2};stroke-width:1.4;stroke-linecap:round}.pn{fill:none;stroke:${p.pel};stroke-width:1.8;stroke-linecap:round}.pk{fill:${p.beak}}.pl{stroke:${p.pel2};stroke-width:.8}
.tyre{fill:${p.spk}}.moto>.t{fill:${p.moto}}.moto>.l{fill:${p.moto}}.moto>.r{fill:${p.moto2}}.mroof>.t,.mroof>.l,.mroof>.r{fill:${p.spk}}.mpost{stroke:${p.spk};stroke-width:1}
.cart>.t{fill:${p.spw}}.cart>.l{fill:${p.sp3}}.cart>.r{fill:${p.g3}}.cartt{font-family:'Arial Black',Arial,sans-serif;font-weight:900;fill:${p.sp1}}
.para1{fill:${p.sp1}}.para2{fill:${p.spw}}
.glass{fill:${p.glass};fill-opacity:.55;stroke:${p.glass2};stroke-width:1}.glassh{stroke:#fff;stroke-opacity:.55;stroke-width:1.6;stroke-linecap:round}
.liq{fill:${p.liq};opacity:.92}.liqt{fill:${p.liq2}}.lip{fill:none;stroke:${p.glass2};stroke-width:1.4}.grad{stroke:${p.glass2};stroke-width:.8}
.bub{fill:${p.liq2};animation:rise 3s ease-in infinite}
.bond{stroke:${p.st3};stroke-width:2.2}.bondh{stroke:${p.st2};stroke-width:1.4}.ringb{fill:none;stroke:${p.st2};stroke-width:2.6;stroke-linejoin:round}.ringa{fill:none;stroke:${p.gold};stroke-width:1.4}
.atom{fill:${p.st3};stroke:${p.st1};stroke-width:.7}.atomh{fill:${p.st1};stroke:${p.st3};stroke-width:.6}
.wire{fill:none;stroke:${p.spk};stroke-width:.6;opacity:.7}.bulb{stroke:none;animation:twinkle 2.2s ease-in-out infinite}.bulbh{opacity:${p.glow}}
.tanklbl{font-family:'Courier New',monospace;font-weight:700;font-size:9px;fill:${p.ink};opacity:.7}
.cat{fill:${p.spk}}.ctail{fill:none;stroke:${p.spk};stroke-width:1.1;stroke-linecap:round}
.hazard{fill:${p.hazard};stroke:none}
.rebar{stroke:${p.moto2};stroke-width:1;stroke-linecap:round}
.ply>.t{fill:${p.wood}}.ply>.l{fill:${p.plyl}}.ply>.r{fill:${p.woodr}}.seam{fill:${p.woodr};stroke:none}.paw{fill:${p.spk};opacity:.7}
.sign>.t{fill:${p.wood}}.sign>.l{fill:${p.ch0}}.sign>.r{fill:${p.woodr}}.signt{font-family:'Avenir Next','Segoe UI',Arial,sans-serif;font-weight:800;fill:${p.gold}}
.upole{stroke:${p.woodr};stroke-width:2.4;stroke-linecap:round}.cable2{fill:none;stroke:${p.spk};stroke-width:.7;opacity:.8}.coil{fill:none;stroke:${p.spk};stroke-width:.8;opacity:.8}
.crate>.l{fill:${p.woodl}}.crate>.r{fill:${p.woodr}}.crate.g0>.t{fill:${p.g0}}.crate.g1>.t{fill:${p.g1}}.crate.g2>.t{fill:${p.g2}}.crate.g3>.t{fill:${p.g3}}
.pkt{opacity:0;animation:pkt 26s linear infinite}
.arm{stroke:${p.person};stroke-width:1.3;stroke-linecap:round}.mist circle{fill:${p.sp2};opacity:0;transform-box:fill-box;transform-origin:center;animation:mist 2.1s ease-out infinite}
.can{stroke:none}
.gull{fill:none;stroke:${p.ink};stroke-width:1;stroke-linecap:round;stroke-linejoin:round;opacity:.55;animation:gull 9s ease-in-out infinite}
.huaca{fill:${p.hill1};opacity:.9}
.canalb{fill:${p.ar};stroke:none}.canal{fill:${p.water}}.flow{fill:none;stroke:${p.water2};stroke-width:1.2;stroke-dasharray:6 8;animation:flow 2.4s linear infinite}
.pipe.pc0{stroke:${p.st2}}.pipe.pc1{stroke:${p.sp2}}.pipe.pc2{stroke:${p.g1}}
.ao{fill:${p.aoc};stroke:none}.hi{fill:none;stroke:${p.hic};stroke-width:.9;stroke-linecap:round;stroke-linejoin:round}
.legs{stroke:${p.person};stroke-width:1;stroke-linecap:round}.head{fill:${p.skin}}.shirt{stroke:none}
.s0{fill:${p.sp1}}.s1{fill:${p.sp2}}.s2{fill:${p.g3}}.s3{fill:${p.sp4}}.s4{fill:${p.spw}}.s5{fill:${p.person}}
.hx .hb{fill:url(#gMetal);stroke:${p.edge};stroke-width:.5}.hx .hc{fill:${p.st1};stroke:${p.edge};stroke-width:.5}
.nf{stroke:${p.spk};stroke-width:.4}.nr{fill:#C8402F}.nb{fill:#2E5E9E}.ny{fill:#E2B530}.nw{fill:#F2EEE6}.nft{font-family:Arial,sans-serif;font-weight:700;fill:${p.spk}}
.valve{fill:none;stroke:${p.sp1};stroke-width:1.1}
.plat{fill:none;stroke:${p.st3};stroke-width:2.2}.rail{fill:none;stroke:${p.st3};stroke-width:.7}
.board>.t,.board>.r{fill:${p.rack}}.board>.l{fill:#101215}.led1{font-family:'Courier New',monospace;font-weight:700;fill:#E8B04A}.led2{font-family:'Courier New',monospace;font-weight:700;fill:#7FC37A}
.cursor{fill:#E8B04A;animation:blink 1.2s steps(2,jump-none) infinite}
.mast{stroke:${p.sp1};stroke-width:1.1}.mast2{stroke:${p.sp1};stroke-width:.5}.beacon{fill:#E5533A;animation:blink 1.6s steps(2,jump-none) infinite}.beaconh{opacity:${p.glow}}
.pathw{fill:${p.path};opacity:.75}.stone{fill:${p.ar};opacity:.55}.shrub{fill:${p.tree}}.shrub2{fill:${p.tree2}}
.road{fill:${p.asph}}.roadl{fill:${p.spw};opacity:.6}.roadc{stroke:${p.sp3};stroke-width:1;stroke-dasharray:6 6;opacity:.8}
.dune{fill:none;stroke:${p.ar};stroke-width:1;opacity:.35}
.panel{fill:${p.panel};stroke:${p.st2};stroke-width:.5}.panell{stroke:${p.st2};stroke-width:.35;opacity:.6}
.tower{stroke:${p.st3};stroke-width:1}.tower2{stroke:${p.st3};stroke-width:.5}.hv{fill:none;stroke:${p.spk};stroke-width:.6;opacity:.6}
.combi>.t{fill:${p.spw}}.combi>.l{fill:${p.spw}}.combi>.r{fill:#CFC6B4}.stripe>.l,.stripe>.r,.stripe>.t{fill:${p.sp1}}
.truck>.t,.truck>.l{fill:${p.sp4}}.truck>.r{fill:#2E4870}.cargo>.t{fill:#D9D2C4}.cargo>.l{fill:#BDB4A3}.cargo>.r{fill:#9E9584}
.car>.t,.car>.l{fill:${p.sp3}}.car>.r{fill:#B5862A}
.carN{animation:carN 16s linear infinite}.carN.c2{animation-delay:-8s}.carS{animation:carS 13s linear infinite;animation-delay:-5s}
.pilar{stroke:${p.woodr};stroke-width:1.6}.lamp{stroke:${p.spk};stroke-width:.8}.lampl{fill:${p.win}}.oar{stroke:${p.wood};stroke-width:.9}
.sea2{fill:${p.seaD};opacity:.35}.sea3{fill:${p.seaD};opacity:.4}.foam.f2{stroke-dasharray:14 9;opacity:.55}.foam.f3{stroke-dasharray:6 14;opacity:.4}
.vform{animation:gull 14s ease-in-out infinite}
.awnp{stroke:none}.awn.sp1 .awnp{fill:${p.sp1}}.awn.sp2 .awnp{fill:${p.sp2}}.awn.sp3 .awnp{fill:${p.sp3}}.awn.sp4 .awnp{fill:${p.sp4}}
.cfloor{fill:${p.gravel}}.plazaf{fill:${p.path};opacity:.8}.mesh{stroke:${p.woodr};stroke-width:.6}
.gpole{stroke:${p.st3};stroke-width:.9}.gedge{stroke:${p.gold};stroke-width:1;opacity:.8}.gnode{stroke:${p.spk};stroke-width:.6}.gnode.g0{fill:${p.g0}}.gnode.g1{fill:${p.g1}}.gnode.g2{fill:${p.g2}}.gnode.g3{fill:${p.g3}}
.idol{fill:${p.woodr};stroke:${p.woodr}}.thatch>.t{fill:${p.reed2}}.thatch>.l{fill:${p.reed}}.thatch>.r{fill:${p.reed}}
svg{--chbg:${p.ch0}}
.cityg{fill:${p.path}}.barda>.t{fill:${p.conc}}.barda>.l{fill:${p.concl}}.barda>.r{fill:${p.concr}}
@media (prefers-reduced-motion:reduce){*{animation:none!important}}`;
}
function sceneDefs(p) {
  return `<defs>
<linearGradient id="gSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${p.sky1}"/><stop offset=".75" stop-color="${p.sky2}"/></linearGradient>
<pattern id="bkL" patternUnits="userSpaceOnUse" width=".6" height=".5" patternTransform="matrix(${U},${U / 2},0,${-ZH},0,0)"><path class="bkp" d="M0 0H.6M0 .25H.6M.15 0V.25M.45 .25V.5"/></pattern>
<pattern id="bkR" patternUnits="userSpaceOnUse" width=".6" height=".5" patternTransform="matrix(${-U},${U / 2},0,${-ZH},0,0)"><path class="bkp" d="M0 0H.6M0 .25H.6M.15 0V.25M.45 .25V.5"/></pattern>
<pattern id="bdL" patternUnits="userSpaceOnUse" width=".5" height=".5" patternTransform="matrix(${U},${U / 2},0,${-ZH},0,0)"><path class="fzp" d="M.25 .04L.46 .25L.25 .46L.04 .25Z"/><path class="fzb" d="M.17 .22L.25 .3L.33 .22"/></pattern>
<pattern id="bdR" patternUnits="userSpaceOnUse" width=".5" height=".5" patternTransform="matrix(${-U},${U / 2},0,${-ZH},0,0)"><path class="fzp" d="M.25 .04L.46 .25L.25 .46L.04 .25Z"/><path class="fzb" d="M.17 .22L.25 .3L.33 .22"/></pattern>
<pattern id="hxL" patternUnits="userSpaceOnUse" width=".52" height=".3" patternTransform="matrix(${U},${U / 2},0,${-ZH},0,.1)"><path class="fzp" d="M0 .15L.087 0H.26L.347 .15L.26 .3H.087Z M.347 .15H.52"/></pattern>
<pattern id="hxR" patternUnits="userSpaceOnUse" width=".52" height=".3" patternTransform="matrix(${-U},${U / 2},0,${-ZH},0,.1)"><path class="fzp" d="M0 .15L.087 0H.26L.347 .15L.26 .3H.087Z M.347 .15H.52"/></pattern>
<linearGradient id="gMetal" x1="0" x2="1"><stop offset="0" stop-color="${p.st3}"/><stop offset=".38" stop-color="${p.st1}"/><stop offset="1" stop-color="${p.st3}"/></linearGradient>
<linearGradient id="gStone" x1="0" x2="1"><stop offset="0" stop-color="${p.ar}"/><stop offset=".4" stop-color="${p.at}"/><stop offset="1" stop-color="${p.ar}"/></linearGradient>
<radialGradient id="gSphere" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="${p.st1}"/><stop offset=".65" stop-color="${p.st2}"/><stop offset="1" stop-color="${p.st3}"/></radialGradient>
<linearGradient id="gRoto" x1="0" x2="1"><stop offset="0" stop-color="${p.roto2}"/><stop offset=".4" stop-color="${p.roto}"/><stop offset="1" stop-color="${p.roto2}"/></linearGradient>
<pattern id="fwL" patternUnits="userSpaceOnUse" width=".62" height=".55" patternTransform="matrix(${U},${U / 2},0,${-ZH},0,0)"><path class="fzp" d="M.06 .38Q.2 .28 .36 .38Q.2 .48 .06 .38ZM.36 .38L.47 .31V.45ZM0 .12H.1V.2H.2V.12H.31V.2H.41V.12H.52V.2H.62"/></pattern>
<pattern id="fwR" patternUnits="userSpaceOnUse" width=".62" height=".55" patternTransform="matrix(${-U},${U / 2},0,${-ZH},0,0)"><path class="fzp" d="M.56 .38Q.42 .28 .26 .38Q.42 .48 .56 .38ZM.26 .38L.15 .31V.45ZM0 .12H.1V.2H.2V.12H.31V.2H.41V.12H.52V.2H.62"/></pattern>
<pattern id="netS" patternUnits="userSpaceOnUse" width="12" height="9"><rect width="12" height="9" fill="${p.gold}"/><path d="M6 1L10.5 4.5L6 8L1.5 4.5Z" fill="${p.ink}"/><path d="M6 3L8 4.5L6 6L4 4.5Z" fill="${p.gold}"/></pattern>
<pattern id="meshL" patternUnits="userSpaceOnUse" width=".18" height=".18" patternTransform="matrix(${U},${U / 2},0,${-ZH},0,0)"><path d="M0 .09L.09 0L.18 .09L.09 .18Z" fill="none" stroke="${p.wood}" stroke-width=".012"/></pattern>
<pattern id="netE" patternUnits="userSpaceOnUse" width="16" height="16"><rect width="16" height="16" fill="${p.al}"/><path d="M8 2L14 8L8 14L2 8Z" fill="none" stroke="${p.ar}" stroke-width="1.6"/><circle cx="8" cy="8" r="1.5" fill="${p.ar}"/></pattern>
<pattern id="fishE" patternUnits="userSpaceOnUse" width="26" height="16"><rect width="26" height="16" fill="${p.al}"/><path d="M3 8q7 -6 14 0q-7 6 -14 0zM17 8l5 -4v8z" fill="${p.ar}"/><circle cx="7" cy="7.2" r=".9" fill="${p.al}"/></pattern>
<pattern id="rockS" patternUnits="userSpaceOnUse" width="46" height="38"><circle cx="6" cy="8" r="1.6" fill="${p.ar}"/><circle cx="30" cy="20" r="1.1" fill="${p.ar}"/><path d="M18 30l5 -3l4 2M38 6l3 4" stroke="${p.ar}" stroke-width="1" fill="none"/><circle cx="40" cy="32" r="2" fill="${p.al}"/></pattern>
<pattern id="brickS" patternUnits="userSpaceOnUse" width="30" height="16"><path d="M0 .5H30M0 8.5H30M15 .5V8.5M.5 8.5V16" fill="none" stroke="${p.brick}" stroke-width="1.2"/></pattern>
<filter id="fBlur" x="-20%" y="-50%" width="140%" height="200%"><feGaussianBlur stdDeviation="9"/></filter>
<linearGradient id="gLuzL" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6e4" stop-opacity="${p.luzA}"/><stop offset=".55" stop-color="#fff6e4" stop-opacity="0"/><stop offset="1" stop-color="#1e1206" stop-opacity="${p.luzB}"/></linearGradient>
<linearGradient id="gLuzR" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff6e4" stop-opacity="${p.luzA * .5}"/><stop offset=".5" stop-color="#1e1206" stop-opacity="0"/><stop offset="1" stop-color="#1e1206" stop-opacity="${p.luzB * 1.4}"/></linearGradient>
<linearGradient id="gLuzT" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff6e4" stop-opacity="${p.luzA * .8}"/><stop offset="1" stop-color="#fff6e4" stop-opacity="0"/></linearGradient>
<filter id="fSombra" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="2.2"/></filter>
<radialGradient id="gRed"><stop offset="0" stop-color="#E5533A" stop-opacity=".7"/><stop offset="1" stop-color="#E5533A" stop-opacity="0"/></radialGradient>
<radialGradient id="gGlow"><stop offset="0" stop-color="#F6B851" stop-opacity=".55"/><stop offset="1" stop-color="#F6B851" stop-opacity="0"/></radialGradient>
</defs>`;
}
function build(lang, theme, opts = {}) {
  const t = TXT[lang], p = PAL[theme], N = ORDER.length, CYC = N * STEP;
  const W = opts.ancho || W0, H = opts.alto || H0;
  LANG = lang;
  REAL = !!opts.realista;
  SH = [];
  const css = sceneCSS(p, CYC);

  const defs = sceneDefs(p);

  let s = "";
  // sky
  s += `<rect x="${-W}" width="${W * 3}" height="${H}" fill="url(#gSky)"/><rect x="${-W}" y="${-H}" width="${W * 3}" height="${H}" fill="${p.sky1}"/><rect x="${-W}" y="${H}" width="${W * 3}" height="${H}" fill="${p.sky2}"/>`;
  { const r = rng(9); for (let i = 0; i < 110; i++) { const x = r() * W, y = r() * 250; s += `<circle class="star" cx="${f(x)}" cy="${f(y)}" r="${f(.4 + r() * .9)}" style="opacity:${f3(p.star * (.35 + r() * .65))}"/>`; } }
  s += `<circle class="moon" cx="860" cy="92" r="15"/>`;
  { let c = ""; [[760, 120, 120, 14], [930, 86, 150, 16], [1090, 140, 110, 12], [640, 60, 90, 10]].forEach(([x, y, rx, ry]) => { c += `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/><ellipse cx="${x + rx * .35}" cy="${y - ry * .6}" rx="${rx * .5}" ry="${ry * .9}"/>`; }); s += `<g class="cloud" filter="url(#fBlur)">${c}</g>`; }
  { let g = ""; [[980, 190], [994, 182], [1008, 176], [994, 198], [1010, 204], [1024, 210]].forEach(([x, y], i) => { g += `<path class="gull" style="animation-delay:${f(-i * .4)}s" d="M${x} ${y}q4 -4 8 0q4 -4 8 0"/>`; }); s += `<g class="vform">${g}</g>`; }
  const ridge = (pts, cls) => { const fin = pts[pts.length - 1]; if (W > 1200) pts = pts.concat([[1290, fin[1] - 40], [1380, fin[1] - 110], [1470, fin[1] - 90], [1580, fin[1] - 170], [1690, fin[1] - 140], [1800, fin[1] - 210], [1920, fin[1] - 150], [2050, fin[1] - 190], [2180, fin[1] - 120], [W, fin[1] - 140], [W * 2, fin[1] - 100]]); return `<path class="${cls}" d="M${pts.map(q => q.join(" ")).join("L")}L${pts[pts.length - 1][0]} ${H * 2}L${pts[0][0]} ${H * 2}Z"/>`; };
  s += ridge([[-W, 560], [0, 430], [90, 392], [170, 360], [250, 318], [330, 290], [410, 252], [470, 226], [520, 196], [565, 168], [600, 176], [640, 150], [690, 166], [730, 160], [790, 196], [860, 238], [930, 262], [1010, 300], [1090, 338], [1200, 380]], "hill1");
  s += ridge([[-W, 600], [0, 470], [120, 430], [240, 380], [350, 336], [440, 296], [520, 262], [580, 236], [640, 222], [700, 232], [760, 224], [840, 252], [930, 286], [1030, 330], [1120, 372], [1200, 410]], "hill2");
  { let d = "", x0 = 230, x1 = 372, y = 368; for (let k = 0; k < 5; k++) { d += `M${x0 + k * 11} ${y - k * 6.5}H${x1 - k * 11}V${y - (k + 1) * 6.5}H${x0 + k * 11}Z`; } s += `<path class="huaca" d="${d}"/>`; }
  const sceneStart = s.length;
  // land
  const WX = (opts.wx || 44) + EX * 1.6, WY = (opts.wy || 36) + EX * 1.3;
  s += box(0, 0, -.6, WX, WY, .6, "slab", { brick: false, shadow: false });
  // sea with a wavy shoreline
  const shore = []; for (let x = 0; x <= WX; x += .5) shore.push([x, 18.6 + .14 * Math.sin(x * 1.3) + .06 * Math.sin(x * 3.1), .002]);
  s += topQ(0, 16.4, .001, WX, 2.4, "beach");
  s += poly([...shore, [WX, WY, .002], [0, WY, .002]], "sea");
  s += poly([...shore.map(q => [q[0], q[1] + 2.2, .0025]), [WX, WY, .0025], [0, WY, .0025]], "sea2");
  s += poly([...shore.map(q => [q[0], q[1] + 6.5, .0028]), [WX, WY, .0028], [0, WY, .0028]], "sea3");
  s += pl(shore, "foam") + pl(shore.map(q => [q[0], q[1] + .55, .003]), "foam f2") + pl(shore.map(q => [q[0] + .3, q[1] + 1.25, .003]), "foam f3");
  { const r = rng(17); let wv = ""; for (let i = 0; i < 130 + EX * 3; i++) { const x = r() * (WX - 1), y = 19.1 + r() * (WY - 24); const [wx, wy] = P(x, y, .003); const w2 = 4 + r() * 4; wv += `<path class="wave" d="M${f(wx - w2)} ${f(wy)}q${f(w2 / 2)} -2.6 ${f(w2)} 0t${f(w2)} 0" style="animation-delay:${f(-r() * 6)}s"/>`; } s += wv; }
  // ground zones
  s += topQ(CX0 - .4, CY0 - .4, .002, CXMAX - CX0 + .8 + EX, CY1 - CY0 + .7, "cityg") + topQ(.5, 4.4, .002, 4.4, 8.8, "gravel") + east(() => topQ(23, 1, .002, 6.2, 6.8, "pad") + topQ(23, 9.2, .002, 6.4, 6.6, "gravel"));
  s += topQ(13.35, 15, .003, 1.3, 1.6, "path");

  { const r = rng(64); let g = ""; const ok = (x, y) => !((x > 5 && x < 23 + EX && y > 2 && y < 16.3) || (x > .4 && x < 5 && y > 4.3 && y < 13.4) || (x > 22.2 + EX && y < 16.3) || y > 16.3);
    for (let i = 0; i < 140; i++) { const x = r() * WX, y = r() * 16.3; if ((x > 31 + EX && x < 33 + EX) || (x > 33.2 + EX && x < 40.8 + EX && y < 7.6)) continue; if (!ok(x, y)) continue; const [px, py] = P(x, y, .004); g += `<ellipse class="stone" cx="${f(px)}" cy="${f(py)}" rx="${f(1 + r() * 1.6)}" ry="${f(.6 + r() * .8)}"/>`; }
    for (let i = 0; i < 90; i++) { const x = r() * WX, y = r() * 16.3; if ((x > 31 + EX && x < 33 + EX) || (x > 33.2 + EX && x < 40.8 + EX && y < 7.6)) continue; if (!ok(x, y)) continue; const [px, py] = P(x, y, 0), k = .7 + r() * .7; g += `<ellipse class="shrub" cx="${f(px)}" cy="${f(py - 1.5 * k)}" rx="${f(4.2 * k)}" ry="${f(2.4 * k)}"/><ellipse class="shrub2" cx="${f(px - 1 * k)}" cy="${f(py - 2.4 * k)}" rx="${f(2.4 * k)}" ry="${f(1.4 * k)}"/>`; }
    s += g; }
  // Panamericana
  s += east(() => { let e = topQ(31.2, 0, .004, 1.6, 18.45, "road") + topQ(31.2, 0, .005, .08, 18.45, "roadl") + topQ(32.72, 0, .005, .08, 18.45, "roadl");
  { const a = P(32.0, 0, .006), b = P(32.0, 18.45, .006); e += `<path class="roadc" d="M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}"/>`; }
  { let d = ""; for (let k = 0; k < 9; k++) { const y0 = 10.2 + k * .85, pts = []; for (let x = 34.5 + (k % 3) * .6; x <= 43.5; x += .5) pts.push(P(x, y0 + .35 * Math.sin(x * .9 + k), .004)); d += "M" + pts.map(q => f(q[0]) + " " + f(q[1])).join("L"); } e += `<path class="dune" d="${d}"/>`; }
  return e; });
  // canal (Chimú irrigation → data pipeline)
  s += topQ(1.0, 15.58, .004, 21.75 + EX, .5, "canalb") + topQ(1.0, 15.64, .005, 21.69 + EX, .38, "canal") + east(() => topQ(22.27, 8.2, .004, .5, 7.38, "canalb") + topQ(22.33, 8.2, .005, .38, 7.82, "canal"));
  { const a = P(1.0, 15.83, .006), b = P(22.52 + EX, 15.83, .006), c = P(22.52 + EX, 8.2, .006); s += `<path class="flow" d="M${f(a[0])} ${f(a[1])}L${f(b[0])} ${f(b[1])}L${f(c[0])} ${f(c[1])}"/>`; }
  { const r = rng(31); for (let i = 0; i < 800 + EX * 18; i++) { const x = r() * WX, y = r() * 18.3; const inC = (x > 5 && x < 23 + EX && y > 2 && y < 16.2) || (x > 22 + EX && x < 23 + EX && y > 7.9) || (x > 31.2 + EX && x < 32.8 + EX) || (x > 33.2 + EX && x < 40.6 + EX && y > .4 && y < 7.4); if (inC) continue; const [px, py] = P(x, y, .003); s += `<circle class="stip" cx="${f(px)}" cy="${f(py)}" r="${f(.35 + r() * .5)}"/>`; } }

  // build all compound html first (they register shadows)
  const html = {};
  html.reactores = C.reactores();
  CITY.forEach(c => { html[c.id] = ciudadela(c, lang); });
  const fills = FILL.map(([a, b, c2, d2], i) => ({ x0: a, y0: b, w: c2 - a, d: d2 - b, html: (d2 - b > 2.2 && c2 - a > 3 ? pit(a + .2, b + .15, a + Math.min(3, (c2 - a) * .4), d2 - .3, 2, true) + siar(a + Math.min(3, (c2 - a) * .4) + .3, b, c2, d2, 40 + i) : siar(a, b, c2, d2, 40 + i)) }));
  html.servidores = east(C.servidores); html.obra = east(C.obra);
  const G = GRAF[lang];
  const XE = Math.max(...CITY.map(c => c.x0 + c.w), ...FILL.map(q => q[2])) + .5, PX0 = CX0 - .95, PY0 = CY0 - .95, PY1 = CY1 + .35, TW = .4;
  const backTags = fitTags(PY0 + TW, PX0 + TW + .2, XE - PX0 - TW - .4, 3.45, [
    [["Go", "piece", "sp3", 1.15], ["PYTHON", "piece", "sp2"], ["TypeScript", "script", "sp1", 1.15], ["Java", "fill", "sp4", .8], ["Spring", "script", "sp1", .8], ["Node.js", "stencil", "spk", .7], ["Docker", "piece", "sp4", .85]],
    [["React", "fill", "sp4"], ["Next.js", "piece", "spk"], ["FastAPI", "fill", "sp2"], ["Vue", "piece", "ch3"], ["AWS", "fill", "sp3"], ["Terraform", "stencil", "spk"], ["Cloudflare", "script", "sp1"], ["Git", "piece", "sp1"], ["andr2116d", "script", "spk"]]], 11, { y: [-2.8 * U, -1.9 * U], size: [20, 12] });
  const frontTags = fitTags(PY1 + TW, PX0 + 1.2, (XE - PX0) * .42, 1.0, [[["PyTorch", "piece", "sp1"], ["pandas", "script", "spk"], ["SQL", "fill", "sp2"], ["Redis", "stencil", "sp1"], ["Mongo", "fill", "sp3"]]], 21)
    + fitTags(PY1 + TW, PX0 + (XE - PX0) * .58, (XE - PX0) * .4, 1.0, [[["Postgres", "fill", "sp4"], ["Supabase", "piece", "ch3"], ["InfluxDB", "stencil", "spk"], ["scikit-learn", "script", "sp1"]]], 31);
  const perimBack = box(PX0, PY0, 0, XE - PX0, TW, 3.45, "adobe", { extra: poly([[PX0 + TW, PY0 + TW, 1.2], [XE, PY0 + TW, 1.2], [XE, PY0 + TW, 1.75], [PX0 + TW, PY0 + TW, 1.75]], "ov", ' fill="url(#bdL)"') + backTags })
    + box(PX0, PY0 + TW, 0, TW, PY1 - PY0, 1.9, "adobe", { fz: "fw" });
  const gate = (PY0 + PY1) / 2;
  const perimFront = box(PX0 + TW, PY1, 0, XE - PX0 - TW, TW, 1.0, "adobe", { extra: frontTags })
    + box(XE, PY0, 0, TW, gate - .7 - PY0, 1.0, "adobe", { fz: "bd" }) + box(XE, gate + .7, 0, TW, PY1 + TW - gate - .7, 1.0, "adobe", { fz: "bd" })
    + box(XE, gate - 1.1, 0, TW + .15, .4, 1.9, "adobe2", { fz: "fw" }) + box(XE, gate + .7, 0, TW + .15, .4, 1.9, "adobe2", { fz: "fw" }) + torch(XE + .7, gate - .9, 0) + torch(XE + .7, gate + .9, 0);
  const westTags = onL(15.3, 6.45, 0,
    tag("Go", 6, -5, 18, "piece", "sp2", { drip: 18 }) + tag("FastAPI", 52, -6, 11, "fill", "sp1", { rot: -2 }) +
    tag("Echo", 10, -22, 9, "stencil", "spk") + tag("Python", 60, -21, 10, "script", "sp4") + tag("Node", 112, -21, 8, "stencil", "sp1") +
    tag("SQL", 140, -3, 9, "fill", "sp3", { rot: -4 }));
  const dataTags = onL(15.3, 15.45, 0,
    tag("PyTorch", 4, -6, 15, "piece", "sp1", { drip: 21 }) + tag("SQL", 94, -4, 17, "fill", "sp2", { rot: -3, drip: 22 }) +
    tag("pandas", 12, -21, 13, "script", "spk") + tag("Redis", 62, -21, 8, "stencil", "sp1") + tag("Mongo", 100, -22, 9, "fill", "sp3") + tag("scikit-learn", 64, -2, 6.5, "stencil", "spk"));
  const wallsFront = box(6.45, 15.1, 0, 6.1, .2, 1.05, "barda", { extra: westTags, brick: false }) + box(15.45, 15.1, 0, 6.1, .2, 1.05, "barda", { extra: dataTags, brick: false });
  const behind = tree(3.8, 1.6, 1.1) + tree(.9, 3.3, .9) + tree(2.6, 14.4, .9);
  // data pipeline: packets float down the canal from the reactors to the servers
  const between = (() => {
    const A = P(1.3, 15.83, .04), B = P(22.53 + EX, 15.83, .04), Cc = P(22.53 + EX, 8.4, .04);
    let b = "";
    ["g0", "g1", "g2", "g3", "g0", "g2"].forEach((g, i) => { b += `<g class="pkt" style="animation-delay:${f(-i * 4.3)}s">${box(1.15, 15.68, .04, .3, .3, .26, "crate " + g, { brick: false, shadow: false })}</g>`; });
    b += `<style>@keyframes pkt{0%{transform:translate(0,0);opacity:0}3%{opacity:1}74%{transform:translate(${f(B[0] - A[0])}px,${f(B[1] - A[1])}px)}96%{opacity:1}100%{transform:translate(${f(Cc[0] - A[0])}px,${f(Cc[1] - A[1])}px);opacity:0}}</style>`;
    // utility pole with the usual tangle of cables
    b += east(() => { let b = "";
    const top = [23.2, 8.55, 3.5];
    b += ln([23.2, 8.55, 0], top, "upole") + box(23.12, 8.36, 2.55, .2, .18, .42, "steel", { brick: false, shadow: false }) + ln([22.95, 8.55, 3.25], [23.45, 8.55, 3.25], "upole");
    shadow(23.1, 8.45, .2, .2, 3.4);
    const cab = (to, sag) => { const [ax, ay] = P(...top), [bx, by] = P(...to); return `<path class="cable2" d="M${f(ax)} ${f(ay + 2)}Q${f((ax + bx) / 2)} ${f((ay + by) / 2 + sag)} ${f(bx)} ${f(by)}"/>`; };
    b += cab([23.9, 6.2, 1.75], 10) + cab([24.1, 3.0, 1.9], 14) + cab([22.0, 9.6, 1.25], 6) + cab([22.0, 7.0, 1.25], 9) + cab([24.2, 10.35, 2.0], 7) + cab([24.25, 10.4, 2.1], 12);
    { const [cx, cy] = P(23.2, 8.55, 2.95); b += `<ellipse class="coil" cx="${f(cx)}" cy="${f(cy)}" rx="5" ry="2.4"/><ellipse class="coil" cx="${f(cx)}" cy="${f(cy + 2)}" rx="6" ry="2.8"/><ellipse class="coil" cx="${f(cx + 1)}" cy="${f(cy + 4)}" rx="4.6" ry="2.2"/>`; } return b; });
    return b;
  })();
  const beach = (() => {
    let b = box(13.2, 15.48, 0, 1.6, .7, .1, "wood", { brick: false, shadow: false }); // little bridge over the canal
    [[4.4, 17.1, 1.55], [4.95, 17.0, 1.7], [5.5, 17.15, 1.5], [6.05, 17.05, 1.65]].forEach(([x, y, hgt]) => { const [bx, by] = P(x, y, 0), top = by - hgt * ZH; b += `<path class="boat" d="M${f(bx - 2.6)} ${f(by)}C${f(bx - 3.4)} ${f(by - 10)} ${f(bx - 1.5)} ${f(top + 6)} ${f(bx + 2.2)} ${f(top)}C${f(bx + 1.2)} ${f(top + 8)} ${f(bx + 2.6)} ${f(by - 9)} ${f(bx + 2.4)} ${f(by)}Z"/>`; });
    b += person(6.8, 17.4) + tree(8.6, 16.9, .9) + tree(20.4, 16.95, 1) + person(18.4, 17.6);
    // graffiti artist at work on the data wall
    { const [hx, hy] = P(19.85, 15.42, .5), [wx, wy] = P(19.72, 15.02, .66); b += person(19.85, 15.42) + `<path class="arm" d="M${f(hx)} ${f(hy - 1)}L${f(wx + 1)} ${f(wy + 1)}"/><g class="mist">${[0, -.7, -1.4].map((d, i) => `<circle cx="${f(wx - 2)}" cy="${f(wy)}" r="${2 + i}" style="animation-delay:${d}s"/>`).join("")}</g>`; }
    [[20.3, 15.35, "sp1"], [20.45, 15.5, "sp2"], [20.25, 15.55, "sp3"]].forEach(([x, y, c]) => { const [cx, cy] = P(x, y, 0); b += `<rect class="can ${c}" x="${f(cx - 1)}" y="${f(cy - 3.6)}" width="2" height="3.6" rx=".5"/>`; });
    b += mototaxi(10.4, 16.55) + cart(16.3, 16.55, G.cart);
    b += pelican(7.6, 18.0) + pelican(8.25, 18.15, -1) + pelican(8.9, 17.95);
    const [sx, sy] = P(9, 20.3, 0);
    b += `<g class="boatg"><path class="boat" d="M${f(sx - 22)} ${f(sy - 7)}Q${f(sx - 16)} ${f(sy + 3)} ${f(sx)} ${f(sy + 2)}Q${f(sx + 12)} ${f(sy + 1)} ${f(sx + 14)} ${f(sy - 3)}Q${f(sx + 2)} ${f(sy - 1)} ${f(sx - 22)} ${f(sy - 7)}Z"/>${person(9.1, 20.25, .15)}</g>`;
    return b;
  })();

  s += REAL ? `<g class="sombras" filter="url(#fSombra)">${SH.join("")}</g>` : SH.join("");
  const grp = id => { const [x0, y0, x1, y1] = REGION[id], i = ORDER.indexOf(id), d = ` style="animation-delay:${f(i * STEP)}s"`; return `<g class="zone" data-zone="${id}">${topQ(x0, y0, .01, x1 - x0, y1 - y0, "hl", d)}<g class="lift"${d}>${html[id]}</g></g>`; };
  s += behind + grp("reactores");
  // painter's order for the compounds and barrios: a box is behind another if it lies entirely at smaller x or smaller y
  const blocks = CITY.map(c => ({ ...c, g: grp(c.id) })).concat(fills.map(fl => ({ ...fl, g: fl.html })));
  blocks.sort((a, b) => (a.x0 + a.w <= b.x0 + .01 || a.y0 + a.d <= b.y0 + .01) ? -1 : (b.x0 + b.w <= a.x0 + .01 || b.y0 + b.d <= a.y0 + .01) ? 1 : 0);
  for (let i = 1; i < blocks.length; i++) for (let j = i; j > 0; j--) { const a = blocks[j - 1], b = blocks[j]; if (b.x0 + b.w <= a.x0 + .01 || b.y0 + b.d <= a.y0 + .01) { blocks[j - 1] = b; blocks[j] = a; } }
  s += perimBack + blocks.map(b => b.g).join("");
  s += perimFront;
  const desert = east(() => {
    let e = "";
    // solar farm feeding the server quarter
    for (let i = 0; i < 5; i++) for (let j = 0; j < 6; j++) {
      const x = 33.5 + i * 1.35, y = .7 + j * 1.05;
      e += ln([x + .15, y + .5, 0], [x + .15, y + .5, .25], "post") + ln([x + .95, y + .5, 0], [x + .95, y + .5, .25], "post");
      e += poly([[x, y, .62], [x + 1.1, y, .62], [x + 1.1, y + .62, .2], [x, y + .62, .2]], "panel") + ln([x + .55, y, .62], [x + .55, y + .62, .2], "panell") + ln([x, y + .31, .41], [x + 1.1, y + .31, .41], "panell");
    }
    shadow(33.5, .7, 6.6, 6.3, .3);
    // high-voltage line
    const tw = [[29.6, 6.9, 1.2], [34.4, 9.3, 4], [39.2, 9.3, 4], [44, 9.3, 4]];
    tw.slice(1).forEach(([x, y, h]) => { [[-.3, -.3], [.3, -.3], [.3, .3], [-.3, .3]].forEach(([dx, dy]) => { e += ln([x + dx, y + dy, 0], [x + dx * .25, y + dy * .25, h], "tower"); }); for (let z = .7; z < h; z += .8) e += ln([x - .3 * (1 - z / h * .75), y, z], [x + .3 * (1 - (z + .8) / h * .75), y, z + .8], "tower2"); e += ln([x - .9, y, h - .3], [x + .9, y, h - .3], "tower"); shadow(x - .3, y - .3, .6, .6, 2.4); });
    for (let k = 0; k < 3; k++) { const a = P(...tw[k].slice(0, 2), tw[k][2] - (k ? .3 : 0)), b = P(tw[k + 1][0], tw[k + 1][1], tw[k + 1][2] - .3); e += `<path class="hv" d="M${f(a[0])} ${f(a[1])}Q${f((a[0] + b[0]) / 2)} ${f((a[1] + b[1]) / 2 + 16)} ${f(b[0])} ${f(b[1])}"/>`; }
    e += box(29.35, 6.7, 0, .5, .4, .55, "conc", { brick: false });
    // traffic on the Panamericana
    const veh = (x, y, cls, len, hgt) => box(x, y, .02, .5, len, hgt, cls, { brick: false, shadow: false });
    const A = P(31.5, 18.6, 0), B = P(31.5, -1.5, 0);
    e += `<g class="carN">${veh(31.33, 17.2, "combi", 1.0, .55)}${box(31.33, 17.2, .3, .5, 1.0, .08, "stripe", { brick: false, shadow: false })}</g>`;
    e += `<g class="carN c2">${veh(31.33, 17.2, "truck", .45, .55)}${veh(31.33, 17.7, "cargo", 1.3, .7)}</g>`;
    e += `<g class="carS">${veh(32.17, -1.4, "car", .75, .38)}</g>`;
    if (opts.mundo) { // más tráfico en el mundo: tráileres y autos en ambos sentidos
      e += `<g class="carN" style="animation-delay:-3s">${veh(31.33, 17.2, "car", .75, .38)}</g>`;
      e += `<g class="carN" style="animation-delay:-12s">${veh(31.33, 17.2, "truck", .45, .55)}${veh(31.33, 17.7, "cargo", 1.6, .75)}</g>`;
      e += `<g class="carS" style="animation-delay:-9s">${veh(32.17, -2.85, "cargo", 1.6, .75)}${veh(32.17, -1.2, "truck", .45, .55)}</g>`;
      e += `<g class="carS" style="animation-delay:-1s">${veh(32.17, -1.4, "combi", 1.0, .55)}${box(32.17, -1.4, .3, .5, 1.0, .08, "stripe", { brick: false, shadow: false })}</g>`;
    }
    e += `<style>@keyframes carN{0%{transform:translate(0,0);opacity:0}4%,92%{opacity:1}100%{transform:translate(${f(B[0] - A[0])}px,${f(B[1] - A[1])}px);opacity:0}}@keyframes carS{0%{transform:translate(0,0);opacity:0}4%,92%{opacity:1}100%{transform:translate(${f(A[0] - B[0])}px,${f(A[1] - B[1])}px);opacity:0}}</style>`;
    e += tree(36.5, 12.6, 1) + tree(41.2, 15.2, .85) + tree(30.2, 12.4, .9);
    return e;
  });
  const pier = east(() => {
    let b = "";
    for (let y = 17.6; y < 27; y += 1.1) b += ln([24.42, y, .45], [24.42, y, -.3], "pilar") + ln([25.0, y, .45], [25.0, y, -.3], "pilar");
    b += box(24.38, 17.0, .4, .66, 10, .08, "wood", { brick: false, shadow: false });
    [19, 22, 25].forEach(y => { b += ln([24.43, y, .48], [24.43, y, 1.35], "lamp"); const [lx, ly] = P(24.43, y, 1.38); b += `<circle class="lampl" cx="${f(lx)}" cy="${f(ly)}" r="1.6"/><circle class="halo" cx="${f(lx)}" cy="${f(ly)}" r="12" fill="url(#gGlow)"/>`; });
    b += person(24.7, 21.2, .48) + person(24.65, 25.6, .48) + person(24.8, 25.9, .48);
    const cab = (x, y, d) => { const [sx, sy] = P(x, y, 0); return `<g class="boatg" style="animation-delay:${d}s"><path class="boat" d="M${f(sx - 16)} ${f(sy - 6)}Q${f(sx - 12)} ${f(sy + 2)} ${f(sx)} ${f(sy + 1.5)}Q${f(sx + 9)} ${f(sy + 1)} ${f(sx + 11)} ${f(sy - 2.5)}Q${f(sx + 2)} ${f(sy - .8)} ${f(sx - 16)} ${f(sy - 6)}Z"/>${person(x + .05, y - .05, .12)}<path class="oar" d="M${f(sx + 3)} ${f(sy - 9)}l7 9"/></g>`; };
    b += cab(15.5, 23.5, -1) + cab(20.5, 26.5, -2.4) + cab(30.5, 22.5, -.7) + cab(36, 25.5, -3);
    return b;
  });
  s += between + east(() => grp("servidores") + grp("obra")) + desert + beach + pier;
  // gulls
  { let g = ""; [[150, 520, 1], [176, 512, .8], [205, 600, 1.1], [232, 590, .9], [760, 262, .9], [784, 252, .7]].forEach(([x, y, k], i) => { g += `<path class="gull" style="animation-delay:${f(-i * 1.3)}s" d="M${x} ${y}q${f(3 * k)} ${f(-3 * k)} ${f(6 * k)} 0q${f(3 * k)} ${f(-3 * k)} ${f(6 * k)} 0"/>`; }); s += `<g class="gulls">${g}</g>`; }

  if (opts.extra) s += opts.extra(root.Ciudadela.K, p);
  // labels
  let labs = "";
  ORDER.forEach(id => {
    const [pos, anchor] = LABEL[id], k = AUD.findIndex(p => p.id === id), st = k >= 0 ? PSTEP(AUD[k], lang, k) : t.steps[id];
    DX = id === "servidores" || id === "obra" ? EX : 0;
    let x, y; if (pos.length === 3) [x, y] = P(...pos); else [x, y] = [pos[0] + DX * U, pos[1] + DX * U / 2];
    if (anchor) { const [ax, ay] = P(...anchor); labs += `<line class="lead" x1="${f(x)}" y1="${f(y + 8)}" x2="${f(ax)}" y2="${f(ay)}"/><circle class="leaddot" cx="${f(ax)}" cy="${f(ay)}" r="2"/>`; }
    labs += `<g class="lab" data-zone="${id}" transform="translate(${f(x)},${f(y)})">${st.lab[0] ? `<text class="cap" text-anchor="middle" y="-8">${esc(st.lab[0])}</text>` : ""}<text class="nm" text-anchor="middle" y="${st.lab[0] ? 9 : 5}">${esc(st.lab[1])}</text></g>`;
  });
  DX = 0;
  s += labs;
  // camera: as the citadel grows east, zoom out around the back corner so the horizon stays put
  if (!opts.mundo) { const k = Math.min(1, 702 / ((28.4 + EX) * U));
    if (k < 1) { // zoom out around the back corner, then slide the city toward the middle of the frame (only down/right, so the hills still meet the land)
      const c = P((CX0 + CXMAX + EX) / 2, (CY0 + CY1) / 2), cx = OX + (c[0] - OX) * k, cy = OY + (c[1] - OY) * k;
      const tx = Math.max(0, 640 - cx), ty = Math.max(0, Math.min(90, 470 - cy));
      s = s.slice(0, sceneStart) + `<g transform="translate(${f(tx)},${f(ty)}) translate(${OX},${OY}) scale(${f3(k)}) translate(${-OX},${-OY})">` + s.slice(sceneStart) + "</g>"; } }

  // title block: name, role, and a caption that follows the highlighted compound
  if (!opts.bare && !opts.mundo) {
    let tb = `<g class="tb" transform="translate(44,64)"><text class="n" y="0">Andreé Vargas</text>`;
    tb += `<rect x="2" y="16" width="232" height="9" fill="url(#netS)"/><rect class="tbband" x="2" y="16" width="232" height="9"/>`;
    tb += `<text class="r" y="52">${esc(t.role)}</text><text class="s" y="74" xml:space="preserve">${esc(t.studies)}</text><text class="s" y="94" xml:space="preserve">${esc(t.place)}</text>`;
    ORDER.forEach((id, i) => {
      const k = AUD.findIndex(p => p.id === id), st = k >= 0 ? PSTEP(AUD[k], lang, k) : t.steps[id], d = ` style="animation-delay:${f(i * STEP)}s"`;
      tb += `<g class="step${i === 0 ? " first" : ""}"${d}><path class="tbdia" d="M4 120l4 -4l4 4l-4 4z"/><text class="tbcap" x="20" y="124">${String(i + 1).padStart(2, "0")} · ${esc(st.cap)}</text><text class="tbname" x="20" y="146">${esc(st.title)}</text></g>`;
    });
    ORDER.forEach((id, i) => { tb += `<rect class="tick" x="${20 + i * 15}" y="158" width="11" height="2.5"/><rect class="tickon${i === 0 ? " first" : ""}" x="${20 + i * 15}" y="158" width="11" height="2.5" style="animation-delay:${f(i * STEP)}s"/>`; });
    s += tb + "</g>";
  }

  const title = lang === "es" ? "Ciudadela de Andreé Vargas" : "Andreé Vargas's citadel";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(title)}"><title>${esc(title)}</title><style>${css}</style>${defs}${s}</svg>`;
}

root.Ciudadela = { build, W: W0, H: H0, K: { P, poly, pl, ln, box, hcyl, shadow, valve, nfpa, mototaxi, U, ZH, topQ, faceL, faceR, cyl, person, dog, tree, torch, tag, onL, onR, pelican, flask, benzene, rotoplas, lights,
  C, audi, CENTER, REGION, ciudadela, classify, getCITY: () => CITY, PROJECTS, setProjects, tiers, kfmt, east, getEX: () => EX, getAUD: () => AUD, NOW, LANGC, ROMAN, PSTEP, STEP, PAL, TXT, STACK, GRAF, esc, wrap, f, rng, sceneCSS, sceneDefs, setLang: l => { LANG = l; }, shReset: () => { SH = []; }, shTake: () => SH.join("") } };
if (typeof module !== "undefined") module.exports = root.Ciudadela;
})(typeof window !== "undefined" ? window : globalThis);
