/**
 * The map behind the tour. Three layers live in a shadow root so the generator's
 * short class names never meet the page styles:
 *  - a canvas with the painted map, which the camera moves with a CSS transform (GPU only);
 *  - the moving pieces (traffic, waves, bubbles…) in a small SVG that follows the same transform;
 *  - on large screens, the crisp SVG map, shown only while the camera is still.
 * Styles arrive as constructed stylesheets, which the site's CSP allows (it blocks inline ones),
 * and the canvas is never a Largest Contentful Paint candidate, so the hero text stays the LCP.
 */
import { manifest, type Theme, type View } from "../manifest";

export type { Theme, View };

const RB = manifest.rb;
const NS = "http://www.w3.org/2000/svg";

const HOST_CSS = `
  :host { position: absolute; inset: 0; overflow: hidden; contain: strict; }
  canvas, svg { position: absolute; left: 0; top: 0; display: block; }
  canvas { transform-origin: 0 0; will-change: transform; opacity: 0; transition: opacity .6s ease; }
  canvas.listo { opacity: 1; }
  svg.vida { transform-origin: 0 0; overflow: visible; pointer-events: none; }
  svg.mapa { inset: 0; width: 100%; height: 100%; visibility: hidden; }
  :host(.nitido) svg.mapa { visibility: visible; }
  :host(.nitido) canvas { visibility: hidden; }
  :host(.pausa) svg.vida * { animation-play-state: paused !important; }
  svg.mapa *, svg.mapa *::before, svg.mapa *::after { animation: none !important; transition: none !important; }
  svg.mapa .zone, svg.mapa .zona-extra { cursor: pointer; }
  svg.mapa .zone .hl { opacity: 0; }
  svg.mapa .zone.activa .hl { opacity: 1; fill-opacity: .2; }
  svg.mapa .zona-extra.activa { filter: drop-shadow(0 0 2px #f2b54c) drop-shadow(0 0 6px rgb(242 181 76 / .65)); }
  @media (prefers-reduced-motion: reduce) { svg.vida * { animation: none !important; } }
`;

/** Large screens with a precise pointer get the crisp SVG when the camera rests. */
const wantsCrisp = () =>
  matchMedia("(min-width: 64rem) and (pointer: fine)").matches;

export class Stage {
  readonly host: HTMLElement;
  private root: ShadowRoot;
  private canvas: HTMLCanvasElement;
  private life: SVGSVGElement;
  private map: SVGSVGElement | null = null;
  private scale = 1;
  private moving = false;
  private theme: Theme | null = null;
  private version = 0;
  private hostSheet = new CSSStyleSheet();
  view: View = [0, 0, manifest.ancho, manifest.alto];
  ready = false;
  /** Called after the bitmap of a theme is painted (the minimap redraws from it). */
  onPaint: () => void = () => {};

  constructor(host: HTMLElement) {
    this.host = host;
    this.root = host.attachShadow({ mode: "open" });
    this.hostSheet.replaceSync(HOST_CSS);
    this.root.adoptedStyleSheets = [this.hostSheet];
    this.canvas = document.createElement("canvas");
    this.life = document.createElementNS(NS, "svg");
    this.life.setAttribute("class", "vida");
    this.life.setAttribute("viewBox", RB.join(" "));
    this.life.setAttribute("width", String(RB[2]));
    this.life.setAttribute("height", String(RB[3]));
    this.root.append(this.canvas, this.life);
  }

  get bitmap(): HTMLCanvasElement {
    return this.canvas;
  }
  get bitmapScale(): number {
    return this.scale;
  }

  /** Loads (or switches to) a theme: bitmap first, then the moving layer, then the crisp map. */
  async load(theme: Theme): Promise<void> {
    if (theme === this.theme) return;
    this.theme = theme;
    const version = ++this.version;
    const assets = manifest.recursos[theme];
    const widths = Object.keys(assets.bits)
      .map(Number)
      .sort((a, b) => a - b);
    // the smaller bitmap is enough unless the screen is large and dense
    const need =
      Math.max(innerWidth, innerHeight) * Math.min(devicePixelRatio || 1, 2);
    const width =
      (need > 2000 && wantsCrisp() ? widths.at(-1) : widths[0]) ?? RB[2];
    const bitmapUrl = assets.bits[String(width)];
    if (!bitmapUrl) return;

    const [blob, css, life] = await Promise.all([
      fetch(bitmapUrl).then((r) => r.blob()),
      fetch(assets.css).then((r) => r.text()),
      fetch(assets.vida).then((r) => r.text()),
    ]);
    if (version !== this.version) return;
    const image = await createImageBitmap(blob);
    if (version !== this.version) return;

    this.scale = width / RB[2];
    this.canvas.width = image.width;
    this.canvas.height = image.height;
    this.canvas.getContext("2d", { alpha: false })?.drawImage(image, 0, 0);
    image.close();

    const sheet = new CSSStyleSheet();
    sheet.replaceSync(css);
    this.root.adoptedStyleSheets = [sheet, this.hostSheet];
    this.life.innerHTML = life;
    if (this.map) {
      this.map.remove();
      this.map = null;
      this.host.classList.remove("nitido");
    }
    this.ready = true;
    this.canvas.classList.add("listo");
    this.apply(this.view);
    this.onPaint();

    if (wantsCrisp()) this.loadCrisp(assets.mapa, version);
  }

