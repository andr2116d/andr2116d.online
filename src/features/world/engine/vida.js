/* Movimiento propio del barrio de reactores: penacho de la columna, llama de la antorcha,
   flujo por las tuberías, balizas y burbujas en el matraz. Se dibuja en la capa de vida,
   en las mismas coordenadas del mapa. */
export const Vida = (function () {
  "use strict";

  function css(tema) {
    const noche = tema === "dark";
    return `
      .v-humo { fill: ${noche ? "#9d97ad" : "#fffaf0"}; opacity: 0; transform-box: fill-box; transform-origin: center; animation: v-humo 6.6s ease-out infinite; }
      @keyframes v-humo { 0% { opacity: 0; transform: translate(0, 0) scale(.5); } 15% { opacity: ${noche ? 0.45 : 0.85}; } 100% { opacity: 0; transform: translate(34px, -58px) scale(2.6); } }
      .v-llama { fill: #f29a3a; transform-box: fill-box; transform-origin: 50% 100%; animation: v-llama .35s ease-in-out infinite alternate; }
      .v-llama2 { fill: #ffd76a; transform-box: fill-box; transform-origin: 50% 100%; animation: v-llama .27s ease-in-out infinite alternate-reverse; }
      @keyframes v-llama { to { transform: scale(.82, 1.18) skewX(-6deg); } }
      .v-brillo { opacity: .6; animation: v-brillo 2.4s ease-in-out infinite alternate; }
      @keyframes v-brillo { to { opacity: 1; } }
      .v-flujo { fill: none; stroke: ${noche ? "#8fd3c7" : "#e9fbf6"}; stroke-width: 1.6; stroke-linecap: round; stroke-dasharray: 2 10; opacity: .9; animation: v-flujo 1.2s linear infinite; }
      @keyframes v-flujo { to { stroke-dashoffset: -12; } }
      .v-baliza { fill: #e5533a; animation: v-baliza 1.4s steps(2, jump-none) infinite; }
      .v-baliza.b2 { animation-delay: -.7s; }
      @keyframes v-baliza { 50% { opacity: .15; } }
      .v-burbuja { fill: ${noche ? "#bff3e6" : "#f4fffb"}; opacity: 0; animation: v-burbuja 2.6s ease-in infinite; }
      @keyframes v-burbuja { 0% { opacity: 0; transform: translateY(0); } 15% { opacity: .95; } 100% { opacity: 0; transform: translateY(var(--h)); } }
      @media (prefers-reduced-motion: reduce) { [class^="v-"] { animation: none !important; } }`;
  }

  function svg(K) {
    const { P } = K;
    const n = (v) => Math.round(v * 10) / 10;
    let s = "";

    // penacho de la columna de destilación, empujado por el viento del mar
    const [sx, sy] = P(1.9, 6.4, 4.95);
    for (let i = 0; i < 6; i++) s += `<circle class="v-humo" cx="${n(sx + (i % 2) * 2)}" cy="${n(sy - 8)}" r="${5 + (i % 3) * 1.6}" style="animation-delay:${(-i * 1.1).toFixed(1)}s"/>`;
    s += `<circle class="v-baliza" cx="${n(sx)}" cy="${n(sy - 2)}" r="2"/>`;

    // antorcha de la planta química
    const [fx, fy] = P(4.2, 12.2, 3.05);
    s += `<circle class="v-brillo" cx="${n(fx)}" cy="${n(fy - 8)}" r="28" fill="url(#gGlow)"/>`;
    s += `<path class="v-llama" d="M${n(fx)} ${n(fy)}c-5 -5.5 -2.6 -12 0 -16.5c2.6 4.5 5 11 0 16.5z"/>`;
    s += `<path class="v-llama2" d="M${n(fx)} ${n(fy)}c-2.6 -3 -1.4 -6.4 0 -9c1.4 2.6 2.6 6 0 9z"/>`;

    // flujo dentro de las tuberías del rack
    const camino = (pts) => "M" + pts.map((q) => P(...q).map(n).join(" ")).join("L");
    [
      [[1.9, 6.4, 1.15], [1.9, 9.0, 1.15], [4.1, 9.0, 1.15]],
      [[1.6, 10, 1.0], [1.6, 9.0, 1.0]],
      [[3.2, 10.6, 0.8], [3.2, 9.1, 0.8], [3.2, 9.1, 1.05]],
      [[3.7, 7.6, 0.9], [3.7, 8.95, 0.9], [3.7, 8.95, 1.05]],
      [[1.5, 13.0, 0.25], [1.5, 15.62, 0.25]],
    ].forEach((pts, i) => { s += `<path class="v-flujo" d="${camino(pts)}" style="animation-delay:${(-i * 0.3).toFixed(1)}s"/>`; });

    // baliza sobre la esfera
    const [ex, ey] = P(3.7, 7.6, 1.35);
    s += `<circle class="v-baliza b2" cx="${n(ex)}" cy="${n(ey - 23)}" r="2"/>`;

    // burbujas que suben por el líquido del matraz
    const [bx, by] = P(1.35, 12.35, 1.1), [, ly] = P(1.35, 12.35, 1.8);
    for (let i = 0; i < 12; i++) {
      const dx = Math.sin(i * 2.4) * 13, h = -(by - ly - 3 - Math.abs(Math.cos(i)) * 2);
      s += `<circle class="v-burbuja" cx="${n(bx + dx)}" cy="${n(by - 2)}" r="${(1.1 + (i % 3) * 0.6).toFixed(1)}" style="--h:${n(h)}px;animation-delay:${(-i * 0.23).toFixed(2)}s"/>`;
    }
    return s;
  }

  return { css, svg };
})();
