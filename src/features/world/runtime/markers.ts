/** Labels anchored to places on the map. They follow the camera with a transform only. */
import { manifest, type Point, type View } from "../manifest";
import type { Stage } from "./stage";
import { isNarrow } from "./camera";

const points = manifest.marcas;

export class Markers {
  private items: { el: HTMLElement; at: Point }[];
  /** Card that hides whatever lies behind it, if any. */
  cover: HTMLElement | null = null;

  constructor(
    readonly layer: HTMLElement,
    private stage: Stage,
  ) {
    this.items = [
      ...layer.querySelectorAll<HTMLElement>("[data-place]"),
    ].flatMap((el) => {
      const at = points[el.dataset.place ?? ""];
      return at ? [{ el, at }] : [];
    });
  }

  /** Shows the groups listed in `groups` (e.g. "proyecto distrito"). */
  showGroups(groups: string) {
    this.layer.dataset.ver = groups;
  }

  setActive(id: string | null) {
    for (const { el } of this.items)
      el.classList.toggle("activa", el.dataset.place === id);
  }

  place(v: View = this.stage.view) {
    const W = innerWidth,
      H = innerHeight;
    const r = this.cover?.getBoundingClientRect();
    const narrow = isNarrow();
    for (const { el, at } of this.items) {
      const [x, y] = this.stage.toScreen(at, v);
      el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      const covered =
        r &&
        r.height > 0 &&
        (narrow
          ? y > r.top - 6
          : x < r.right + 24 && y > r.top - 40 && y < r.bottom + 40);
      el.classList.toggle(
        "marca--fuera",
        Boolean(covered) || x < 12 || x > W - 12 || y < 56 || y > H - 8,
      );
    }
  }
}
