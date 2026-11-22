// Genera los recursos del mapa de la portada en public/mundo/ y su manifiesto:
//   node scripts/generate-world.mjs
// Ejecutar tras cambiar el motor del mundo (src/features/world/engine/) o los proyectos.
//
// Por cada tema (light y dark) produce:
//   - mapa.svg  el mundo estático, nítido, para cuando la cámara está quieta;
//   - vida.svg  las piezas que se mueven (tráfico, olas, burbujas, señales…), en una capa aparte;
//   - mundo.css los estilos de ambos. Los atributos style se convierten en clases para
//               cumplir la CSP del sitio, que no admite estilos en línea;
//   - mapa-<ancho>.webp el mapa pintado, que la cámara mueve con la GPU.
// Los nombres llevan un hash del contenido, así se pueden cachear para siempre.
import { chromium } from "@playwright/test";
import sharp from "sharp";
import { createHash } from "node:crypto";
import { mkdir, readFile, readdir, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";
import {
  RB,
  construirMundo,
  geometria,
  prepararProyectos,
} from "../src/features/world/engine/mundo.js";

const OUT = "public/mundo";
const MANIFEST = "src/features/world/world.manifest.json";
/** Anchos del mapa de bits: escritorio y pantallas pequeñas. */
const ANCHOS = [RB[2], Math.round(RB[2] * 0.6)];

/** Piezas que se mueven solas: salen del mapa estático y van a la capa de vida. */
const VIVOS =
  ".vivo, .wave, .steam, .flame, .led, .ripple, .hoist, .cable, .boatg, .bub, .bulb, .pkt, .mist, .gull, .vform, .flow, .cursor, .beacon, .carN, .carS";
/** Rótulos y elementos del generador que la portada no usa. */
const OCULTOS = ".lab, .lead, .leaddot, .step, .tick, .tickon, .tb, title";

const dir = "src/content/projects";
const proyectos = (
  await Promise.all(
    (await readdir(dir))
      .filter((f) => f.endsWith(".json"))
      .map(async (f) => ({
        slug: f.replace(/\.json$/, ""),
        ...JSON.parse(await readFile(join(dir, f), "utf8")),
      })),
  )
).sort((a, b) => a.order - b.order);

prepararProyectos(
  proyectos.map((p) => ({
    slug: p.slug,
    name: p.name,
    short: p.world.short,
    kind: p.world.kind,
    loc: p.world.loc,
    stack: p.stack,
    resumen: p.es.summary,
  })),
);
const geo = geometria(proyectos.map((p) => p.slug));

const hash = (data) =>
  createHash("sha256").update(data).digest("hex").slice(0, 10);
async function guardar(nombre, ext, data) {
  const archivo = `${nombre}.${hash(data)}.${ext}`;
  await writeFile(join(OUT, archivo), data);
  return `/mundo/${archivo}`;
}

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });

const browser = await chromium.launch();
const recursos = {};

for (const tema of ["light", "dark"]) {
  const { svg, vida, vidaCss } = construirMundo(tema);
  const raiz = svg.replace(
    /width="\d+" height="\d+" viewBox="0 0 \d+ \d+"/,
    `width="${RB[2]}" height="${RB[3]}" viewBox="${RB.join(" ")}"`,
  );
  const page = await browser.newPage({
    viewport: { width: RB[2], height: RB[3] },
  });
  await page.setContent(
    `<!doctype html><html><head><style>html,body{margin:0}svg{display:block}*{animation:none!important;transition:none!important}</style></head><body>${raiz}</body></html>`,
  );

  // 1. Separa lo que se mueve y quita lo que no se usa
  const vidaClonada = await page.evaluate(
    ({ VIVOS, OCULTOS }) => {
      const svg = document.querySelector("svg");
      svg.querySelectorAll(OCULTOS).forEach((n) => n.remove());
      const inv = svg.getScreenCTM().inverse();
      let salida = "";
      [...svg.querySelectorAll(VIVOS)]
        .filter((n) => !n.parentElement.closest(VIVOS))
        .forEach((n) => {
          const m = inv.multiply(n.parentElement.getScreenCTM());
          const identidad =
            Math.abs(m.a - 1) +
              Math.abs(m.b) +
              Math.abs(m.c) +
              Math.abs(m.d - 1) +
              Math.abs(m.e) +
              Math.abs(m.f) <
            1e-6;
          const r = (v) => Math.round(v * 1000) / 1000;
          salida += identidad
            ? n.outerHTML
            : `<g transform="matrix(${[m.a, m.b, m.c, m.d, m.e, m.f].map(r).join(" ")})">${n.outerHTML}</g>`;
          n.remove();
        });
      return salida;
    },
    { VIVOS, OCULTOS },
  );

  // 2. Mapa de bits del mundo estático
  await page.evaluate(() => document.fonts.ready);
  const png = await page.screenshot({ type: "png" });
  const mapas = {};
  for (const ancho of ANCHOS) {
    const webp = await sharp(png)
      .resize({ width: ancho })
      .webp({ quality: 82, effort: 6 })
      .toBuffer();
    mapas[ancho] = await guardar(`mapa-${tema}-${ancho}`, "webp", webp);
  }

  // 3. Estilos fuera del marcado: <style> a un CSS y atributos style a clases
  const salida = await page.evaluate(
    ({ vidaClonada, vida }) => {
      const svg = document.querySelector("svg");
      const css = [...svg.querySelectorAll("style")]
        .map((s) => {
          const t = s.textContent;
          s.remove();
          return t;
        })
        .join("\n");
      const capa = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "svg",
      );
      capa.innerHTML = vidaClonada + vida;
      capa.querySelectorAll("style").forEach((s) => s.remove());
      const clases = new Map();
      for (const el of [
        ...svg.querySelectorAll("[style]"),
        ...capa.querySelectorAll("[style]"),
      ]) {
        const v = el.getAttribute("style").trim().replace(/;$/, "");
        let c = clases.get(v);
        if (!c) {
          c = "s" + clases.size.toString(36);
          clases.set(v, c);
        }
        el.removeAttribute("style");
        el.classList.add(c);
      }
      const extra = [...clases]
        .map(
          ([v, c]) =>
            `.${c}{${v
              .split(";")
              .map((d) => d.trim())
              .filter(Boolean)
              .map((d) => d + " !important")
              .join(";")}}`,
        )
        .join("");
      svg.removeAttribute("role");
      svg.removeAttribute("aria-label");
      svg.setAttribute("class", "mapa");
      svg.setAttribute("aria-hidden", "true");
      return {
        mapa: svg.outerHTML,
        vida: capa.innerHTML,
        css: css + "\n" + extra,
      };
    },
    { vidaClonada, vida },
  );
  await page.close();

  recursos[tema] = {
    mapa: await guardar(`mapa-${tema}`, "svg", salida.mapa),
    vida: await guardar(`vida-${tema}`, "svg", salida.vida),
    css: await guardar(`mundo-${tema}`, "css", salida.css + "\n" + vidaCss),
    bits: mapas,
  };
  const kb = (s) => (Buffer.byteLength(s) / 1024).toFixed(0) + " KB";
  console.log(
    `${tema}: mapa ${kb(salida.mapa)}, vida ${kb(salida.vida)}, css ${kb(salida.css)}`,
  );
}

await browser.close();
await writeFile(
  MANIFEST,
  JSON.stringify({ ...geo, recursos, anchos: ANCHOS }, null, 2) + "\n",
);
console.log(`Manifiesto en ${MANIFEST}`);
