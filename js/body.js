// Mapa muscular anatómico en SVG (vista frontal y posterior).
// Cada músculo se dibuja en la mitad derecha (x ≥ 0) y se refleja para el lado izquierdo.
// La silueta cambia según el sexo (hombros/cadera) y el color de resaltado sigue el tema.
//
// bodySVG({ primarios, secundarios, etiquetas, sexo })  → resalta músculos de un ejercicio
// bodySVG({ intensidad: { pecho: 0..1 }, sexo })        → mapa de calor de la semana

import { MUSCULOS } from './data.js';

// Proporciones: escala horizontal del tronco/brazos (up) y cadera/piernas (low)
const PROPORCION = {
  mujer: { up: 0.95, low: 1.07 },
  hombre: { up: 1.13, low: 0.97 },
  otro: { up: 1.04, low: 1.02 },
};

const TRONCO = new Set(['trapecio', 'hombros', 'pecho', 'biceps', 'triceps', 'antebrazos', 'abdomen', 'oblicuos', 'dorsales', 'espalda_baja', 'deco']);

// Silueta (tendones / piel) — mitad derecha
const BASE_SUP = 'M0,50 L9,50 L10,69 Q24,71 38,77 Q53,83 54,104 Q57,130 57,150 Q59,168 58,182 Q63,214 64,250 Q67,268 63,287 Q58,292 54,285 L50,262 Q46,230 46,206 Q44,192 45,183 L42,160 Q41,140 40,127 L38,127 Q31,163 28,195 L31,216 L0,216 Z';
const BASE_INF = 'M0,198 L28,198 Q38,212 41,236 Q43,282 34,330 Q37,345 33,353 Q37,386 26,421 Q33,432 30,439 L10,439 Q7,429 11,421 Q8,386 12,353 Q11,341 14,330 Q8,290 4,252 Q2,248 0,247 Z';

const FRENTE = [
  ['deco', 'M3,55 Q8,61 12,70 L9,71 Q5,63 2,58 Z'],
  ['trapecio', 'M10,62 Q22,69 37,77 Q25,79 12,75 Z'],
  ['hombros', 'M37,77 Q53,80 55,104 Q55,118 49,127 Q45,111 39,100 Q34,90 29,83 Z'],
  ['pecho', 'M2,84 Q17,79 31,84 Q40,92 42,108 Q40,122 30,126 Q15,129 2,122 Z'],
  ['biceps', 'M42,119 Q52,124 54,150 Q54,170 50,181 Q44,175 42,156 Q40,136 42,119 Z'],
  ['antebrazos', 'M46,185 Q58,187 60,211 Q62,235 58,255 Q54,257 51,255 Q48,231 46,211 Q44,196 46,185 Z'],
  ['abdomen', 'M2,129 L13,129 Q15,140 14,150 L2,150 Z'],
  ['abdomen', 'M2,153 L14,153 Q15,164 14,174 L2,174 Z'],
  ['abdomen', 'M2,177 L14,177 Q15,188 14,198 L2,198 Z'],
  ['abdomen', 'M2,201 L14,201 Q14,222 6,240 L2,242 Z'],
  ['oblicuos', 'M17,133 Q30,131 36,141 Q32,170 30,196 Q34,210 37,224 Q26,221 17,212 Q16,171 17,133 Z'],
  ['aductores', 'M4,252 Q14,250 22,253 Q17,280 14,292 Q8,280 4,258 Z'],
  ['cuadriceps', 'M40,241 Q45,282 36,326 Q32,331 28,327 Q31,290 31,252 Z'],
  ['cuadriceps', 'M30,246 Q32,286 27,326 Q22,331 19,322 Q16,286 23,252 Z'],
  ['cuadriceps', 'M14,291 Q22,301 22,322 Q18,332 13,328 Q10,310 14,291 Z'],
  ['pantorrillas', 'M28,355 Q32,381 25,413 L21,413 Q24,383 24,357 Z'],
  ['pantorrillas', 'M13,355 Q20,361 20,381 Q16,396 13,393 Q10,371 13,355 Z'],
];

