// Mapa muscular anatómico (vista anterior y posterior, cuerpo de mujer u hombre).
// Trazos: js/cuerpos.js (react-native-body-highlighter, MIT). Estilo, brillo y etiquetas: Marea.
//
// bodySVG({ primarios, secundarios, etiquetas, sexo })  → resalta músculos de un ejercicio
// bodySVG({ intensidad: { pecho: 0..1 }, sexo })        → mapa de calor
// bodySVG({ seleccion: 'pecho', tocable: true })        → mapa para elegir un músculo
// etiquetar(raiz)  → coloca las etiquetas (llamar cuando el SVG ya está visible en pantalla)

import { MUSCULOS } from './data.js?v=8';
import { CUERPOS } from './cuerpos.js?v=8';

// Partes del trazo original → músculos de Marea
const MAPA = {
  chest: 'pecho', obliques: 'oblicuos', abs: 'abdomen', biceps: 'biceps', triceps: 'triceps',
  trapezius: 'trapecio', deltoids: 'hombros', adductors: 'aductores', quadriceps: 'cuadriceps',
  calves: 'pantorrillas', tibialis: 'pantorrillas', forearm: 'antebrazos', 'upper-back': 'dorsales',
  'lower-back': 'espalda_baja', gluteal: 'gluteos', hamstring: 'isquios',
};
const PIEL = new Set(['head', 'hands', 'feet', 'knees', 'ankles']);

const DEFS = `
  <defs>
    <linearGradient id="mg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#e98276"/><stop offset=".5" stop-color="#cf4d43"/><stop offset="1" stop-color="#9c2f2b"/>
    </linearGradient>
    <linearGradient id="skin" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#f4d6c4"/><stop offset="1" stop-color="#ddb096"/>
    </linearGradient>
    <pattern id="fib" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(14)">
      <line x1="0" y1="0" x2="0" y2="9" stroke="#4e0f0d" stroke-opacity=".22" stroke-width="2.2"/>
    </pattern>
    <filter id="glow" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="11" result="b"/>
      <feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>`;

function cuerpo(sexo) {
  return CUERPOS[sexo === 'mujer' ? 'mujer' : 'hombre'];
}

function dibujarVista(vista, opts) {
  const { primarios = [], secundarios = [], intensidad = null, etiquetas = false, seleccion = null } = opts;
  const datos = cuerpo(opts.sexo)[vista];
  const [vx, vy, vw, vh] = datos.vb.split(' ').map(Number);

  const piezas = datos.parts.map((parte) => {
    const m = MAPA[parte.slug];
    if (parte.slug === 'hair') return parte.d.map((d) => `<path class="hair" d="${d}"/>`).join('');
    if (PIEL.has(parte.slug)) return parte.d.map((d) => `<path class="skin" d="${d}"/>`).join('');
    if (!m) return parte.d.map((d) => `<path class="m deco" d="${d}"/><path class="fib" d="${d}"/>`).join('');

    let cls = 'm', style = '';
    if (intensidad) {
      const v = Math.min(1, intensidad[m] || 0);
      if (v >= 0.1) {
        cls += ' heat';
        const pct = Math.round(35 + 65 * v);
        style = ` style="fill:color-mix(in srgb, var(--hl) ${pct}%, #f2f4fa)${v > 0.6 ? ';filter:url(#glow)' : ''}"`;
      }
    } else if (primarios.includes(m) || seleccion === m) cls += ' p';
    else if (secundarios.includes(m)) cls += ' s';
    return parte.d.map((d) => `<path class="${cls}" data-m="${m}" d="${d}"${style}><title>${MUSCULOS[m]}</title></path><path class="fib" d="${d}"/>`).join('');
  }).join('');

  const hayResaltado = !intensidad && (primarios.length || secundarios.length || seleccion);
  const extra = 420; // espacio para etiquetas
  const vb = etiquetas
    ? (vista === 'frente' ? `${vx - extra} ${vy} ${vw + extra} ${vh}` : `${vx} ${vy} ${vw + extra} ${vh}`)
    : datos.vb;
  const activos = etiquetas ? JSON.stringify([...new Set([...primarios, ...secundarios])].map((m) => [m, primarios.includes(m) ? 1 : 0])) : '';

  return `
    <svg viewBox="${vb}" class="${hayResaltado ? 'hl' : ''}" data-vista="${vista}" data-base="${datos.vb}"
      ${etiquetas ? `data-etiquetas='${activos}'` : ''} role="img" aria-label="Cuerpo, vista ${vista === 'frente' ? 'anterior' : 'posterior'}">
      ${DEFS}
      ${datos.outline ? `<path class="silueta" d="${datos.outline}"/>` : ''}
      ${piezas}
      ${datos.outline ? `<path class="contorno" d="${datos.outline}"/>` : ''}
    </svg>`;
}

export function bodySVG(opts = {}) {
  const fig = (vista, titulo) => `<figure>${dibujarVista(vista, opts)}<figcaption>${titulo}</figcaption></figure>`;
  const clases = ['bodies', opts.etiquetas ? 'con-etiquetas' : '', opts.tocable ? 'tocable' : ''].join(' ');
  return `<div class="${clases}">${fig('frente', 'Vista anterior')}${fig('espalda', 'Vista posterior')}</div>`;
}

// Coloca etiquetas con líneas guía junto a los músculos activos.
// Necesita que el SVG esté en pantalla (usa getBBox).
export function etiquetar(raiz = document) {
  raiz.querySelectorAll('svg[data-etiquetas]').forEach((svg) => {
    if (svg.dataset.listo) return;
    const [vx, , vw, vh] = svg.dataset.base.split(' ').map(Number);
    const cx = vx + vw / 2;
    const lado = svg.dataset.vista === 'frente' ? -1 : 1;
    const activos = JSON.parse(svg.dataset.etiquetas || '[]');
    const items = [];
    for (const [m, prim] of activos) {
      const cajas = [...svg.querySelectorAll(`path.m[data-m="${m}"]`)].map((p) => p.getBBox()).filter((b) => b.width > 0);
      if (!cajas.length) continue;
      const exteriores = cajas.filter((b) => (b.x + b.width / 2 - cx) * lado > 0);
      const usar = exteriores.length ? exteriores : cajas;
      const x0 = Math.min(...usar.map((b) => b.x)), x1 = Math.max(...usar.map((b) => b.x + b.width));
      const y0 = Math.min(...usar.map((b) => b.y)), y1 = Math.max(...usar.map((b) => b.y + b.height));
      items.push({ m, prim, x: (x0 + x1) / 2, y: (y0 + y1) / 2 });
    }
    if (!items.length) { svg.dataset.listo = '1'; return; }
    items.sort((a, b) => a.y - b.y);
    let ultimo = -Infinity;
    const gap = vh * 0.05;
    items.forEach((it) => { it.ty = Math.max(it.y, ultimo + gap); ultimo = it.ty; });
    const borde = cx + lado * (vw / 2 + 18);
    const tx = borde + lado * 26;
    const html = items.map((it) => `
      <g class="lbl ${it.prim ? 'prim' : ''}">
        <circle cx="${it.x}" cy="${it.y}" r="7"/>
        <polyline points="${it.x},${it.y} ${borde},${it.ty} ${tx - lado * 8},${it.ty}"/>
        <text x="${tx}" y="${it.ty + 17}" text-anchor="${lado < 0 ? 'end' : 'start'}">${MUSCULOS[it.m]}</text>
      </g>`).join('');
    svg.insertAdjacentHTML('beforeend', html);
    svg.dataset.listo = '1';
  });
}
