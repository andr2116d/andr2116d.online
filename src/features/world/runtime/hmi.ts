/** Control room panel: the slider moves the cursor and readings; the model button searches the best dosage. */
import { DOSE, best, chart, grade, percent, recovery } from "../hmi.model";
import { reducedMotion } from "./camera";

export function startPanel(panel: HTMLElement) {
  const lang = document.documentElement.lang.startsWith("en") ? "en" : "es";
  const range = panel.querySelector<HTMLInputElement>("[data-dosis]");
  const output = panel.querySelector<HTMLOutputElement>("output");
  const cursor = panel.querySelector<SVGPathElement>("[data-cursor]");
  const pRec = panel.querySelector<SVGCircleElement>("[data-punto='rec']");
  const pGrade = panel.querySelector<SVGCircleElement>("[data-punto='ley']");
  const lRec = panel.querySelector<HTMLElement>("[data-lectura='rec']");
  const lGrade = panel.querySelector<HTMLElement>("[data-lectura='ley']");
  const auto = panel.querySelector<HTMLButtonElement>("[data-auto]");
  if (
    !range ||
    !output ||
    !cursor ||
    !pRec ||
    !pGrade ||
    !lRec ||
    !lGrade ||
    !auto
  )
    return;

  const paint = (d: number) => {
    const x = chart.x(d).toFixed(1);
    cursor.setAttribute("d", `M${x} 16V128`);
    pRec.setAttribute("cx", x);
    pRec.setAttribute("cy", chart.yRecovery(recovery(d)).toFixed(1));
    pGrade.setAttribute("cx", x);
    pGrade.setAttribute("cy", chart.yGrade(grade(d)).toFixed(1));
    output.value = `${Math.round(d)} g/t`;
    lRec.textContent = percent(recovery(d), lang);
    lGrade.textContent = percent(grade(d), lang);
  };

  range.addEventListener("input", () => paint(Number(range.value)));
  let frameId = 0;
  auto.addEventListener("click", () => {
    cancelAnimationFrame(frameId);
    const from = Number(range.value),
      t0 = performance.now(),
      duration = reducedMotion() ? 0 : 1400;
    const step = (t: number) => {
      const u = duration ? Math.min(1, (t - t0) / duration) : 1;
      const e = 1 - Math.pow(1 - u, 3);
      // the controller overshoots a little and settles, like a real loop
      const d =
        from + (best - from) * e + Math.sin(u * Math.PI * 2) * (1 - u) * 4;
      range.value = String(u < 1 ? d : best);
      paint(u < 1 ? d : best);
      if (u < 1) frameId = requestAnimationFrame(step);
    };
    frameId = requestAnimationFrame(step);
  });
  paint(Number(range.value || DOSE.start));
}
