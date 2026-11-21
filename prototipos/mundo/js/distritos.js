/* Distritos al este de la Panamericana: la mina y la planta concentradora,
   dibujados con las mismas primitivas isométricas que la ciudadela. */
var Distritos = (function () {
  "use strict";

  /* Colores propios de estos distritos, por tema */
  const COL = {
    light: {
      roca: ["#B79C7A", "#9C805F", "#7F6449"], rojo: ["#C4553A", "#A9432B", "#86331F"], azul: ["#5D7FA8", "#486A92", "#36557A"],
      ocre: ["#D9AE4C", "#B88A2E", "#94701F"], verde: ["#5E9C8B", "#4C8475", "#3B6B5E"], espuma: "#EFE9DA", pulpa: "#8D8A82",
      agua: "#7FAFB0", relave: "#B9B3A3", tunel: "#2B211A", riel: "#5A4A3C", cable: "#2C5A85", luz: "#F2B54C",
    },
    dark: {
      roca: ["#4E4656", "#3F3846", "#2F2A36"], rojo: ["#A24B36", "#863B29", "#6A2E20"], azul: ["#40597A", "#334866", "#283a53"],
      ocre: ["#B08A3A", "#8E6F2C", "#6E5521"], verde: ["#3E7466", "#335F54", "#284C43"], espuma: "#9C978C", pulpa: "#4A4850",
      agua: "#2B4C60", relave: "#3D3B45", tunel: "#07070B", riel: "#2A2630", cable: "#8FB4DC", luz: "#F2B54C",
    },
  };

  function css(tema) {
    const c = COL[tema];
    const caras = (n, [t, l, r]) => `.${n}>.t{fill:${t}}.${n}>.l{fill:${l}}.${n}>.r{fill:${r}}`;
    return [
      caras("roca", c.roca), caras("eqR", c.rojo), caras("eqB", c.azul), caras("eqY", c.ocre), caras("eqV", c.verde),
      `.roca>polygon,.eqR>polygon,.eqB>polygon,.eqY>polygon,.eqV>polygon{stroke:rgba(40,25,10,.28);stroke-width:.6;stroke-linejoin:round}`,
      `.celda>.t{fill:${c.espuma}}.celda>.l{fill:${c.azul[1]}}.celda>.r{fill:${c.azul[2]}}`,
      `.mill .hb{fill:${c.rojo[1]};stroke:rgba(40,25,10,.4);stroke-width:.8}.mill .hc{fill:${c.rojo[0]};stroke:rgba(40,25,10,.4);stroke-width:.8}`,
      `.tunel{fill:${c.tunel}}.boca{fill:none;stroke:${c.roca[2]};stroke-width:5}`,
      `.riel{fill:none;stroke:${c.riel};stroke-width:1.6}.durmiente{stroke:${c.riel};stroke-width:2.2}`,
      `.faja{fill:${c.riel}}.mineral{fill:none;stroke:${c.roca[1]};stroke-width:3.2;stroke-linecap:round;stroke-dasharray:1.5 7;animation:mineral 1.1s linear infinite}`,
      `@keyframes mineral{to{stroke-dashoffset:-8.5}}`,
      `.tubo{fill:none;stroke:${c.pulpa};stroke-width:3;stroke-linejoin:round}`,
      `.steel3{fill:${c.roca[0]};stroke:rgba(40,25,10,.45);stroke-width:.7}`,
      `.pulpaflujo{fill:none;stroke:${c.espuma};stroke-width:1.2;stroke-dasharray:2 9;animation:mineral 1.4s linear infinite}`,
      `.burbuja{fill:${c.espuma};stroke:rgba(40,25,10,.35);stroke-width:.5;animation:burbuja 2.2s ease-in infinite}`,
      `@keyframes burbuja{0%{transform:translateY(2px);opacity:0}30%{opacity:1}100%{transform:translateY(-7px);opacity:0}}`,
      `.agua{fill:${c.agua}}.relave{fill:${c.relave}}.rastra{stroke:${c.riel};stroke-width:1.4}`,
      `.senal{fill:none;stroke:${c.cable};stroke-width:1.4;stroke-dasharray:5 4;animation:senal 1.4s linear infinite}`,
      `@keyframes senal{to{stroke-dashoffset:-18}}`,
      `.ventana{fill:${c.luz};opacity:${tema === "dark" ? 1 : 0.55}}`,
      `.curva{fill:none;stroke:${tema === "dark" ? "rgba(0,0,0,.35)" : "rgba(70,45,25,.28)"};stroke-width:.8;stroke-linecap:round}`,
      `.pila{fill:${c.roca[1]};stroke:rgba(40,25,10,.3);stroke-width:.6}.pila2{fill:#3E6E5C}`,
      `.vibra{animation:vibra .16s linear infinite alternate}@keyframes vibra{to{transform:translate(.6px,-.5px)}}`,
      `@media (prefers-reduced-motion:reduce){.mineral,.pulpaflujo,.burbuja,.senal,.vibra{animation:none}}`,
    ].join("");
  }

  /* Devuelve el SVG de los dos distritos. K son las primitivas de la ciudadela. */
  function dibujar(K, tema = "light") {
    const { P, box, cyl, hcyl, topQ, poly, pl, ln, person, tree, f } = K;
    const pt = (x, y, z = 0) => P(x, y, z).map((v) => Math.round(v * 10) / 10);
    const camino = (puntos) => "M" + puntos.map((q) => pt(...q).join(" ")).join("L");
    const items = [];
    const poner = (prof, svg, zona) => items.push({ prof, svg, zona });

    return K.east(() => {
      K.shReset();
      let suelo = "";
      // terreno de la planta y de la mina
      suelo += topQ(33.4, 9.9, 0.002, 18.2, 6.2, "pad");
      suelo += topQ(50.6, 5.6, 0.002, 4.4, 3.4, "gravel");
      // relavera: una poza de relaves con su dique
      suelo += topQ(40.2, 14.3, 0.003, 6.4, 1.9, "relave") + topQ(40.5, 14.55, 0.004, 5.8, 1.4, "agua");
      poner(54, box(40.2, 16.15, 0, 6.4, 0.18, 0.18, "conc", { brick: false, shadow: false }), "planta");
      // señal de la sala de control hacia el barrio de servidores, junto a la línea de alta tensión
      suelo += `<path class="senal" d="${camino([[47.1, 13.4, 0.05], [47.1, 9.7, 0.05], [29.4, 9.7, 0.05], [29.4, 7.4, 0.05]])}"/>`;

      /* ---------- Mina ---------- */
      // el cerro: una malla de relieve sombreada según su pendiente, con la luz de la ciudadela
      const alto = (x, y) => 6.2 * Math.exp(-((x - 56) ** 2) / 7 - ((y - 1.6) ** 2) / 6) + 2.6 * Math.exp(-((x - 52.6) ** 2) / 3.2 - ((y - 3.8) ** 2) / 4.5) + 1.4 * Math.exp(-((x - 58.4) ** 2) / 2.5 - ((y - 5) ** 2) / 3);
      const [r0, r2] = [COL[tema].roca[0], COL[tema].roca[2]];
      const mezcla = (a, b, t) => { const h = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)); const A = h(a), B = h(b); return "rgb(" + A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(",") + ")"; };
      const luz = [0.3, 0.62, 0.72], paso = 0.5;
      let mina = "";
      for (let sum = 0; sum <= 40; sum++) for (let ix = 0; ix < 20; ix++) {
        const iy = sum - ix; if (iy < 0 || iy >= 20) continue;
        const x = 49.8 + ix * paso, y = -2.4 + iy * paso;
        const z00 = alto(x, y), z10 = alto(x + paso, y), z01 = alto(x, y + paso), z11 = alto(x + paso, y + paso);
        if (Math.max(z00, z10, z01, z11) < 0.06) continue;
        const nx = -((z10 + z11) - (z00 + z01)) / (2 * paso), ny = -((z01 + z11) - (z00 + z10)) / (2 * paso), nl = Math.hypot(nx, ny, 1);
        const d = Math.max(0, (nx * luz[0] + ny * luz[1] + luz[2]) / nl), ruido = ((Math.sin(ix * 12.9 + iy * 78.2) * 43758.5) % 1 + 1) % 1;
        const t = Math.min(1, Math.max(0, 1.05 - d * 1.15 + (ruido - 0.5) * 0.08));
        mina += `<polygon points="${[[x, y, z00], [x + paso, y, z10], [x + paso, y + paso, z11], [x, y + paso, z01]].map((q) => pt(...q).join(",")).join(" ")}" fill="${mezcla(r0, r2, t)}" stroke="${mezcla(r0, r2, t)}" stroke-width=".6"/>`;
        // curvas de nivel de la celda (cuadrados marchantes), como los bancos de un tajo
        const esq = [[x, y, z00], [x + paso, y, z10], [x + paso, y + paso, z11], [x, y + paso, z01]];
        let curvas = "";
        for (let nivel = 0.45; nivel < 9; nivel += 0.45) {
          const cortes = [];
          for (let k = 0; k < 4; k++) {
            const a = esq[k], b = esq[(k + 1) % 4];
            if ((a[2] - nivel) * (b[2] - nivel) < 0) { const u = (nivel - a[2]) / (b[2] - a[2]); cortes.push(pt(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, nivel)); }
          }
          for (let k = 0; k + 1 < cortes.length; k += 2) curvas += `M${cortes[k].join(" ")}L${cortes[k + 1].join(" ")}`;
        }
        if (curvas) mina += `<path class="curva" d="${curvas}"/>`;
      }
      // veta expuesta en la ladera
      mina += `<path d="${camino([[54.2, 4.6, alto(54.2, 4.6) + 0.03], [55.2, 4.2, alto(55.2, 4.2) + 0.03], [56.4, 4.5, alto(56.4, 4.5) + 0.03], [57.6, 4.0, alto(57.6, 4.0) + 0.03]])}" fill="none" stroke="#C9A227" stroke-width="3.2" stroke-linecap="round"/>`;
      mina += `<path d="${camino([[54.6, 5.2, alto(54.6, 5.2) + 0.03], [56.0, 5.1, alto(56.0, 5.1) + 0.03], [57.2, 5.4, alto(57.2, 5.4) + 0.03]])}" fill="none" stroke="#3E8E7E" stroke-width="2.4" stroke-linecap="round"/>`;
      // bocamina al pie del cerro
      { const [a, b] = pt(53.4, 6.4, 0); mina += `<path class="tunel" d="M${a - 13} ${b}V${b - 14}a13 13 0 0 1 26 0V${b}Z"/><path class="boca" d="M${a - 16} ${b + 1}V${b - 14}a16 16 0 0 1 32 0V${b + 1}"/>`; }
      // desmonte junto a la boca
      { const [a, b] = pt(55.6, 7.6, 0); mina += `<path class="pila" d="M${a - 30} ${b}Q${a} ${b - 30} ${a + 34} ${b + 2}Z"/>`; }
      // el muqui, guardián de la mina, con sus ofrendas
      mina += person(54.2, 6.9, 0, "person muqui");
      poner(58, mina, "mina");

      // rieles de la mina a la tolva de gruesos
      const ruta = [[53.4, 6.6, 0.02], [53.4, 10.4, 0.02], [51.1, 10.4, 0.02]];
      let rieles = `<path class="riel" d="${camino(ruta.map(([x, y, z]) => [x, y - 0.12, z]))}"/><path class="riel" d="${camino(ruta.map(([x, y, z]) => [x, y + 0.12, z]))}"/>`;
      for (let y = 6.8; y < 10.4; y += 0.35) rieles += `<path class="durmiente" d="${camino([[53.25, y, 0.01], [53.55, y, 0.01]])}"/>`;
      for (let x = 53.2; x > 51.1; x -= 0.35) rieles += `<path class="durmiente" d="${camino([[x, 10.25, 0.01], [x, 10.55, 0.01]])}"/>`;
      // carro minero que va y viene
      const carro = box(-0.25, -0.18, 0.05, 0.5, 0.36, 0.3, "eqY", { brick: false, shadow: false });
      const [c0x, c0y] = pt(0, 0, 0);
      const mov = ruta.map((q) => pt(...q)).map(([x, y]) => `${(x - c0x).toFixed(1)},${(y - c0y).toFixed(1)}`).join(" L");
      rieles += `<g>${carro}<animateMotion dur="9s" repeatCount="indefinite" keyPoints="0;1;1;0;0" keyTimes="0;.42;.5;.92;1" calcMode="linear" path="M${mov}"/></g>`;
      poner(60, rieles, "mina");

      /* ---------- Planta, del mineral grueso al concentrado ---------- */
      const Y = 11.3;
      // tolva de gruesos sobre patas
      let tolva = [[49.7, Y - 0.5], [50.9, Y - 0.5], [49.7, Y + 0.5], [50.9, Y + 0.5]].map(([x, y]) => ln([x, y, 0], [x, y, 1.6], "upole")).join("");
      tolva += poly([[49.6, Y - 0.6, 1.6], [51.0, Y - 0.6, 1.6], [50.5, Y - 0.15, 1.05], [50.1, Y - 0.15, 1.05]], "steel3") + box(49.6, Y - 0.6, 1.6, 1.4, 1.2, 0.7, "steel", { brick: false, shadow: false });
      poner(50.3 + Y, tolva, "tolva");
      // chancadora de quijada
      let chanc = box(48.2, Y - 0.45, 0, 1.1, 0.9, 0.85, "eqR", { brick: false });
      { const [a, b] = pt(49.3, Y, 0.5); chanc += `<ellipse cx="${a}" cy="${b}" rx="5" ry="8" fill="#6d777c" stroke="#2a211a" stroke-width=".8"/>`; }
      poner(48.7 + Y + 0.1, chanc, "chancado");
      // faja transportadora que sube a la zaranda
      const fj = (x1, z1, x2, z2, y = Y) => {
        let s = poly([[x1, y - 0.16, z1], [x2, y - 0.16, z2], [x2, y + 0.16, z2], [x1, y + 0.16, z1]], "faja");
        s += `<path class="mineral" d="${camino([[x1, y, z1 + 0.05], [x2, y, z2 + 0.05]])}"/>`;
        for (let k = 1; k < 4; k++) { const x = x1 + (x2 - x1) * k / 4, z = z1 + (z2 - z1) * k / 4; s += ln([x, y, 0], [x, y, z], "upole"); }
        return s;
      };
      poner(47.4 + Y, fj(48.2, 0.55, 46.5, 2.0), "chancado");
      // zaranda vibratoria
      let zar = [[45.5, Y - 0.35], [46.5, Y - 0.35], [45.5, Y + 0.35], [46.5, Y + 0.35]].map(([x, y]) => ln([x, y, 0], [x, y, 1.7], "upole")).join("");
      zar += `<g class="vibra">${poly([[45.4, Y - 0.4, 1.75], [46.6, Y - 0.4, 2.05], [46.6, Y + 0.4, 2.05], [45.4, Y + 0.4, 1.75]], "steel3")}${box(45.4, Y + 0.38, 1.6, 1.2, 0.06, 0.32, "eqV", { brick: false, shadow: false })}</g>`;
      poner(46 + Y, zar, "cribado");
      // tolva de finos
      poner(44.7 + Y, cyl(44.7, Y, 0, 0.5, 2.3, "steel", "url(#gMetal)"), "cribado");
      poner(44.0 + Y, fj(44.2, 0.35, 43.1, 0.85), "molienda");
      // molino de bolas
      let molino = box(40.4, Y - 0.55, 0, 2.8, 1.1, 0.25, "conc", { brick: false });
      molino += hcyl(40.6, 42.8, Y, 0.25, 0.62, "mill");
      molino += box(42.95, Y - 0.25, 0.25, 0.4, 0.5, 0.45, "eqB", { brick: false, shadow: false });
      poner(41.8 + Y, molino, "molienda");
      // hidrociclón en su plataforma
      let ciclon = [[39.4, Y - 0.25], [39.9, Y - 0.25], [39.4, Y + 0.25], [39.9, Y + 0.25]].map(([x, y]) => ln([x, y, 0], [x, y, 1.4], "upole")).join("");
      ciclon += box(39.3, Y - 0.35, 1.4, 0.7, 0.7, 0.08, "steel", { brick: false, shadow: false });
      ciclon += cyl(39.65, Y, 1.48, 0.2, 0.42, "steel", "url(#gMetal)", false);
      { const [a, b] = pt(39.65, Y, 1.48); ciclon += `<path d="M${a - 6.8} ${b}L${a} ${b + 16}L${a + 6.8} ${b}Z" fill="#8f989c" stroke="#2a211a" stroke-width=".6"/>`; }
      ciclon += `<path class="tubo" d="${camino([[40.6, Y, 0.55], [40.2, Y, 0.55], [40.2, Y, 2.1], [39.65, Y, 2.1]])}"/><path class="pulpaflujo" d="${camino([[40.6, Y, 0.55], [40.2, Y, 0.55], [40.2, Y, 2.1], [39.65, Y, 2.1]])}"/>`;
      poner(39.6 + Y, ciclon, "molienda");
      // celdas de flotación con su espuma y burbujas
      const YC = 12.3;
      let celdas = `<path class="tubo" d="${camino([[39.65, Y, 1.2], [39.65, YC, 1.2], [39.25, YC, 1.0]])}"/>`;
      for (let i = 0; i < 4; i++) {
        const x = 38.4 - i * 0.78;
        celdas += box(x, YC - 0.4, 0, 0.7, 0.8, 0.85, "celda", { brick: false });
        celdas += ln([x + 0.35, YC, 0.85], [x + 0.35, YC, 1.25], "upole") + box(x + 0.25, YC - 0.1, 1.2, 0.2, 0.2, 0.16, "eqB", { brick: false, shadow: false });
        for (let k = 0; k < 4; k++) { const [a, b] = pt(x + 0.15 + (k % 2) * 0.4, YC - 0.2 + Math.floor(k / 2) * 0.4, 0.86); celdas += `<circle class="burbuja" cx="${a}" cy="${b}" r="${1.4 + (k % 3) * 0.5}" style="animation-delay:${(-(i * 4 + k) * 0.37).toFixed(2)}s"/>`; }
      }
      // reactivos: xantato y espumante
      celdas += cyl(38.9, 11.55, 0, 0.22, 0.75, "eqY", "#D9AE4C") + cyl(38.3, 11.55, 0, 0.22, 0.75, "eqV", "#5E9C8B");
      poner(36.9 + YC, celdas, "flotacion");
      // espesador con su rastra girando
      let esp = cyl(35.2, 13.0, 0, 1.05, 0.55, "conc", "url(#gStone)");
      { const [a, b] = pt(35.2, 13.0, 0.55), rx = 1.05 * K.U * 1.414 * 0.92;
        esp += `<ellipse class="agua" cx="${a}" cy="${b}" rx="${rx.toFixed(1)}" ry="${(rx / 2).toFixed(1)}"/>`;
        esp += `<g transform="translate(${a} ${b}) scale(1 .5)"><g><path class="rastra" d="M${-rx} 0H${rx}M0 ${-rx}V${rx}"/><animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="14s" repeatCount="indefinite"/></g></g>`;
        esp += `<path class="rastra" d="M${a - rx} ${b}H${a + rx}" style="stroke-width:2.4"/>`; }
      esp += `<path class="tubo" d="${camino([[36.1, YC, 0.4], [35.9, 13.0, 0.6]])}"/>`;
      poner(35.2 + 13.0, esp, "espesado");
      // filtro y cancha de concentrado
      poner(34.6 + 11.2, box(34.2, 10.9, 0, 0.8, 0.6, 0.6, "eqB", { brick: false }) + `<path class="tubo" d="${camino([[35.0, 12.2, 0.3], [34.6, 11.5, 0.3]])}"/>`, "espesado");
      { const [a, b] = pt(33.95, 12.2, 0); poner(33.9 + 12.3, `<path class="pila pila2" d="M${a - 26} ${b}Q${a} ${b - 24} ${a + 26} ${b}Q${a} ${b + 12} ${a - 26} ${b}Z"/>`, "despacho"); }
      // camión que se lleva el concentrado por la Panamericana
      poner(33.3 + 13.6, box(33.45, 13.0, 0.02, 0.5, 0.45, 0.5, "eqY", { brick: false }) + box(33.45, 13.45, 0.02, 0.5, 1.1, 0.6, "steel", { brick: false }), "despacho");
      // sala de control de la planta
      let sala = box(46.3, 13.0, 0, 1.6, 1.0, 0.8, "conc", { brick: false });
      sala += K.onL(14.0, 46.4, 0.25, `<rect class="ventana" x="2" y="-8" width="34" height="7"/>`);
      sala += ln([47.7, 13.2, 0.8], [47.7, 13.2, 1.8], "upole");
      poner(46.9 + 13.5, sala, "control");
      // gente trabajando
      poner(48 + 12.6, person(48.0, 12.6) + person(42.4, 12.7) + person(37.2, 13.5) + tree(44.6, 9.8, 0.8), "planta");

      items.sort((a, b) => a.prof - b.prof);
      let cuerpo = "", zona = null;
      items.forEach((it) => {
        if (it.zona !== zona) { if (zona) cuerpo += "</g>"; cuerpo += `<g class="zona-extra" data-zona="${it.zona}">`; zona = it.zona; }
        cuerpo += it.svg;
      });
      if (zona) cuerpo += "</g>";
      return suelo + K.shTake() + cuerpo;
    });
  }

  return { css, dibujar };
})();