const ESPALDA = [
  ['trapecio', 'M0,57 Q8,59 10,65 Q22,71 38,79 Q24,86 15,100 Q8,120 0,150 Z'],
  ['hombros', 'M38,78 Q53,81 55,104 Q55,118 49,127 Q43,109 31,95 Q32,84 38,78 Z'],
  ['dorsales', 'M15,103 Q24,93 33,97 Q40,108 38,121 Q26,123 16,117 Z'],
  ['dorsales', 'M10,150 Q14,123 20,121 Q34,123 39,129 Q34,161 28,192 Q20,200 12,198 Q12,175 10,150 Z'],
  ['espalda_baja', 'M1,140 Q7,150 9,170 Q11,200 10,228 L1,230 Z'],
  ['triceps', 'M42,119 Q52,123 55,149 Q55,169 50,181 Q44,177 42,156 Q40,136 42,119 Z'],
  ['antebrazos', 'M46,185 Q58,187 60,211 Q62,235 58,255 Q54,257 51,255 Q48,231 46,211 Q44,196 46,185 Z'],
  ['gluteos', 'M2,225 Q22,215 38,227 Q44,250 36,268 Q20,277 2,269 Z'],
  ['isquios', 'M20,277 Q30,277 36,271 Q38,301 32,328 Q26,333 22,331 Q20,301 20,277 Z'],
  ['isquios', 'M4,273 Q12,277 19,277 Q19,301 21,331 Q16,333 14,329 Q8,301 4,273 Z'],
  ['pantorrillas', 'M22,351 Q32,357 31,379 Q28,395 22,397 Q20,373 22,351 Z'],
  ['pantorrillas', 'M13,351 Q21,353 21,373 Q20,395 15,397 Q10,375 13,351 Z'],
  ['pantorrillas', 'M14,397 Q22,401 28,395 Q26,411 22,417 L14,417 Z'],
];

// Punto donde llega la línea de la etiqueta (coordenadas antes de escalar)
const ANCLAS = {
  frente: { trapecio: [22, 73], hombros: [47, 98], pecho: [22, 104], biceps: [48, 148], antebrazos: [54, 220], abdomen: [8, 164], oblicuos: [26, 180], aductores: [12, 268], cuadriceps: [32, 290], pantorrillas: [25, 385] },
  espalda: { trapecio: [12, 88], hombros: [47, 98], dorsales: [27, 160], espalda_baja: [5, 205], triceps: [48, 148], antebrazos: [54, 220], gluteos: [22, 246], isquios: [27, 302], pantorrillas: [24, 375] },
};

const DEFS = `
  <defs>
    <linearGradient id="mg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#e57a6c"/><stop offset=".55" stop-color="#cc4b42"/><stop offset="1" stop-color="#a5332f"/>
    </linearGradient>
    <radialGradient id="skin" cx=".45" cy=".35" r=".8">
      <stop offset="0" stop-color="#f3d2bf"/><stop offset="1" stop-color="#d9a98f"/>
    </radialGradient>
    <pattern id="fib" width="2.6" height="2.6" patternUnits="userSpaceOnUse" patternTransform="rotate(12)">
      <line x1="0" y1="0" x2="0" y2="2.6" stroke="#5c1412" stroke-opacity=".28" stroke-width=".7"/>
    </pattern>
    <filter id="glow" x="-60%" y="-60%" width="220%" height="220%">
      <feGaussianBlur stdDeviation="3.2" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>`;

function cabeza(vista, sexo) {
  const piel = '<ellipse class="skin" cx="0" cy="33" rx="15" ry="19"/>';
  const pelo = '#3b2a24';
  if (vista === 'frente') {
    const cap = sexo === 'hombre'
      ? `<path fill="${pelo}" d="M-15.5,29 Q-16,12 0,11 Q16,12 15.5,29 Q13,19 0,19 Q-13,19 -15.5,29 Z"/>`
      : `<path fill="${pelo}" d="M-16,36 Q-18,10 0,10 Q18,10 16,36 Q15,22 4,18 Q-6,17 -13,24 Q-15,28 -16,36 Z"/>`;
    return piel + cap;
  }
  const atras = `<ellipse fill="${pelo}" cx="0" cy="32" rx="15.5" ry="19.5"/>`;
  const cola = sexo === 'hombre' ? '' : `<path fill="${pelo}" d="M-5,42 Q0,40 5,42 Q7,58 2,70 Q0,72 -2,70 Q-7,58 -5,42 Z"/><circle fill="${pelo}" cx="0" cy="41" r="5"/>`;
  return piel + atras + cola;
}

