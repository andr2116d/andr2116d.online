/**
 * Home entry point. The tour (cards, steps, markers) starts at once; the map loads after
 * the page has loaded and the browser is idle, so it never competes with the first paint.
 * Exploration and the control-room panel are separate chunks loaded on demand.
 */
import { Camera } from "./camera";
import { Markers } from "./markers";
import { Stage } from "./stage";
import { Tour, resolvedTheme } from "./tour";

const host = document.getElementById("mundo");
const layer = document.getElementById("marcas");
const supported =
  "adoptedStyleSheets" in Document.prototype && "createImageBitmap" in window;

if (host && layer && supported) {
  document.documentElement.classList.add("mundo-activo");
  const stage = new Stage(host);
  const camera = new Camera(stage);
  const markers = new Markers(layer, stage);
  camera.watch((v) => markers.place(v));
  const tour = new Tour(camera, markers, stage);

  const idle = (fn: () => void) =>
    "requestIdleCallback" in window
      ? requestIdleCallback(fn, { timeout: 1500 })
      : setTimeout(fn, 200);
  const load = () => stage.load(resolvedTheme());
  if (document.readyState === "complete") idle(load);
  else addEventListener("load", () => idle(load), { once: true });

  new MutationObserver(load).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-theme"],
  });
  matchMedia("(prefers-color-scheme: dark)").addEventListener("change", load);

  let explorer: { toggle: () => void } | null = null;
  for (const button of document.querySelectorAll<HTMLButtonElement>(
    "[data-explorar]",
  )) {
    button.addEventListener("click", async () => {
      explorer ??= (await import("./explore")).createExplorer(tour);
      explorer.toggle();
    });
  }

  const panel = document.querySelector<HTMLElement>("[data-hmi]");
  if (panel) {
    const near = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        near.disconnect();
        import("./hmi").then((m) => m.startPanel(panel));
      },
      { rootMargin: "100% 0px" },
    );
    near.observe(panel);
  }
}
