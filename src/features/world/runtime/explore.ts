/**
 * Free exploration of the map, loaded the first time it is opened. The camera is a
 * centre (x, y) in map units and a scale s in pixels per unit: drag with inertia,
 * zoom towards the pointer, pinch and two-finger pan, double click, keyboard, a minimap
 * and a card for each place. The centre never leaves the land.
 */
import { manifest, type Point, type View } from "../manifest";
import { frame, isNarrow, reducedMotion } from "./camera";
import type { Tour } from "./tour";

interface Cam {
  x: number;
  y: number;
  s: number;
}

/** Sides of the land, as pairs of corners. */
const SIDES = manifest.terreno.map((p, i, all): [Point, Point] => [
  p,
  all[(i + 1) % all.length] ?? p,
]);
const between = (v: number, a: number, b: number) =>
  Math.min(b, Math.max(a, v));

/** Nearest point of the land parallelogram (convex, clockwise on screen). */
function onLand(x: number, y: number): Point {
  const outside = SIDES.some(
    ([[ax, ay], [bx, by]]) => (bx - ax) * (y - ay) - (by - ay) * (x - ax) < 0,
  );
  if (!outside) return [x, y];
  let best: Point = [x, y],
    d = Infinity;
  for (const [[ax, ay], [bx, by]] of SIDES) {
    const L = (bx - ax) ** 2 + (by - ay) ** 2;
    const t = between(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / L, 0, 1);
    const q: Point = [ax + (bx - ax) * t, ay + (by - ay) * t];
    const dq = Math.hypot(q[0] - x, q[1] - y);
    if (dq < d) [d, best] = [dq, q];
  }
  return best;
}

