/** Typed view of the generated map manifest (scripts/generate-world.mjs). */
import data from "./world.manifest.json";

export type View = [number, number, number, number];
export type Point = [number, number];
export type Theme = "light" | "dark";

export interface ThemeAssets {
  mapa: string;
  vida: string;
  css: string;
  /** Painted map by width in pixels. */
  bits: Record<string, string>;
}

export interface Manifest {
  ancho: number;
  alto: number;
  /** Area painted in the bitmap: [x, y, width, height] in map units. */
  rb: View;
  camaras: Record<string, View>;
  marcas: Record<string, Point>;
  terreno: Point[];
  recursos: Record<Theme, ThemeAssets>;
  anchos: number[];
}

export const manifest = data as unknown as Manifest;

/** Camera box by name, falling back to the whole map. */
export function cameraBox(name: string): View {
  return (
    manifest.camaras[name] ??
    manifest.camaras.todo ?? [0, 0, manifest.ancho, manifest.alto]
  );
}
