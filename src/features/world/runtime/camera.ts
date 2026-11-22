/** Frames places of the map in the free part of the screen and flies between them. */
import { cameraBox, type View } from "../manifest";
import type { Stage } from "./stage";

export interface Area {
  x: number;
  y: number;
  w: number;
  h: number;
}
export interface Shot {
  /** Key in the manifest's cameras. */
  camera: string;
  /** Margin around the place: 1 frames it tightly, 2 shows its surroundings. */
  air?: number;
  /** Fixed free area (fractions of the screen) on large screens. */
  free?: Area | undefined;
}

export const reducedMotion = () =>
  matchMedia("(prefers-reduced-motion: reduce)").matches;
export const isNarrow = () => innerWidth < 820;

/** Part of the screen that a card leaves free for the map. */
export function freeArea(card: DOMRect | null, shot?: Shot): Area {
  const vw = innerWidth,
    vh = innerHeight;
  if (!card) return { x: 0, y: 0.08, w: 1, h: 0.92 };
  if (isNarrow()) {
    const top = 64 / vh,
      bottom = Math.max(0.32, Math.min(0.62, (card.top - 12) / vh));
    return { x: 0, y: top, w: 1, h: bottom - top };
  }
  if (shot?.free) return shot.free;
  const x = Math.min(0.6, (card.right + 24) / vw);
  return { x, y: 0.08, w: 1 - x - 24 / vw, h: 0.88 };
}

/** View box that shows a place inside a free area of the screen. */
export function frame(shot: Shot, area: Area): View {
  const [x, y, w0, h0] = cameraBox(shot.camera);
  let w = w0,
    h = h0;
  const air = shot.air ?? 1;
  const cx = x + w / 2,
    cy = y + h / 2;
  w *= air;
  h *= air;
  const aspect = (innerWidth * area.w) / (innerHeight * area.h);
  if (w / h > aspect) h = w / aspect;
  else w = h * aspect;
  const VW = w / area.w,
    VH = h / area.h;
  return [cx - w / 2 - area.x * VW, cy - h / 2 - area.y * VH, VW, VH];
}

export class Camera {
  private frameId = 0;
  /** Listeners for every applied view (markers, minimap). */
  private watchers: ((v: View) => void)[] = [];
  target: View;

  constructor(readonly stage: Stage) {
    this.target = stage.view;
  }

  get view(): View {
    return this.stage.view;
  }

  watch(fn: (v: View) => void) {
    this.watchers.push(fn);
  }

  /** Applies a view while moving (bitmap) or at rest (crisp map). */
  show(v: View, moving: boolean) {
    if (moving) {
      this.stage.begin();
      this.stage.apply(v);
    } else {
      this.stage.view = v;
      this.stage.settle();
    }
    for (const fn of this.watchers) fn(v);
  }

  stop() {
    cancelAnimationFrame(this.frameId);
    this.frameId = 0;
  }

  /** Smooth flight with ease-in-out; instant with reduced motion. */
  fly(v: View, duration = 1100) {
    this.stop();
    this.target = v;
    if (reducedMotion() || !this.stage.ready) {
      this.show(v, false);
      return;
    }
    const from = this.view.slice() as View,
      t0 = performance.now();
    const step = (t: number) => {
      const u = Math.min(1, (t - t0) / duration);
      const e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
      const mix = (a: number, b: number) => a + (b - a) * e;
      const now: View = [
        mix(from[0], v[0]),
        mix(from[1], v[1]),
        mix(from[2], v[2]),
        mix(from[3], v[3]),
      ];
      if (u < 1) {
        this.show(now, true);
        this.frameId = requestAnimationFrame(step);
      } else {
        this.frameId = 0;
        this.show(v, false);
      }
    };
    this.frameId = requestAnimationFrame(step);
  }
}
