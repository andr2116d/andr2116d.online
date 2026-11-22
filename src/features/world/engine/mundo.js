/* Arma el mundo completo (ciudadela, mina, planta y reactores) y calcula su geometría:
   dónde va cada marca, el encuadre de cada paso del recorrido y el contorno del terreno.
   Todo se resuelve al generar los recursos; el navegador solo recibe el resultado. */
import { Ciudadela } from "./ciudadela.js";
import { Distritos } from "./distritos.js";
import { Vida } from "./vida.js";

const K = Ciudadela.K;

export const ANCHO = 2300;
export const ALTO = 1300;
/** Zona que se pinta en el mapa de bits, con margen alrededor del lienzo. */
export const RB = [-700, -450, ANCHO + 1400, ALTO + 900];

/* Paleta de día más cálida: tarde en la costa de Trujillo */
Object.assign(K.PAL.light, {
  sky1: "#BFD3D8", sky2: "#F3DFC0", hill1: "#D6BB93", hill2: "#C6A47A", cloud: "#FBF6EC",
  sand: "#E6CC9E", beach: "#F0DDB7", floor: "#E9D5AF", gravel: "#DBC59D", pad: "#DED5C4", path: "#EFDEBD",
  at: "#DDB683", al: "#C69464", ar: "#9F7047", at2: "#E5C291", basel: "#B28B5D", baser: "#916D46",
  sea: "#3F8D8C", sea2: "#86BDB4", seaD: "#2C6B6D", foam: "#F8F3E8", sh: "rgba(70,40,15,.26)",
});
Object.assign(K.PAL.dark, { sh: "rgba(0,0,0,.3)" });

/**
 * Proyectos en el orden del sitio. `loc` define el tamaño de cada ciudadela (líneas de código
 * del repositorio); `short` es el nombre corto en el mapa.
 */
export function prepararProyectos(proyectos) {
  K.setProjects(proyectos.map((p) => ({ id: p.slug, name: p.name, short: p.short, kind: p.kind || "auto", loc: p.loc, stack: p.stack, es: p.resumen })));
}

/** SVG del mundo para un tema ("light" o "dark"), con las piezas que se mueven incluidas. */
export function construirMundo(tema) {
  let svg = Ciudadela.build("es", tema, { mundo: true, realista: true, ancho: ANCHO, alto: ALTO, wx: 64, extra: (k) => Distritos.dibujar(k, tema) });
  svg = svg.replace("</style>", Distritos.css(tema) + "</style>");
  return { svg, vida: Vida.svg(K), vidaCss: Vida.css(tema) };
}

/* ---------- Geometría ---------- */
const redondo = (n) => Math.round(n * 10) / 10;
const enPantalla = (x, y, z, este) => {
  let q;
  if (este) K.east(() => { q = K.P(x, y, z); });
  else q = K.P(x, y, z);
  return q.map(redondo);
};

function caja([x0, y0, x1, y1, alto = 2], este) {
  const ps = [];
  [[x0, y0], [x1, y0], [x0, y1], [x1, y1]].forEach(([x, y]) => { ps.push(enPantalla(x, y, 0, este)); ps.push(enPantalla(x, y, alto, este)); });
  const xs = ps.map((p) => p[0]), ys = ps.map((p) => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)].map(redondo);
}
const union = (cajas) => {
  const x0 = Math.min(...cajas.map((b) => b[0])), y0 = Math.min(...cajas.map((b) => b[1]));
  return [x0, y0, Math.max(...cajas.map((b) => b[0] + b[2])) - x0, Math.max(...cajas.map((b) => b[1] + b[3])) - y0].map(redondo);
};
const ESTE = new Set(["servidores", "obra"]);
const zona = (id, alto = 2.6) => { const r = K.REGION[id]; return caja([r[0], r[1], r[2], r[3], alto], ESTE.has(id)); };
const centro = (id, z) => { const r = K.REGION[id]; return enPantalla((r[0] + r[2]) / 2, (r[1] + r[3]) / 2, z, ESTE.has(id)); };

/**
 * Encuadres en coordenadas del SVG [x, y, ancho, alto], antes del margen que agrega cada paso,
 * y posición de cada marca. `slugs` sigue el orden de los proyectos.
 */
export function geometria(slugs) {
  const panorama = union([caja([0, 0, 22, 17.5, 3]), caja([22, -1.5, 59, 15, 4], true)]);
  const camaras = {
    inicio: panorama,
    contacto: panorama,
    obra: zona("obra"),
    stack: caja([31, 4, 56, 15, 2.5], true),
    sala: caja([28.6, 6.6, 48.2, 14.6, 1.8], true),
    "sobre-mi": zona("nikan"),
    quimica: zona("reactores"),
    sistemas: zona("servidores"),
    todo: [40, 140, 2220, 1060],
    "todo-movil": [260, 300, 1150, 760],
  };
  slugs.forEach((s) => (camaras[s] = zona(s)));

  const marcas = {
    obra: centro("obra", 2.6),
    "d-ciudad": centro(slugs[2], 4.2),
    "d-planta": enPantalla(42.5, 11.3, 3.6, true),
    "d-sala": enPantalla(47.0, 14.0, 1.2, true),
    "d-quimica": centro("reactores", 3.4),
    "d-sistemas": centro("servidores", 3),
    "d-nikan": centro("nikan", 3),
    "d-mina": enPantalla(55.4, 2.6, 6, true),
  };
  slugs.forEach((s) => (marcas[s] = centro(s, 3.2)));

  const wx = 60 + K.getEX() * 1.6;
  const terreno = [[0.5, 0.5], [wx, 0.5], [wx, 19.5], [0.5, 19.5]].map(([x, y]) => enPantalla(x, y, 0, false));

  return { ancho: ANCHO, alto: ALTO, rb: RB, camaras, marcas, terreno };
}
