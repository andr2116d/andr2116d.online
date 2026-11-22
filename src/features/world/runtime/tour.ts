/**
 * The scroll tour. Each chapter keeps its card pinned while its steps scroll past;
 * the step crossing the middle of the screen chooses the view, the camera shot and
 * the highlighted place. Everything here also works with the keyboard.
 */
import {
  Camera,
  freeArea,
  frame,
  reducedMotion,
  type Area,
  type Shot,
} from "./camera";
import { Markers } from "./markers";
import type { Stage, Theme } from "./stage";

interface Step {
  el: HTMLElement;
  id: string;
  shot: Shot;
  zone: string | undefined;
  extra: string[] | undefined;
  marker: string | undefined;
  zones: string[];
}
interface Chapter {
  el: HTMLElement;
  id: string;
  card: HTMLElement;
  markers: string;
  steps: Step[];
}

const parseArea = (s?: string): Area | undefined => {
  if (!s) return undefined;
  const [x = 0, y = 0, w = 1, h = 1] = s.split(",").map(Number);
  return { x, y, w, h };
};

/** Item of a list that must exist (chapters and steps are rendered together). */
function pick<T>(list: readonly T[], i: number): T {
  const item = list[i];
  if (item === undefined) throw new RangeError(`Sin elemento ${i}`);
  return item;
}

export class Tour {
  readonly chapters: Chapter[];
  current = { c: 0, s: 0 };
  exploring = false;
  private navLinks: HTMLAnchorElement[];

  constructor(
    readonly camera: Camera,
    readonly markers: Markers,
    readonly stage: Stage,
  ) {
    this.chapters = [
      ...document.querySelectorAll<HTMLElement>("[data-capitulo]"),
    ].map((el) => ({
      el,
      id: el.id,
      card: el.querySelector<HTMLElement>(".tarjeta") as HTMLElement,
      markers: el.dataset.marcas ?? "",
      steps: [...el.querySelectorAll<HTMLElement>("[data-paso]")].map((s) => ({
        el: s,
        id: s.dataset.id ?? "",
        shot: {
          camera: s.dataset.camera ?? "todo",
          air: Number(s.dataset.air ?? 1),
          free: parseArea(el.dataset.libre),
        },
        zone: s.dataset.zone,
        extra: s.dataset.extra?.split(" "),
        marker: s.dataset.marker,
        zones: (s.dataset.zones ?? "").split(" ").filter(Boolean),
      })),
    }));
    const ids = new Set(this.chapters.map((c) => c.id));
    this.navLinks = [
      ...document.querySelectorAll<HTMLAnchorElement>(
        ".site-header a[href*='#']",
      ),
    ].filter((a) => ids.has(a.hash.slice(1)));
    this.wire();
  }

  get chapter(): Chapter {
    return pick(this.chapters, this.current.c);
  }
  get step(): Step {
    return pick(this.chapter.steps, this.current.s);
  }

  /** The view the camera should show for the current step. */
  shotView() {
    const card = this.chapter.card.getBoundingClientRect();
    return frame(this.step.shot, freeArea(card, this.step.shot));
  }

  private wire() {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          const c = this.chapters.findIndex((ch) => ch.el.contains(el));
          const s =
            this.chapters[c]?.steps.findIndex((st) => st.el === el) ?? -1;
          if (s >= 0) this.activate(c, s);
        }
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    this.chapters.forEach((ch) =>
      ch.steps.forEach((s) => observer.observe(s.el)),
    );

    document.addEventListener("click", (e) => {
      const t = e.target as Element;
      const go = t.closest<HTMLElement>("[data-ir]");
      if (go) {
        e.preventDefault();
        if (this.exploring)
          document.dispatchEvent(new CustomEvent("mundo:salir"));
        const [c = "", s] = (go.dataset.ir ?? "").split(":");
        this.go(c, s);
        return;
      }
      const move = t.closest<HTMLElement>("[data-mover]");
      if (move) this.move(Number(move.dataset.mover));
    });

