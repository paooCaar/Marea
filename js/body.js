// Mapa muscular en SVG (vista frontal y posterior).
// bodySVG({ primarios, secundarios }) resalta músculos de un ejercicio.
// bodySVG({ intensidad: { pecho: 0..1, ... } }) pinta un mapa de calor de la semana.

import { MUSCULOS } from './data.js';

const E = (m, cx, cy, rx, ry, rot = 0) =>
  `<ellipse class="m" data-m="${m}" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${cx} ${cy})"><title>${MUSCULOS[m]}</title></ellipse>`;
const R = (m, x, y, w, h, r = 8) =>
  `<rect class="m" data-m="${m}" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"><title>${MUSCULOS[m]}</title></rect>`;

const silueta = `
  <circle class="body-base" cx="100" cy="34" r="21"/>
  <rect class="body-base" x="91" y="52" width="18" height="16" rx="5"/>
  <path class="body-base" d="M60 74 Q100 64 140 74 L146 120 L134 210 L66 210 L54 120 Z"/>
  <rect class="body-base" x="38" y="82" width="22" height="84" rx="11" transform="rotate(8 49 124)"/>
  <rect class="body-base" x="140" y="82" width="22" height="84" rx="11" transform="rotate(-8 151 124)"/>
  <rect class="body-base" x="32" y="160" width="20" height="64" rx="10" transform="rotate(6 42 192)"/>
  <rect class="body-base" x="148" y="160" width="20" height="64" rx="10" transform="rotate(-6 158 192)"/>
  <path class="body-base" d="M66 205 L134 205 L132 240 L104 246 L96 246 L68 240 Z"/>
  <rect class="body-base" x="67" y="226" width="30" height="170" rx="14"/>
  <rect class="body-base" x="103" y="226" width="30" height="170" rx="14"/>
`;

const FRENTE = `
  ${silueta}
  ${E('hombros', 62, 90, 15, 13, -20)}${E('hombros', 138, 90, 15, 13, 20)}
  ${E('pecho', 84, 106, 18, 13)}${E('pecho', 116, 106, 18, 13)}
  ${E('biceps', 50, 132, 9, 21, 8)}${E('biceps', 150, 132, 9, 21, -8)}
  ${E('antebrazos', 41, 190, 8, 26, 6)}${E('antebrazos', 159, 190, 8, 26, -6)}
  ${R('abdomen', 87, 124, 26, 76, 10)}
  ${E('oblicuos', 75, 165, 8, 26, -6)}${E('oblicuos', 125, 165, 8, 26, 6)}
  ${E('cuadriceps', 81, 278, 13, 44)}${E('cuadriceps', 119, 278, 13, 44)}
  ${E('aductores', 95, 252, 4, 22)}${E('aductores', 105, 252, 4, 22)}
  ${E('pantorrillas', 81, 360, 8, 24)}${E('pantorrillas', 119, 360, 8, 24)}
`;

const ESPALDA = `
  ${silueta}
  ${E('trapecio', 100, 80, 28, 11)}
  ${E('hombros', 62, 92, 14, 12, -20)}${E('hombros', 138, 92, 14, 12, 20)}
  ${E('dorsales', 80, 128, 15, 30, 10)}${E('dorsales', 120, 128, 15, 30, -10)}
  ${R('espalda_baja', 88, 160, 24, 40, 8)}
  ${E('triceps', 50, 132, 9, 21, 8)}${E('triceps', 150, 132, 9, 21, -8)}
  ${E('antebrazos', 41, 190, 8, 26, 6)}${E('antebrazos', 159, 190, 8, 26, -6)}
  ${E('gluteos', 86, 226, 16, 17)}${E('gluteos', 114, 226, 16, 17)}
  ${E('isquios', 82, 288, 12, 38)}${E('isquios', 118, 288, 12, 38)}
  ${E('pantorrillas', 82, 352, 11, 28)}${E('pantorrillas', 118, 352, 11, 28)}
`;

function colorear(svg, { primarios = [], secundarios = [], intensidad = null }) {
  return svg.replace(/class="m" data-m="(\w+)"/g, (full, m) => {
    if (intensidad) {
      const v = Math.min(1, intensidad[m] || 0);
      if (v <= 0) return full;
      // mezcla de rosa claro a rosa intenso
      const a = (0.25 + 0.75 * v).toFixed(2);
      return `class="m" data-m="${m}" style="fill: rgba(224,69,123,${a})"`;
    }
    if (primarios.includes(m)) return `class="m p" data-m="${m}"`;
    if (secundarios.includes(m)) return `class="m s" data-m="${m}"`;
    return full;
  });
}

export function bodySVG(opts = {}) {
  const fig = (titulo, contenido) => `
    <figure>
      <svg viewBox="20 0 160 410" role="img" aria-label="Cuerpo, vista ${titulo}">${colorear(contenido, opts)}</svg>
      <figcaption>${titulo}</figcaption>
    </figure>`;
  return `<div class="bodies">${fig('Frente', FRENTE)}${fig('Espalda', ESPALDA)}</div>`;
}