export function createExplorer(tour: Tour) {
  const { camera, stage, markers } = tour;
  const root = document.documentElement;
  const panel = document.getElementById("explora") as HTMLElement;
  const card = document.getElementById("ficha") as HTMLElement;
  const cardBody = card.querySelector(".ficha__cuerpo") as HTMLElement;
  const help = document.getElementById("explora-ayuda") as HTMLElement;
  const mini = document.getElementById("minimapa") as HTMLElement;
  const miniCanvas = mini.querySelector("canvas") as HTMLCanvasElement;
  const miniView = mini.querySelector(".minimapa__vista") as HTMLElement;
  const toggles = [
    ...document.querySelectorAll<HTMLButtonElement>("[data-explorar]"),
  ];
  const W = () => stage.host.clientWidth,
    H = () => stage.host.clientHeight;

  const camOf = (v: View): Cam => ({
    x: v[0] + v[2] / 2,
    y: v[1] + v[3] / 2,
    s: Math.max(W() / v[2], H() / v[3]),
  });
  const viewOf = (c: Cam): View => [
    c.x - W() / (2 * c.s),
    c.y - H() / (2 * c.s),
    W() / c.s,
    H() / c.s,
  ];
  const sMin = () =>
    isNarrow()
      ? W() / 1300
      : Math.min(W() / (manifest.ancho + 300), H() / (manifest.alto + 100));
  const sMax = () => (isNarrow() ? 2.6 : 3.4);
  const limit = (c: Cam): Cam => {
    const [x, y] = onLand(c.x, c.y);
    return { s: between(c.s, sMin(), sMax()), x, y };
  };
  const overview = (): View =>
    frame(
      { camera: isNarrow() ? "todo-movil" : "todo" },
      { x: 0, y: 0.08, w: 1, h: 0.92 },
    );

  let goal: Cam | null = null;
  let vel = { x: 0, y: 0 };
  let loop = 0;
  let moved = false;
  let helpTimer = 0;

  const showCam = (c: Cam, moving = true) => {
    camera.target = viewOf(c);
    camera.show(viewOf(c), moving);
    drawMiniView();
  };

  /** Eases the camera towards the goal and applies inertia after a drag. */
  function tick() {
    loop = 0;
    if (!goal) return;
    if (vel.x || vel.y) {
      goal = { ...goal, x: goal.x + vel.x, y: goal.y + vel.y };
      vel = { x: vel.x * 0.88, y: vel.y * 0.88 };
      if (Math.hypot(vel.x, vel.y) * goal.s < 0.25) vel = { x: 0, y: 0 };
    }
    goal = limit(goal);
    const c = camOf(camera.view),
      t = 0.2;
    let n: Cam = {
      s: Math.exp(Math.log(c.s) + (Math.log(goal.s) - Math.log(c.s)) * t),
      x: c.x + (goal.x - c.x) * t,
      y: c.y + (goal.y - c.y) * t,
    };
    const done =
      !vel.x &&
      !vel.y &&
      Math.abs(n.s / goal.s - 1) < 0.002 &&
      Math.hypot(n.x - goal.x, n.y - goal.y) * n.s < 0.4;
    if (done) n = goal;
    showCam(n, !done);
    if (!done) loop = requestAnimationFrame(tick);
  }
  function animate() {
    camera.stop();
    if (reducedMotion() && goal) {
      goal = limit(goal);
      vel = { x: 0, y: 0 };
      showCam(goal, false);
      return;
    }
    if (!loop) loop = requestAnimationFrame(tick);
  }
  function halt() {
    cancelAnimationFrame(loop);
    loop = 0;
    camera.stop();
  }

  /** Zoom that keeps the map point under the pointer in place. */
  function zoomAt(f: number, px = W() / 2, py = H() / 2) {
    const b = goal ?? camOf(camera.view),
      s2 = between(b.s * f, sMin(), sMax());
    const X = b.x + (px - W() / 2) / b.s,
      Y = b.y + (py - H() / 2) / b.s;
    goal = { s: s2, x: X - (px - W() / 2) / s2, y: Y - (py - H() / 2) / s2 };
    vel = { x: 0, y: 0 };
    animate();
  }
  function pan(dx: number, dy: number, smooth = true) {
    const b = goal ?? camOf(camera.view);
    goal = limit({ ...b, x: b.x + dx / b.s, y: b.y + dy / b.s });
    vel = { x: 0, y: 0 };
    if (smooth) animate();
    else {
      halt();
      showCam(goal, true);
      settleSoon();
    }
  }
  let settleTimer = 0;
  const settleSoon = () => {
    clearTimeout(settleTimer);
    settleTimer = window.setTimeout(
      () => !loop && camera.show(camera.view, false),
      140,
    );
  };
  const flyTo = (v: View, d = 900) => {
    halt();
    goal = null;
    vel = { x: 0, y: 0 };
    camera.fly(v, d);
  };
  const hideHelp = () => help.classList.add("oculta");

  /* ---------- Pointer: one finger or mouse pans, two fingers pinch ---------- */
  const pointers = new Map<number, { x: number; y: number }>();
  let gesture: {
    cam: Cam;
    pts: { x: number; y: number }[];
    hist: { t: number; x: number; y: number }[];
  } | null = null;
  const local = (e: PointerEvent | MouseEvent) => {
    const r = stage.host.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  const startGesture = () => {
    gesture = {
      cam: camOf(camera.view),
      pts: [...pointers.values()].map((p) => ({ ...p })),
      hist: [],
    };
  };

  const onDown = (e: PointerEvent) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    halt();
    goal = null;
    vel = { x: 0, y: 0 };
    pointers.set(e.pointerId, local(e));
    if (pointers.size === 1) moved = false;
    startGesture();
  };
  const onMove = (e: PointerEvent) => {
    if (!pointers.has(e.pointerId) || !gesture) return;
    pointers.set(e.pointerId, local(e));
    const g = gesture;
    const [p0, p1] = [...pointers.values()],
      [q0, q1] = g.pts;
    if (!p0 || !q0) return;
    let c: Cam;
    if (!p1 || !q1) {
      const dx = p0.x - q0.x,
        dy = p0.y - q0.y;
      if (!moved && Math.hypot(dx, dy) < 4) return;
      c = { s: g.cam.s, x: g.cam.x - dx / g.cam.s, y: g.cam.y - dy / g.cam.s };
    } else {
      const m0 = { x: (q0.x + q1.x) / 2, y: (q0.y + q1.y) / 2 };
      const m = { x: (p0.x + p1.x) / 2, y: (p0.y + p1.y) / 2 };
      const d0 = Math.hypot(q0.x - q1.x, q0.y - q1.y) || 1;
      const d = Math.hypot(p0.x - p1.x, p0.y - p1.y);
      const s2 = between((g.cam.s * d) / d0, sMin(), sMax());
      const X = g.cam.x + (m0.x - W() / 2) / g.cam.s,
        Y = g.cam.y + (m0.y - H() / 2) / g.cam.s;
      c = { s: s2, x: X - (m.x - W() / 2) / s2, y: Y - (m.y - H() / 2) / s2 };
    }
    if (!moved) {
      moved = true;
      stage.host.setPointerCapture(e.pointerId);
      stage.host.classList.add("arrastrando");
      hideHelp();
    }
    goal = limit(c);
    const now = performance.now();
    g.hist.push({ t: now, x: goal.x, y: goal.y });
    while (g.hist.length > 2 && now - (g.hist[0]?.t ?? now) > 90)
      g.hist.shift();
    showCam(goal, true);
  };
  const onUp = (e: PointerEvent) => {
    if (!pointers.delete(e.pointerId)) return;
    if (pointers.size) {
      startGesture();
      return;
    }
    stage.host.classList.remove("arrastrando");
    const h = gesture?.hist;
    gesture = null;
    const a = h?.[0],
      b = h?.at(-1);
    if (a && b && a !== b && performance.now() - b.t < 60 && goal) {
      const dt = Math.max(8, b.t - a.t);
      vel = { x: ((b.x - a.x) / dt) * 16.7, y: ((b.y - a.y) / dt) * 16.7 };
      const speed = Math.hypot(vel.x, vel.y) * goal.s,
        cap = 36;
      if (speed > cap)
        vel = { x: (vel.x * cap) / speed, y: (vel.y * cap) / speed };
    }
    if (vel.x || vel.y) animate();
    else if (moved) camera.show(camera.view, false);
  };
  const onClick = (e: MouseEvent) => {
    if (moved) return;
    const zone = stage.zoneAt(e.clientX, e.clientY);
    if (!zone) return;
    for (const ch of tour.chapters)
      for (const s of ch.steps)
        if (s.zones.includes(zone)) return openCard(ch.id, s.id);
  };
  const onDouble = (e: MouseEvent) => {
    const p = local(e);
    zoomAt(e.shiftKey ? 1 / 2 : 2, p.x, p.y);
  };

  /* Wheel zooms; on a trackpad two fingers pan and pinching (ctrl + wheel) zooms. */
  const onWheel = (e: WheelEvent) => {
    if (
      (e.target as Element).closest(
        ".ficha, .explora__barra, .minimapa, .site-header",
      )
    )
      return;
    e.preventDefault();
    hideHelp();
    const r = stage.host.getBoundingClientRect(),
      px = e.clientX - r.left,
      py = e.clientY - r.top;
    const k = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? H() : 1,
      dx = e.deltaX * k,
      dy = e.deltaY * k;
    const wheel =
      e.deltaMode !== 0 ||
      (dx === 0 && Math.abs(dy) >= 40 && Number.isInteger(dy));
    if (e.ctrlKey) zoomAt(Math.exp(-dy * 0.012), px, py);
    else if (wheel) zoomAt(Math.exp(-dy * 0.0022), px, py);
    else pan(dx, dy, false);
  };

  const onKey = (e: KeyboardEvent) => {
    if (
      e.altKey ||
      e.metaKey ||
      e.ctrlKey ||
      (e.target as Element).closest("input, textarea, select")
    )
      return;
    if (e.key === "Escape") {
      if (!card.hidden) closeCard();
      else exit();
      return;
    }
    const step = 140,
      arrows: Record<string, [number, number]> = {
        ArrowLeft: [-step, 0],
        ArrowRight: [step, 0],
        ArrowUp: [0, -step],
        ArrowDown: [0, step],
      };
    const dir = arrows[e.key];
    if (dir) {
      e.preventDefault();
      pan(dir[0], dir[1]);
    } else if (e.key === "+" || e.key === "=") zoomAt(1.5);
    else if (e.key === "-" || e.key === "_") zoomAt(1 / 1.5);
    else if (e.key === "0") flyTo(overview(), 800);
    else return;
    hideHelp();
  };

  /* ---------- Minimap ---------- */
  const MINI: View = [0, 120, manifest.ancho, manifest.alto - 160];
  function drawMini() {
    if (!stage.ready || panel.hidden) return;
    const ratio = Math.min(2, devicePixelRatio || 1),
      w = mini.clientWidth || 220,
      h = Math.round((w * MINI[3]) / MINI[2]);
    miniCanvas.width = w * ratio;
    miniCanvas.height = h * ratio;
    miniCanvas.style.height = `${h}px`;
    const k = stage.bitmapScale,
      rb = manifest.rb;
    miniCanvas
      .getContext("2d")
      ?.drawImage(
        stage.bitmap,
        (MINI[0] - rb[0]) * k,
        (MINI[1] - rb[1]) * k,
        MINI[2] * k,
        MINI[3] * k,
        0,
        0,
        miniCanvas.width,
        miniCanvas.height,
      );
    drawMiniView();
  }
  function drawMiniView() {
    const v = camera.view,
      L = (v[0] - MINI[0]) / MINI[2],
      T = (v[1] - MINI[1]) / MINI[3];
    const a = Math.max(0, L),
      b = Math.max(0, T),
      c = Math.min(1, L + v[2] / MINI[2]),
      d = Math.min(1, T + v[3] / MINI[3]);
    miniView.style.left = `${a * 100}%`;
    miniView.style.top = `${b * 100}%`;
    miniView.style.width = `${Math.max(0, c - a) * 100}%`;
    miniView.style.height = `${Math.max(0, d - b) * 100}%`;
  }
  let onMini = false;
  const miniGo = (e: PointerEvent) => {
    const r = miniCanvas.getBoundingClientRect();
    const x = MINI[0] + ((e.clientX - r.left) / r.width) * MINI[2];
    const y = MINI[1] + ((e.clientY - r.top) / r.height) * MINI[3];
    goal = limit({ ...(goal ?? camOf(camera.view)), x, y });
    vel = { x: 0, y: 0 };
    animate();
  };
  mini.addEventListener("pointerdown", (e) => {
    onMini = true;
    mini.setPointerCapture(e.pointerId);
    miniGo(e);
    hideHelp();
  });
  mini.addEventListener("pointermove", (e) => onMini && miniGo(e));
  mini.addEventListener("pointerup", () => (onMini = false));
  mini.addEventListener("pointercancel", () => (onMini = false));
  stage.onPaint = drawMini;

  /* ---------- Card of a place ---------- */
  function openCard(chapterId: string, stepId: string) {
    const ch = tour.chapters.find((c) => c.id === chapterId);
    const step = ch?.steps.find((s) => s.id === stepId);
    if (!ch || !step) return;
    const source =
      ch.el.querySelector<HTMLElement>(`[data-vista="${stepId}"]`) ??
      ch.el.querySelector<HTMLTemplateElement>("template[data-ficha]")?.content;
    if (!source) return;
    const copy = source.cloneNode(true) as HTMLElement | DocumentFragment;
    copy.querySelectorAll("[id]").forEach((n) => n.removeAttribute("id"));
    if (copy instanceof HTMLElement) copy.classList.add("vista--activa");
    cardBody.replaceChildren(copy);
    (card.querySelector("[data-recorrido]") as HTMLElement).dataset.destino =
      `${chapterId}:${stepId}`;
    card.hidden = false;
    card.scrollTop = 0;
    stage.highlight(step.zone, step.extra);
    markers.setActive(step.marker ?? null);
    const free = isNarrow()
      ? { x: 0, y: 0.08, w: 1, h: 0.4 }
      : { x: 0.02, y: 0.1, w: 0.62, h: 0.86 };
    flyTo(
      frame(
        { camera: step.shot.camera, air: (step.shot.air ?? 1) * 1.15 },
        free,
      ),
      900,
    );
    (card.querySelector(".ficha__cerrar") as HTMLElement).focus({
      preventScroll: true,
    });
  }
  function closeCard() {
    card.hidden = true;
    markers.setActive(null);
    stage.highlight();
  }

  /* ---------- Enter and leave ---------- */
  const host = stage.host;
  function enter() {
    tour.exploring = true;
    root.classList.add("explorando");
    toggles.forEach((b) => b.setAttribute("aria-pressed", "true"));
    panel.hidden = false;
    help.classList.remove("oculta");
    clearTimeout(helpTimer);
    helpTimer = window.setTimeout(hideHelp, 6000);
    markers.cover = null;
    markers.showGroups("explora");
    markers.setActive(null);
    stage.highlight();
    host.addEventListener("pointerdown", onDown);
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerup", onUp);
    host.addEventListener("pointercancel", onUp);
    host.addEventListener("click", onClick);
    host.addEventListener("dblclick", onDouble);
    addEventListener("wheel", onWheel, { passive: false });
    addEventListener("keydown", onKey);
    drawMini();
    flyTo(overview(), 900);
  }
  function exit() {
    if (!tour.exploring) return;
    tour.exploring = false;
    root.classList.remove("explorando");
    toggles.forEach((b) => b.setAttribute("aria-pressed", "false"));
    panel.hidden = true;
    closeCard();
    halt();
    host.removeEventListener("pointerdown", onDown);
    host.removeEventListener("pointermove", onMove);
    host.removeEventListener("pointerup", onUp);
    host.removeEventListener("pointercancel", onUp);
    host.removeEventListener("click", onClick);
    host.removeEventListener("dblclick", onDouble);
    removeEventListener("wheel", onWheel);
    removeEventListener("keydown", onKey);
    tour.activate(tour.current.c, tour.current.s, true);
  }

  panel
    .querySelectorAll<HTMLButtonElement>("[data-zoom]")
    .forEach((b) =>
      b.addEventListener("click", () =>
        zoomAt(Number(b.dataset.zoom) > 0 ? 1.6 : 1 / 1.6),
      ),
    );
  document.getElementById("ver-todo")?.addEventListener("click", () => {
    closeCard();
    flyTo(overview(), 800);
  });
  document.getElementById("volver")?.addEventListener("click", exit);
  panel.querySelectorAll<HTMLElement>("[data-lugar]").forEach((b) =>
    b.addEventListener("click", () => {
      const [c = "", s = ""] = (b.dataset.lugar ?? "").split(":");
      openCard(c, s);
    }),
  );
  card.querySelector(".ficha__cerrar")?.addEventListener("click", () => {
    closeCard();
    flyTo(overview(), 800);
  });
  card.querySelector("[data-recorrido]")?.addEventListener("click", (e) => {
    const [c = "", s = ""] = (
      (e.currentTarget as HTMLElement).dataset.destino ?? ""
    ).split(":");
    exit();
    tour.go(c, s);
  });
  // Markers open the card of their place while exploring
  markers.layer.addEventListener(
    "click",
    (e) => {
      if (!tour.exploring) return;
      const m = (e.target as Element).closest<HTMLElement>("[data-ir]");
      if (!m) return;
      e.stopPropagation();
      const [c = "", s = ""] = (m.dataset.ir ?? "").split(":");
      openCard(c, s);
    },
    true,
  );
  document.addEventListener("mundo:salir", exit);

  return { enter, exit, toggle: () => (tour.exploring ? exit() : enter()) };
}
