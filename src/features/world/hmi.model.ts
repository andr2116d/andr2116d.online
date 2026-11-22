/**
 * A simple flotation cell: recovery saturates with the collector dosage while the
 * concentrate grade drops as more gangue floats. The "model" looks for the dosage that
 * maximises value = recovery × (grade − cut-off). Shared by the server-rendered chart
 * and the slider in the browser.
 */
export const DOSE = { min: 5, max: 80, start: 58 } as const;

export const recovery = (d: number) => 94 * (1 - Math.exp(-d / 14));
export const grade = (d: number) => 31 * Math.exp(-d / 140);
const value = (d: number) => recovery(d) * (grade(d) - 12);

export const best = (() => {
  let b: number = DOSE.min;
  for (let d: number = DOSE.min; d <= DOSE.max; d += 0.5)
    if (value(d) > value(b)) b = d;
  return b;
})();

/* Chart geometry in a 320 × 150 box: recovery on the left axis (0–100 %), grade on the right (0–40 %). */
export const chart = {
  x: (d: number) => 34 + ((d - DOSE.min) / (DOSE.max - DOSE.min)) * 250,
  yRecovery: (r: number) => 128 - r * 1.12,
  yGrade: (g: number) => 128 - (g / 40) * 112,
};

export function curve(
  fn: (d: number) => number,
  y: (v: number) => number,
): string {
  let path = "";
  for (let d: number = DOSE.min; d <= DOSE.max; d += 1)
    path += `${path ? "L" : "M"}${chart.x(d).toFixed(1)} ${y(fn(d)).toFixed(1)}`;
  return path;
}

export const percent = (v: number, lang: "es" | "en") =>
  `${v.toFixed(1).replace(".", lang === "es" ? "," : ".")} %`;