function dibujarVista(vista, opts) {
  const { primarios = [], secundarios = [], intensidad = null, etiquetas = false } = opts;
  const p = PROPORCION[opts.sexo] || PROPORCION.mujer;
  const lista = vista === 'frente' ? FRENTE : ESPALDA;

  const espejo = (inner, sx) => `<g transform="scale(${sx},1)">${inner}</g><g transform="scale(${-sx},1)">${inner}</g>`;

  const musculo = ([m, d]) => {
    if (m === 'deco') return `<path class="m deco" d="${d}"/><path class="fib" d="${d}"/>`;
    let cls = 'm', style = '';
    if (intensidad) {
      const v = Math.min(1, intensidad[m] || 0);
      if (v >= 0.1) {
        cls += ' heat';
        const pct = Math.round(35 + 65 * v); // pastel (poco trabajo) → color intenso (mucho)
        style = ` style="fill:color-mix(in srgb, var(--hl) ${pct}%, #f2f4fa)${v > 0.6 ? ';filter:url(#glow)' : ''}"`;
      }
    } else if (primarios.includes(m)) cls += ' p';
    else if (secundarios.includes(m)) cls += ' s';
    return `<path class="${cls}" data-m="${m}" d="${d}"${style}><title>${MUSCULOS[m]}</title></path><path class="fib" d="${d}"/>`;
  };

  const sup = lista.filter(([m]) => TRONCO.has(m)).map(musculo).join('');
  const inf = lista.filter(([m]) => !TRONCO.has(m)).map(musculo).join('');

  // Etiquetas con líneas guía (lado exterior de cada figura)
  let labels = '';
  if (etiquetas) {
    const lado = vista === 'frente' ? -1 : 1;
    const activos = [...new Set([...primarios, ...secundarios])].filter((m) => ANCLAS[vista][m]);
    const items = activos
      .map((m) => {
        const [ax, ay] = ANCLAS[vista][m];
        const sx = TRONCO.has(m) ? p.up : p.low;
        return { m, x: ax * sx * lado, y: ay, prim: primarios.includes(m) };
      })
      .sort((a, b) => a.y - b.y);
    let ultimo = -Infinity;
    items.forEach((it) => { it.ty = Math.max(it.y, ultimo + 15); ultimo = it.ty; });
    const tx = 80 * lado;
    labels = items.map((it) => `
      <g class="lbl ${it.prim ? 'prim' : ''}">
        <circle cx="${it.x}" cy="${it.y}" r="1.8"/>
        <polyline points="${it.x},${it.y} ${tx - 6 * lado},${it.ty} ${tx - 2 * lado},${it.ty}"/>
        <text x="${tx}" y="${it.ty + 3.5}" text-anchor="${lado < 0 ? 'end' : 'start'}">${MUSCULOS[it.m]}</text>
      </g>`).join('');
  }

  const hayResaltado = !intensidad && (primarios.length || secundarios.length);
  const vb = etiquetas ? (vista === 'frente' ? '-158 0 234 446' : '-76 0 234 446') : '-78 0 156 446';
  return `
    <svg viewBox="${vb}" class="${hayResaltado ? 'hl' : ''}" role="img" aria-label="Cuerpo, vista ${vista}">
      ${DEFS}
      ${espejo(`<path class="base" d="${BASE_INF}"/>`, p.low)}
      ${espejo(`<path class="base" d="${BASE_SUP}"/>`, p.up)}
      ${cabeza(vista, opts.sexo)}
      ${espejo(inf, p.low)}
      ${espejo(sup, p.up)}
      ${labels}
    </svg>`;
}

export function bodySVG(opts = {}) {
  const fig = (vista, titulo) => `<figure>${dibujarVista(vista, opts)}<figcaption>${titulo}</figcaption></figure>`;
  return `<div class="bodies ${opts.etiquetas ? 'con-etiquetas' : ''}">${fig('frente', 'Vista anterior')}${fig('espalda', 'Vista posterior')}</div>`;
}
