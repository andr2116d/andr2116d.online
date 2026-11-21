/* Panel de la sala de control: curva de recuperación y ley del concentrado
   frente a la dosis de xantato, con un punto óptimo que el "modelo" encuentra.
   Las burbujas de las celdas del mapa se aceleran con la dosis. */
(function () {
  "use strict";
  const graf = document.getElementById("hmi-graf");
  if (!graf) return;
  const rango = document.getElementById("hmi-rango"), salida = document.getElementById("hmi-dosis");
  const lRec = document.getElementById("hmi-rec"), lLey = document.getElementById("hmi-ley"), bAuto = document.getElementById("hmi-auto");
  const mundo = document.getElementById("mundo");
  const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Modelo sencillo de una celda: la recuperación satura con la dosis y la ley cae por arrastre de ganga
  const rec = (d) => 94 * (1 - Math.exp(-d / 14));
  const ley = (d) => 31 * Math.exp(-d / 140);
  const valor = (d) => rec(d) * (ley(d) - 12);
  const D0 = 5, D1 = 80;
  let optimo = D0;
  for (let d = D0; d <= D1; d += 0.5) if (valor(d) > valor(optimo)) optimo = d;

  const X = (d) => 34 + ((d - D0) / (D1 - D0)) * 250, YR = (r) => 128 - r * 1.12, YL = (g) => 128 - (g / 40) * 112;
  const curva = (fn, y) => { let s = ""; for (let d = D0; d <= D1; d += 1) s += (s ? "L" : "M") + X(d).toFixed(1) + " " + y(fn(d)).toFixed(1); return s; };

  graf.innerHTML = `
    <g class="hmi__ejes"><path d="M34 16V128H284"/><text x="30" y="20" text-anchor="end">100</text><text x="30" y="131" text-anchor="end">0</text><text x="288" y="20">40</text><text x="288" y="131">0</text>
      <text x="34" y="144">${D0} g/t</text><text x="284" y="144" text-anchor="end">${D1} g/t</text></g>
    <path class="hmi__opt" d="M${X(optimo).toFixed(1)} 16V128"/>
    <path class="hmi__rec" d="${curva(rec, YR)}"/><path class="hmi__ley" d="${curva(ley, YL)}"/>
    <text class="hmi__et hmi__et--rec" x="${X(D1) - 4}" y="${YR(rec(D1)) - 6}" text-anchor="end">recuperación</text>
    <text class="hmi__et hmi__et--ley" x="${X(D1) - 4}" y="${YL(ley(D1)) + 14}" text-anchor="end">ley</text>
    <text class="hmi__et" x="${X(optimo) + 4}" y="26">mejor punto</text>
    <path class="hmi__cursor" id="hmi-cursor" d="M0 16V128"/>
    <circle class="hmi__p hmi__p--rec" id="hmi-prec" r="4"/><circle class="hmi__p hmi__p--ley" id="hmi-pley" r="4"/>`;
  const cursor = graf.querySelector("#hmi-cursor"), pRec = graf.querySelector("#hmi-prec"), pLey = graf.querySelector("#hmi-pley");

  function pintar(d) {
    const x = X(d).toFixed(1);
    cursor.setAttribute("d", `M${x} 16V128`);
    pRec.setAttribute("cx", x); pRec.setAttribute("cy", YR(rec(d)).toFixed(1));
    pLey.setAttribute("cx", x); pLey.setAttribute("cy", YL(ley(d)).toFixed(1));
    salida.textContent = Math.round(d) + " g/t";
    lRec.textContent = rec(d).toFixed(1).replace(".", ",") + " %";
    lLey.textContent = ley(d).toFixed(1).replace(".", ",") + " %";
    // más reactivo, más burbujas
    mundo.style.setProperty("--burbuja", (2.9 - (d / D1) * 2.1).toFixed(2) + "s");
  }

  rango.addEventListener("input", () => pintar(+rango.value));
  let anim = null;
  bAuto.addEventListener("click", () => {
    cancelAnimationFrame(anim);
    const desde = +rango.value, t0 = performance.now(), dur = quieto ? 0 : 1400;
    const paso = (t) => {
      const u = dur ? Math.min(1, (t - t0) / dur) : 1, e = 1 - Math.pow(1 - u, 3);
      // el control busca el punto: se pasa un poco y vuelve
      const d = desde + (optimo - desde) * e + Math.sin(u * Math.PI * 2) * (1 - u) * 4;
      rango.value = d; pintar(d);
      if (u < 1) anim = requestAnimationFrame(paso);
      else { rango.value = optimo; pintar(optimo); }
    };
    anim = requestAnimationFrame(paso);
  });
  rango.value = 58;
  pintar(58);
})();
