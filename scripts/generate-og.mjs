// Renders the 1200×630 Open Graph images into public/og/{es,en}/ over the home map.
// Data comes from the project collection, so re-run after editing content or the map:
//   node scripts/generate-og.mjs
import { chromium } from "@playwright/test";
import { mkdir, readFile, readdir } from "node:fs/promises";
import { join } from "node:path";
import { trefoilSvg } from "../src/shared/brand/trefoil.ts";

const MARK = trefoilSvg({ size: 64 });

const OUT = "public/og";
const NAME = "Johel Andreé Vargas Villanueva";
const DOMAIN = "andr2116d.online";

const b64 = async (path) => (await readFile(path)).toString("base64");
const sans = await b64("src/assets/fonts/figtree/figtree-latin.woff2");
const serif = await b64(
  "src/assets/fonts/dm-serif/dm-serif-display-latin.woff2",
);
// The painted map of the home (scripts/generate-world.mjs) is the background
const world = JSON.parse(
  await readFile("src/features/world/world.manifest.json", "utf8"),
);
const smallest = String(Math.min(...world.anchos));
const map = await b64(`public${world.recursos.light.bits[smallest]}`);

const base = {
  es: {
    home: {
      kicker: "Ingeniería Química × Sistemas e IA",
      title: NAME,
      subtitle: "La curiosidad hecha código.",
    },
    cv: {
      kicker: "Perfil curricular",
      title: NAME,
      subtitle: "Formación, proyectos y tecnologías.",
    },
  },
  en: {
    home: {
      kicker: "Chemical Engineering × Systems & AI",
      title: NAME,
      subtitle: "Curiosity, written in code.",
    },
    cv: {
      kicker: "Résumé",
      title: NAME,
      subtitle: "Education, projects and technologies.",
    },
  },
};

const projectsDir = "src/content/projects";
const projects = await Promise.all(
  (await readdir(projectsDir))
    .filter((file) => file.endsWith(".json"))
    .map(async (file) => ({
      slug: file.replace(/\.json$/, ""),
      ...JSON.parse(await readFile(join(projectsDir, file), "utf8")),
    })),
);

const escape = (value) =>
  String(value).replace(
    /[&<>"]/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c],
  );

function template({ kicker, title, subtitle, tag }) {
  return `<!doctype html><html><head><meta charset="utf-8"><style>
  @font-face { font-family: Figtree; src: url(data:font/woff2;base64,${sans}) format("woff2"); font-weight: 300 900; }
  @font-face { font-family: "DM Serif Display"; src: url(data:font/woff2;base64,${serif}) format("woff2"); }
  * { margin: 0; box-sizing: border-box; }
  body { position: relative; width: 1200px; height: 630px; overflow: hidden; font-family: Figtree, sans-serif; color: #24190f; background: #bfd3d8; }
  .map { position: absolute; left: 0; top: -200px; width: 1900px; }
  .shade { position: absolute; inset: 0; background: linear-gradient(90deg, rgba(36,25,15,.28), transparent 55%), radial-gradient(ellipse 120% 90% at 60% 45%, transparent 55%, rgba(60,35,10,.3)); }
  .card { position: absolute; left: 56px; top: 56px; bottom: 56px; width: 640px; display: flex; flex-direction: column; justify-content: space-between;
    padding: 48px 52px; border-radius: 22px; background: #fffaf2; box-shadow: 0 30px 70px -30px rgba(60,35,10,.6); }
  .top { display: flex; align-items: center; gap: 14px; font-size: 24px; font-weight: 800; color: #9e3d27; }
  .tag { padding: 3px 12px; border-radius: 999px; background: #f3dccf; }
  h1 { font-family: "DM Serif Display", serif; font-weight: 400; font-size: ${title.length > 22 ? 64 : 84}px; line-height: .98; letter-spacing: -.01em; }
  p { margin-top: 18px; font-size: 30px; font-weight: 600; line-height: 1.25; color: #574535; }
  .foot { display: flex; align-items: center; justify-content: space-between; font-size: 22px; font-weight: 700; color: #574535; }
  .brand { display: flex; align-items: center; gap: 12px; color: #24190f; }
  .mark, .mark svg { width: 44px; height: 44px; display: block; }
  </style></head><body>
  <img class="map" src="data:image/webp;base64,${map}" alt="">
  <div class="shade"></div>
  <div class="card">
    <div class="top">${tag ? `<span class="tag">${escape(tag)}</span>` : ""}<span>${escape(kicker)}</span></div>
    <div><h1>${escape(title)}</h1><p>${escape(subtitle)}</p></div>
    <div class="foot"><span class="brand"><span class="mark">${MARK}</span>andr2116d</span><span>${DOMAIN}</span></div>
  </div></body></html>`;
}

const jobs = [];
for (const lang of ["es", "en"]) {
  jobs.push({ file: `${lang}/home.png`, ...base[lang].home });
  jobs.push({ file: `${lang}/cv.png`, ...base[lang].cv });
  for (const project of projects) {
    jobs.push({
      file: `${lang}/${project.slug}.png`,
      kicker: project[lang].kind,
      title: project.name,
      subtitle: project[lang].tagline,
      tag: `P-${String(project.order).padStart(2, "0")}`,
    });
  }
}

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const lang of ["es", "en"])
  await mkdir(join(OUT, lang), { recursive: true });
for (const job of jobs) {
  await page.setContent(template(job), { waitUntil: "load" });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: join(OUT, job.file), type: "png" });
}
await browser.close();
console.log(`${jobs.length} Open Graph images written to ${OUT}/`);