  private loadCrisp(url: string, version: number) {
    const idle =
      window.requestIdleCallback ?? ((fn: () => void) => setTimeout(fn, 600));
    idle(async () => {
      const text = await fetch(url).then((r) => r.text());
      if (version !== this.version) return;
      const box = document.createElement("template");
      box.innerHTML = text;
      const svg = box.content.querySelector("svg");
      if (!svg) return;
      svg.setAttribute("preserveAspectRatio", "xMidYMid slice");
      this.map = svg;
      this.root.insertBefore(svg, this.life);
      this.apply(this.view);
      this.highlightAgain();
    });
  }

  /** Marks the camera as moving: the crisp map hides and the bitmap carries the motion. */
  begin() {
    if (this.moving) return;
    this.moving = true;
    this.host.classList.remove("nitido");
  }

  /** The camera stopped: the crisp map takes over at the current view. */
  settle() {
    this.moving = false;
    this.apply(this.view);
  }

  apply(v: View) {
    this.view = v;
    const W = this.host.clientWidth,
      H = this.host.clientHeight;
    if (!W || !H) return;
    const k = Math.max(W / v[2], H / v[3]);
    const x = (W - v[2] * k) / 2 + (RB[0] - v[0]) * k;
    const y = (H - v[3] * k) / 2 + (RB[1] - v[1]) * k;
    const t = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${k.toFixed(5)})`;
    this.canvas.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) scale(${(k / this.scale).toFixed(5)})`;
    this.life.style.transform = t;
    if (this.map && !this.moving) {
      this.map.setAttribute("viewBox", v.map((n) => n.toFixed(1)).join(" "));
      this.host.classList.add("nitido");
    }
  }

  /** Projects an SVG point to screen pixels for the current (or given) view. */
  toScreen(
    [sx, sy]: readonly [number, number],
    v: View = this.view,
  ): [number, number] {
    const W = this.host.clientWidth,
      H = this.host.clientHeight;
    const k = Math.max(W / v[2], H / v[3]);
    return [
      (sx - v[0]) * k + (W - v[2] * k) / 2,
      (sy - v[1]) * k + (H - v[3] * k) / 2,
    ];
  }

  private lit: { zone?: string | undefined; extra?: string[] | undefined } = {};
  /** Highlights a citadel or plant district on the crisp map. */
  highlight(zone?: string, extra?: string[]) {
    this.lit = { zone, extra };
    this.highlightAgain();
  }
  private highlightAgain() {
    if (!this.map) return;
    this.map
      .querySelectorAll(".activa")
      .forEach((e) => e.classList.remove("activa"));
    const { zone, extra } = this.lit;
    if (zone)
      this.map
        .querySelectorAll(`.zone[data-zone="${zone}"]`)
        .forEach((e) => e.classList.add("activa"));
    (extra ?? []).forEach((z) =>
      this.map
        ?.querySelectorAll(`.zona-extra[data-zona="${z}"]`)
        .forEach((e) => e.classList.add("activa")),
    );
  }

  /** Zone id under a screen point, when the crisp map is shown. */
  zoneAt(x: number, y: number): string | null {
    if (!this.map || !this.host.classList.contains("nitido")) return null;
    const el = this.root.elementFromPoint(x, y);
    const z = el?.closest<SVGElement>("[data-zone],[data-zona]");
    return z ? (z.dataset.zone ?? z.dataset.zona ?? null) : null;
  }

  /** Pauses the moving layer while the map is covered (e.g. the stack table). */
  pause(on: boolean) {
    this.host.classList.toggle("pausa", on);
  }
}