    for (const a of this.navLinks) {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        document.dispatchEvent(new CustomEvent("mundo:salir"));
        // keeps the address shareable without jumping past the pinned card
        history.replaceState(null, "", a.hash);
        this.go(a.hash.slice(1));
      });
    }

    addEventListener("keydown", (e) => {
      if (this.exploring || e.altKey || e.metaKey || e.ctrlKey) return;
      if (
        (e.target as Element).closest(
          "input, textarea, select, [role='radiogroup'], fieldset",
        )
      )
        return;
      if (e.key === "ArrowRight" && this.move(1)) e.preventDefault();
      if (e.key === "ArrowLeft" && this.move(-1)) e.preventDefault();
    });

    // Clicking a building on the crisp map opens its step
    this.stage.host.addEventListener("click", (e) => {
      if (this.exploring) return;
      const zone = this.stage.zoneAt(e.clientX, e.clientY);
      if (zone) this.goToZone(zone);
    });

    const progress = document.getElementById("progreso");
    let queued = false;
    addEventListener(
      "scroll",
      () => {
        if (queued) return;
        queued = true;
        requestAnimationFrame(() => {
          queued = false;
          const total = document.documentElement.scrollHeight - innerHeight;
          progress?.style.setProperty(
            "transform",
            `scaleX(${total > 0 ? (scrollY / total).toFixed(4) : 0})`,
          );
          document.documentElement.classList.toggle("bajado", scrollY > 40);
        });
      },
      { passive: true },
    );

    let resizing = 0;
    addEventListener("resize", () => {
      cancelAnimationFrame(resizing);
      resizing = requestAnimationFrame(() => {
        if (this.exploring) return;
        this.camera.show(this.shotView(), false);
      });
    });
  }

  /** Finds the step reached from a zone of the map. */
  goToZone(zone: string) {
    for (const ch of this.chapters)
      for (const s of ch.steps)
        if (s.zones.includes(zone)) return this.go(ch.id, s.id);
  }

  /** Scrolls to a step (the observer then activates it). */
  go(chapterId: string, stepId?: string) {
    const ch = this.chapters.find((x) => x.id === chapterId);
    if (!ch) return;
    const s = Math.max(
      0,
      ch.steps.findIndex((st) => st.id === stepId),
    );
    const top = ch.el.getBoundingClientRect().top + scrollY;
    const step = pick(ch.steps, s).el;
    const y = s
      ? step.getBoundingClientRect().top + scrollY - innerHeight / 2 + 24
      : top;
    scrollTo({
      top: Math.max(top, y),
      behavior: reducedMotion() ? "auto" : "smooth",
    });
  }

  /** Previous or next step of the current chapter; false when there is none. */
  move(d: number): boolean {
    const ch = this.chapter,
      s = this.current.s + d;
    if (ch.steps.length < 2 || s < 0 || s >= ch.steps.length) return false;
    this.go(ch.id, pick(ch.steps, s).id);
    return true;
  }

  activate(c: number, s: number, force = false) {
    if (!force && c === this.current.c && s === this.current.s && this.started)
      return;
    const changed = c !== this.current.c || !this.started;
    // the first card is already on screen: animating it in would only delay its paint
    const first = !this.started;
    this.current = { c, s };
    this.started = true;
    const ch = this.chapter,
      step = this.step;

    ch.el
      .querySelectorAll<HTMLElement>("[data-vista]")
      .forEach((v) =>
        v.classList.toggle("vista--activa", v.dataset.vista === step.id),
      );
    ch.el.querySelectorAll<HTMLElement>(".pestanas [data-ir]").forEach((b) => {
      if (b.dataset.ir === `${ch.id}:${step.id}`)
        b.setAttribute("aria-current", "step");
      else b.removeAttribute("aria-current");
    });
    const counter = ch.el.querySelector<HTMLElement>("[data-contador]");
    if (counter) {
      counter.textContent = (counter.dataset.plantilla ?? "{n} / {t}")
        .replace("{n}", String(s + 1))
        .replace("{t}", String(ch.steps.length));
      ch.el
        .querySelector<HTMLButtonElement>("[data-mover='-1']")
        ?.toggleAttribute("disabled", s === 0);
      ch.el
        .querySelector<HTMLButtonElement>("[data-mover='1']")
        ?.toggleAttribute("disabled", s === ch.steps.length - 1);
    }
    for (const a of this.navLinks) {
      if (a.hash.slice(1) === ch.id) a.setAttribute("aria-current", "location");
      else a.removeAttribute("aria-current");
    }
    if (changed && !first) {
      ch.card.classList.remove("entra");
      void ch.card.offsetWidth;
      ch.card.classList.add("entra");
    }
    if (changed) ch.el.classList.add("visto");
    if (this.exploring) return;
    this.markers.cover = ch.card;
    this.markers.showGroups(ch.markers);
    this.markers.setActive(step.marker ?? null);
    this.stage.highlight(step.zone, step.extra);
    this.camera.fly(this.shotView());
  }
  private started = false;
}

/** Light or dark, from the stored choice or the system. */
export function resolvedTheme(): Theme {
  const set = document.documentElement.dataset.theme;
  if (set === "light" || set === "dark") return set;
  return matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}
