// Animaciones de "cómo se hace": un maniquí 2D que repite el movimiento de cada ejercicio.
// Vista lateral (mirando a la derecha) para casi todos; vista frontal para abducción y elevaciones.
// Ángulos en grados: extremidades 0 = hacia abajo, positivo = hacia el frente.
//                    tronco 0 = hacia arriba, positivo = inclinado al frente.

const L = { torso: 52, muslo: 40, pierna: 40, brazo: 29, antebrazo: 27, pie: 13, cuello: 8, cabeza: 10 };
const G = 186; // línea del suelo
const VB = '0 -25 220 225';

const rad = (g) => (g * Math.PI) / 180;
const ext = (a, len) => [Math.sin(rad(a)) * len, Math.cos(rad(a)) * len];
const tro = (a, len) => [Math.sin(rad(a)) * len, -Math.cos(rad(a)) * len];
const sum = (p, v) => [p[0] + v[0], p[1] + v[1]];
const res = (p, v) => [p[0] - v[0], p[1] - v[1]];

// ---------- Definición de animaciones ----------
const PIE = (x, y = G) => ({ tipo: 'pie', x, y });
const CAD = (x, y) => ({ tipo: 'cadera', x, y });
const MANO = (x, y) => ({ tipo: 'mano', x, y });
const ROD = (x, y) => ({ tipo: 'rodilla', x, y });

export const ANIMACIONES = {
  sentadilla: {
    ancla: PIE(125), props: { mancuerna: true },
    A: { t: 5, m1: 0, p1: 0, b1: 15, a1: 165 }, B: { t: 38, m1: 88, p1: -28, b1: 25, a1: 160 },
    fases: ['Baja controlado, cadera atrás (2 s)', 'Sube empujando el piso (1 s)'], tiempos: [2, 1],
  },
  prensa: {
    ancla: CAD(70, 140), props: { respaldo: true, plataforma: true }, suelo: false,
    A: { t: -55, m1: 130, p1: 130, b1: 20, a1: 70 }, B: { t: -55, m1: 165, p1: 105, b1: 20, a1: 70 },
    fases: ['Baja la plataforma controlando (2 s)', 'Empuja sin bloquear las rodillas (1 s)'], tiempos: [2, 1],
  },
  bulgara: {
    ancla: PIE(130), props: { mancuerna: true, banca: [24, 152, 46, 34] },
    A: { t: 10, m1: 15, p1: -5, m2: -25, p2: -75, f2: 170, b1: 0, a1: 0 },
    B: { t: 25, m1: 80, p1: -15, m2: -10, p2: -139, f2: 170, b1: 0, a1: 0 },
    fases: ['Baja recto, la rodilla trasera hacia el piso (2 s)', 'Sube con la pierna de enfrente (1 s)'], tiempos: [2, 1],
  },
  zancada: {
    ancla: PIE(120), props: { mancuerna: true },
    A: { t: 3, m1: 0, p1: 0, m2: 0, p2: 0, b1: 0, a1: 0 }, B: { t: 8, m1: 85, p1: -8, m2: -15, p2: -95, f2: 40, b1: 0, a1: 0 },
    fases: ['Paso largo hacia atrás y baja (2 s)', 'Regresa empujando con la pierna de enfrente (1 s)'], tiempos: [2, 1],
  },
  step_up: {
    ancla: PIE(150, 146), props: { cajon: [105, 146, 60, 40] },
    A: { t: 15, m1: 85, p1: -10, m2: -12, p2: -12, b1: 10, a1: 10 }, B: { t: 3, m1: 0, p1: 0, m2: 25, p2: -15, b1: 0, a1: 0 },
    fases: ['Sube empujando con la pierna del cajón (1 s)', 'Baja lento y controlado (2 s)'], tiempos: [1, 2],
  },
  pantorrilla: {
    ancla: PIE(125, G - 12), props: { escalon: [96, G - 12, 60, 12] },
    A: { t: 0, m1: 0, p1: 0, f1: -25, b1: 8, a1: 40 }, B: { t: 0, m1: 0, p1: 0, f1: 35, b1: 8, a1: 40 },
    fases: ['Sube lo más alto posible (1 s)', 'Baja el talón estirando (2 s)'], tiempos: [1, 2],
  },
  rumano: {
    ancla: PIE(120), props: { barra: true },
    A: { t: 0, m1: 3, p1: -3, b1: 0, a1: 0 }, B: { t: 65, m1: 40, p1: -10, b1: -18, a1: -18 },
    fases: ['Cadera atrás, barra pegada a las piernas (2 s)', 'Empuja la cadera al frente (1 s)'], tiempos: [2, 1],
  },
  peso_muerto: {
    ancla: PIE(120), props: { barra: 'grande' },
    A: { t: 0, m1: 3, p1: -3, b1: 0, a1: 0 }, B: { t: 50, m1: 75, p1: -22, b1: -8, a1: -8 },
    fases: ['Baja la barra pegada a las piernas (2 s)', 'Empuja el piso y extiende la cadera (1 s)'], tiempos: [2, 1],
  },
  hip_thrust: {
    ancla: PIE(150), props: { banca: [36, 150, 42, 36], barra: true },
    A: { t: -64, m1: 127, p1: -15, b1: 64, a1: 64 }, B: { t: -90, m1: 90, p1: 0, b1: 90, a1: 90 },
    fases: ['Sube la cadera y aprieta glúteo (1 s)', 'Baja controlado (2 s)'], tiempos: [1, 2], empiezaEn: 'A',
  },
  puente: {
    ancla: PIE(130),
    A: { t: -90, m1: 135.5, p1: -35, b1: 90, a1: 90 }, B: { t: -112, m1: 110, p1: -20, b1: 90, a1: 90 },
    fases: ['Sube la cadera apretando glúteo (1 s)', 'Baja sin tocar del todo el piso (2 s)'], tiempos: [1, 2],
  },
  press_banca: {
    ancla: PIE(170), props: { banca: [40, 142, 100, 44], mancuerna: true },
    A: { t: -90, m1: 80, p1: 0, b1: 174, a1: 178 }, B: { t: -90, m1: 80, p1: 0, b1: 70, a1: 180 },
    fases: ['Baja controlado al pecho (2 s)', 'Empuja hacia arriba (1 s)'], tiempos: [2, 1],
  },
  press_inclinado: {
    ancla: CAD(110, 140), props: { respaldo: true, mancuerna: true },
    A: { t: -55, m1: 80, p1: 0, b1: 176, a1: 178 }, B: { t: -55, m1: 80, p1: 0, b1: 40, a1: 175 },
    fases: ['Baja a la parte alta del pecho (2 s)', 'Empuja hacia arriba (1 s)'], tiempos: [2, 1],
  },
  lagartijas: {
    ancla: PIE(40), suelo: true,
    A: { t: 71.5, m1: -71.5, p1: -71.5, f1: 90, b1: 0, a1: 0 }, B: { t: 82, m1: -82, p1: -82, f1: 90, b1: -60, a1: 48 },
    fases: ['Baja con el cuerpo recto (2 s)', 'Empuja el piso (1 s)'], tiempos: [2, 1],
  },
  press_militar: {
    ancla: CAD(100, 140), props: { banca: [70, 146, 60, 40], mancuerna: true },
    A: { t: 0, m1: 90, p1: 0, b1: 15, a1: 175 }, B: { t: 0, m1: 90, p1: 0, b1: 172, a1: 178 },
    fases: ['Empuja hacia arriba (1 s)', 'Baja hasta las orejas (2 s)'], tiempos: [1, 2],
  },
  fondos: {
    ancla: MANO(80, 146), props: { banca: [30, 146, 55, 40] },
    A: { t: 0, m1: 90, p1: 25, b1: 0, a1: 0 }, B: { t: 0, m1: 78, p1: 80, b1: -80, a1: 30 },
    fases: ['Baja doblando los codos hacia atrás (2 s)', 'Sube extendiendo los brazos (1 s)'], tiempos: [2, 1],
  },
  remo: {
    ancla: PIE(120), props: { mancuerna: true, banca: [140, 152, 55, 34] },
    A: { t: 80, m1: 15, p1: -10, b1: 0, a1: 0, b2: 4, a2: 4 }, B: { t: 80, m1: 15, p1: -10, b1: -140, a1: -10, b2: 4, a2: 4 },
    fases: ['Jala el codo hacia la cadera (1 s)', 'Baja estirando el brazo (2 s)'], tiempos: [1, 2],
  },
  jalon: {
    ancla: CAD(100, 140), props: { banca: [70, 146, 60, 40], cable: [null, -25], barraManos: true },
    A: { t: -12, m1: 90, p1: 0, b1: 172, a1: 175 }, B: { t: -12, m1: 90, p1: 0, b1: 10, a1: 165 },
    fases: ['Jala la barra al pecho, codos abajo (1 s)', 'Sube controlando (2 s)'], tiempos: [1, 2],
  },
  jalon_liga: {
    ancla: CAD(100, 140), props: { banca: [70, 146, 60, 40], liga: [null, -25] },
    A: { t: -12, m1: 90, p1: 0, b1: 172, a1: 175 }, B: { t: -12, m1: 90, p1: 0, b1: 10, a1: 165 },
    fases: ['Jala los codos hacia las costillas (1 s)', 'Regresa controlando la liga (2 s)'], tiempos: [1, 2],
  },
  dominadas: {
    ancla: MANO(110, 5), suelo: false, props: { barraFija: 5 },
    A: { t: 0, m1: 0, p1: -40, b1: 180, a1: 180 }, B: { t: -8, m1: 2, p1: -40, b1: 15, a1: 165 },
    fases: ['Sube hasta pasar la barbilla (1 s)', 'Baja completo y controlado (2 s)'], tiempos: [1, 2],
  },
  curl: {
    ancla: PIE(115), props: { mancuerna: true },
    A: { t: 0, m1: 0, p1: 0, b1: 3, a1: 3 }, B: { t: 0, m1: 0, p1: 0, b1: 8, a1: 155 },
    fases: ['Sube sin mover los codos (1 s)', 'Baja lento (2 s)'], tiempos: [1, 2],
  },
  extension_triceps: {
    ancla: PIE(110), props: { mancuerna: true },
    A: { t: 0, m1: 0, p1: 0, b1: 178, a1: 178 }, B: { t: 0, m1: 0, p1: 0, b1: 172, a1: -15 },
    fases: ['Baja detrás de la cabeza (2 s)', 'Extiende sin abrir los codos (1 s)'], tiempos: [2, 1],
  },
  face_pull: {
    ancla: PIE(100), props: { cable: [215, null] },
    A: { t: 0, m1: 0, p1: 0, b1: 95, a1: 92 }, B: { t: 0, m1: 0, p1: 0, b1: -95, a1: 150 },
    fases: ['Jala hacia la cara, codos altos (1 s)', 'Regresa estirando (2 s)'], tiempos: [1, 2],
  },
  pallof: {
    ancla: PIE(110), props: { liga: [-10, null] },
    A: { t: 0, m1: 5, p1: -5, b1: 30, a1: 120 }, B: { t: 0, m1: 5, p1: -5, b1: 92, a1: 92 },
    fases: ['Empuja al frente sin girar el torso (1 s)', 'Sostén 2 s y regresa'], tiempos: [1, 2],
  },
  plancha: {
    ancla: PIE(45),
    A: { t: 82.6, m1: -82.6, p1: -82.6, f1: 90, b1: 0, a1: 90 }, B: { t: 81.8, m1: -83.4, p1: -83.4, f1: 90, b1: 0, a1: 90 },
    fases: ['Sostén con el cuerpo recto', 'Respira sin soltar el abdomen'], tiempos: [2, 2],
  },
  plancha_lateral: {
    ancla: PIE(40), ocultarAntebrazo: true,
    A: { t: 62, m1: -73, p1: -78, b1: 0, a1: 0, b2: 180, a2: 180 }, B: { t: 77, m1: -77, p1: -77, b1: 0, a1: 0, b2: 180, a2: 180 },
    fases: ['Sube la cadera hasta alinear el cuerpo (1 s)', 'Sostén sin dejar caer la cadera'], tiempos: [1, 2],
  },
  dead_bug: {
    ancla: CAD(120, 172),
    A: { t: -90, m1: 180, p1: 90, m2: 180, p2: 90, b1: 180, a1: 180, b2: 180, a2: 180 },
    B: { t: -90, m1: 102, p1: 95, m2: 180, p2: 90, b1: 180, a1: 180, b2: -95, a2: -95 },
    fases: ['Extiende brazo y pierna contrarios (2 s)', 'Regresa al centro (1 s)'], tiempos: [2, 1],
  },
  curl_femoral: {
    ancla: CAD(80, 130), props: { asiento: [60, 136, 70, 10], rodillo: true }, suelo: false,
    A: { t: -10, m1: 90, p1: 60, b1: 20, a1: 60 }, B: { t: -10, m1: 90, p1: -40, b1: 20, a1: 60 },
    fases: ['Flexiona las rodillas (1 s)', 'Regresa lento (2 s)'], tiempos: [1, 2],
  },
  nordico: {
    ancla: ROD(100, G - 5), props: { tobillos: true },
    A: { t: 0, m1: 0, p1: -90, b1: 20, a1: 20 }, B: { t: 55, m1: -55, p1: -90, b1: 60, a1: 75 },
    fases: ['Déjate caer lo más lento posible (3 s)', 'Amortigua con las manos y regresa'], tiempos: [3, 1.5],
  },
  // Vista frontal
  abduccion: {
    vista: 'frente',
    A: { rod: 12, brazo: 18, sentado: 1 }, B: { rod: 30, brazo: 18, sentado: 1 },
    fases: ['Abre las rodillas contra la liga (1 s)', 'Regresa controlando (2 s)'], tiempos: [1, 2],
  },
  laterales: {
    vista: 'frente',
    A: { rod: 8, brazo: 10, sentado: 0 }, B: { rod: 8, brazo: 86, sentado: 0 },
    fases: ['Sube los brazos a la altura de los hombros (1 s)', 'Baja lento (2–3 s)'], tiempos: [1, 2.5],
  },
};

// Ejercicio → animación
export const ANIM_DE = {
  sentadilla: 'sentadilla', prensa: 'prensa', sentadilla_bulgara: 'bulgara', zancada: 'zancada', step_up: 'step_up',
  pantorrilla: 'pantorrilla', peso_muerto_rumano: 'rumano', peso_muerto: 'peso_muerto', hip_thrust: 'hip_thrust',
  puente_gluteo: 'puente', abduccion: 'abduccion', curl_femoral: 'curl_femoral', nordico: 'nordico',
  press_banca: 'press_banca', press_inclinado: 'press_inclinado', lagartijas: 'lagartijas', press_militar: 'press_militar',
  elevaciones_laterales: 'laterales', fondos_banca: 'fondos', remo: 'remo', jalon: 'jalon', jalon_liga: 'jalon_liga',
  dominadas: 'dominadas', face_pull: 'face_pull', curl: 'curl', curl_martillo: 'curl', extension_triceps: 'extension_triceps',
  plancha: 'plancha', plancha_lateral: 'plancha_lateral', dead_bug: 'dead_bug', pallof: 'pallof',
};

// ---------- Cálculo del esqueleto ----------
function esqueleto(def, P) {
  const v = (k, d) => (P[k] ?? d);
  const t = v('t', 0), m1 = v('m1', 0), p1 = v('p1', 0), b1 = v('b1', 0), a1 = v('a1', 0);
  const m2 = v('m2', m1), p2 = v('p2', p1), b2 = v('b2', b1), a2 = v('a2', a1);
  const f1 = v('f1', 0), f2 = v('f2', f1);
  const an = def.ancla;
  let cadera;
  if (an.tipo === 'pie') {
    const tobillo = [an.x - L.pie * Math.cos(rad(f1)), an.y - L.pie * Math.sin(rad(f1)) - 3];
    const rodilla = res(tobillo, ext(p1, L.pierna));
    cadera = res(rodilla, ext(m1, L.muslo));
  } else if (an.tipo === 'rodilla') {
    cadera = res([an.x, an.y], ext(m1, L.muslo));
  } else if (an.tipo === 'mano') {
    const codo = res([an.x, an.y], ext(a1, L.antebrazo));
    const hombro = res(codo, ext(b1, L.brazo));
    cadera = res(hombro, tro(t, L.torso));
  } else cadera = [an.x, an.y];

  const pierna = (m, p, f) => {
    const rod = sum(cadera, ext(m, L.muslo));
    const tob = sum(rod, ext(p, L.pierna));
    const punta = sum(tob, [L.pie * Math.cos(rad(f)), L.pie * Math.sin(rad(f))]);
    return { rod, tob, punta };
  };
  const hombro = sum(cadera, tro(t, L.torso));
  const brazo = (b, a) => {
    const codo = sum(hombro, ext(b, L.brazo));
    return { codo, mano: sum(codo, ext(a, L.antebrazo)) };
  };
  return {
    cadera, hombro,
    cuello: sum(hombro, tro(t, L.cuello)),
    cabeza: sum(hombro, tro(t, L.cuello + L.cabeza)),
    l1: pierna(m1, p1, f1), l2: pierna(m2, p2, f2),
    br1: brazo(b1, a1), br2: brazo(b2, a2),
  };
}

// ---------- Dibujo ----------
const SEG = {
  torso: ['pecho', 'abdomen', 'oblicuos', 'dorsales', 'espalda_baja', 'trapecio'],
  cadera: ['gluteos'],
  muslo: ['cuadriceps', 'isquios', 'aductores'],
  pierna: ['pantorrillas'],
  brazo: ['biceps', 'triceps'],
  hombro: ['hombros'],
  antebrazo: ['antebrazos'],
};

function clase(seg, activos) {
  if (SEG[seg].some((m) => activos.p.includes(m))) return 'on';
  if (SEG[seg].some((m) => activos.s.includes(m))) return 'on2';
  return '';
}

const ln = (a, b, w, cls = '') => `<line class="seg ${cls}" x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke-width="${w}"/>`;
const ci = (c, r, cls = '') => `<circle class="seg ${cls}" cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="${r}"/>`;

function mancuerna(c, vertical = false) {
  const [x, y] = c;
  return vertical
    ? `<g class="prop"><rect x="${x - 2}" y="${y - 9}" width="4" height="18" rx="1"/><rect x="${x - 5}" y="${y - 11}" width="10" height="5" rx="2"/><rect x="${x - 5}" y="${y + 6}" width="10" height="5" rx="2"/></g>`
    : `<g class="prop"><rect x="${x - 9}" y="${y - 2}" width="18" height="4" rx="1"/><rect x="${x - 11}" y="${y - 5}" width="5" height="10" rx="2"/><rect x="${x + 6}" y="${y - 5}" width="5" height="10" rx="2"/></g>`;
}

function dibujarLateral(def, P, activos) {
  const s = esqueleto(def, P);
  const pr = def.props || {};
  let fondo = '', frente = '';
  if (def.suelo !== false) fondo += `<line class="suelo" x1="0" y1="${G}" x2="220" y2="${G}"/>`;
  const rect = (r, cls = 'mueble') => `<rect class="${cls}" x="${r[0]}" y="${r[1]}" width="${r[2]}" height="${r[3]}" rx="3"/>`;
  if (pr.banca) fondo += rect(pr.banca);
  if (pr.cajon) fondo += rect(pr.cajon);
  if (pr.escalon) fondo += rect(pr.escalon);
  if (pr.asiento) fondo += rect(pr.asiento);
  if (pr.respaldo) {
    const dir = res(s.hombro, s.cadera), n = Math.hypot(...dir), u = [dir[0] / n, dir[1] / n];
    const off = [-u[1] * -7, u[0] * -7];
    const a = sum(s.cadera, off), b = sum(sum(s.hombro, [u[0] * 14, u[1] * 14]), off);
    fondo += `<line class="mueble-l" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke-width="9"/>`;
    fondo += `<line class="mueble-l" x1="${s.cadera[0] - 10}" y1="${s.cadera[1] + 8}" x2="${s.cadera[0] + 30}" y2="${s.cadera[1] + 8}" stroke-width="7"/>`;
  }
  if (pr.barraFija !== undefined) fondo += `<line class="mueble-l" x1="60" y1="${pr.barraFija}" x2="170" y2="${pr.barraFija}" stroke-width="4"/>`;
  const m1 = s.br1.mano;
  if (pr.cable || pr.liga) {
    const [cx, cy] = pr.cable || pr.liga;
    const fin = [cx ?? m1[0], cy ?? m1[1]];
    fondo += `<line class="${pr.liga ? 'liga' : 'cable'}" x1="${m1[0]}" y1="${m1[1]}" x2="${fin[0]}" y2="${fin[1]}"/>`;
  }
  if (pr.plataforma) {
    const p = s.l1.punta, d = [0.643, 0.766];
    frente += `<line class="mueble-l" x1="${p[0] - d[0] * 26}" y1="${p[1] - d[1] * 26}" x2="${p[0] + d[0] * 26}" y2="${p[1] + d[1] * 26}" stroke-width="6"/>`;
  }
  if (pr.rodillo) frente += `<circle class="mueble" cx="${s.l1.tob[0]}" cy="${s.l1.tob[1] + 6}" r="6"/>`;
  if (pr.tobillos) fondo += `<rect class="mueble" x="${s.l1.tob[0] - 8}" y="${s.l1.tob[1] - 9}" width="14" height="7" rx="2"/>`;

  // extremidades lejanas
  const lejos = `<g class="lejos">
      ${ln(s.cadera, s.l2.rod, 12)}${ln(s.l2.rod, s.l2.tob, 9.5)}${ln(s.l2.tob, s.l2.punta, 6)}
      ${ln(s.hombro, s.br2.codo, 8.5)}${def.ocultarAntebrazo && false ? '' : ln(s.br2.codo, s.br2.mano, 7)}
    </g>`;
  const cuerpo = `
      ${ln(s.cadera, s.hombro, 19, clase('torso', activos))}
      ${ci(s.cadera, 10.5, clase('cadera', activos))}
      ${ln(s.hombro, s.cuello, 7)}
      ${ci(s.cabeza, L.cabeza, 'cabeza')}`;
  const cerca = `
      ${ln(s.cadera, s.l1.rod, 13, clase('muslo', activos))}
      ${ln(s.l1.rod, s.l1.tob, 10, clase('pierna', activos))}
      ${ln(s.l1.tob, s.l1.punta, 6.5)}
      ${ci(s.hombro, 7.5, clase('hombro', activos))}
      ${ln(s.hombro, s.br1.codo, 9, clase('brazo', activos))}
      ${def.ocultarAntebrazo ? '' : ln(s.br1.codo, s.br1.mano, 7.5, clase('antebrazo', activos))}`;

  if (pr.mancuerna) frente += mancuerna(s.br1.mano, Math.abs(Math.sin(rad(P.a1 ?? 0))) < 0.5 && !pr.vertical ? false : true);
  if (pr.barra) {
    const r = pr.barra === 'grande' ? 16 : 12;
    frente += `<circle class="disco" cx="${m1[0]}" cy="${m1[1]}" r="${r}"/><circle class="prop" cx="${m1[0]}" cy="${m1[1]}" r="2.5"/>`;
  }
  if (pr.barraManos) frente += `<line class="mueble-l" x1="${m1[0] - 22}" y1="${m1[1]}" x2="${m1[0] + 22}" y2="${m1[1]}" stroke-width="3.5"/>`;
  return fondo + lejos + cuerpo + cerca + frente;
}

function dibujarFrente(def, P, activos) {
  const cx = 110;
  const sentado = P.sentado > 0.5;
  const yCad = sentado ? 128 : 112;
  const yHom = yCad - 52;
  const ancho = 17;
  let svg = `<line class="suelo" x1="0" y1="${G}" x2="220" y2="${G}"/>`;
  if (sentado) svg += `<rect class="mueble" x="${cx - 34}" y="${yCad + 8}" width="68" height="${G - yCad - 8}" rx="3"/>`;
  // piernas
  const piernas = [-1, 1].map((lado) => {
    const cad = [cx + lado * 9, yCad];
    if (sentado) {
      const rod = [cx + lado * (9 + P.rod), yCad + 4];
      const tob = [cx + lado * (12 + P.rod * 0.6), G - 4];
      return ln(cad, rod, 13, clase('cadera', activos) || clase('muslo', activos)) + ln(rod, tob, 10, clase('pierna', activos));
    }
    const tob = [cx + lado * P.rod * 1.2, G - 4];
    const rod = [(cad[0] + tob[0]) / 2, (cad[1] + tob[1]) / 2];
    return ln(cad, rod, 13, clase('muslo', activos)) + ln(rod, tob, 10, clase('pierna', activos));
  }).join('');
  if (sentado) svg += `<line class="liga" x1="${cx - 9 - P.rod}" y1="${yCad - 1}" x2="${cx + 9 + P.rod}" y2="${yCad - 1}"/>`;
  // brazos
  const brazos = [-1, 1].map((lado) => {
    const hom = [cx + lado * ancho, yHom + 4];
    const a = P.brazo;
    const codo = [hom[0] + lado * Math.sin(rad(a)) * L.brazo, hom[1] + Math.cos(rad(a)) * L.brazo];
    const a2 = a + (a > 30 ? 6 : 0);
    const mano = [codo[0] + lado * Math.sin(rad(a2)) * L.antebrazo, codo[1] + Math.cos(rad(a2)) * L.antebrazo];
    const pesa = !sentado ? mancuerna(mano, true) : '';
    return ci(hom, 8, clase('hombro', activos)) + ln(hom, codo, 9, clase('brazo', activos)) + ln(codo, mano, 7.5, clase('antebrazo', activos)) + pesa;
  }).join('');
  svg += piernas;
  svg += `<path class="seg ${clase('torso', activos)}" d="M${cx - ancho} ${yHom} L${cx + ancho} ${yHom} L${cx + 11} ${yCad} L${cx - 11} ${yCad} Z" stroke-width="6" stroke-linejoin="round"/>`;
  svg += ci([cx, yCad - 2], 0.1);
  svg += ln([cx, yHom], [cx, yHom - 8], 7) + ci([cx, yHom - 18], L.cabeza, 'cabeza');
  svg += brazos;
  return svg;
}

const suave = (x) => 0.5 - Math.cos(Math.PI * x) / 2;

function poseEn(def, ms) {
  const [t1, t2] = def.tiempos;
  const pausa = 350;
  const total = (t1 + t2) * 1000 + pausa * 2;
  const x = ms % total;
  let k, fase;
  if (x < t1 * 1000) { k = suave(x / (t1 * 1000)); fase = 0; }
  else if (x < t1 * 1000 + pausa) { k = 1; fase = 0; }
  else if (x < t1 * 1000 + pausa + t2 * 1000) { k = 1 - suave((x - t1 * 1000 - pausa) / (t2 * 1000)); fase = 1; }
  else { k = 0; fase = 1; }
  const P = {};
  const claves = new Set([...Object.keys(def.A), ...Object.keys(def.B)]);
  for (const c of claves) {
    const a = def.A[c] ?? def.B[c], b = def.B[c] ?? def.A[c];
    P[c] = a + (b - a) * k;
  }
  return { P, fase };
}

export function animacionHTML(ejercicioId, primarios = [], secundarios = []) {
  const clave = ANIM_DE[ejercicioId];
  if (!clave) return '';
  const def = ANIMACIONES[clave];
  return `
    <div class="anim" data-anim="${clave}" data-p="${primarios.join(',')}" data-s="${secundarios.join(',')}">
      <svg viewBox="${VB}" role="img" aria-label="Animación de cómo se hace el ejercicio"></svg>
      <div class="anim-pie">
        <span class="anim-fase">${def.fases[0]}</span>
        <button class="btn ghost small anim-pausa" type="button" aria-label="Pausar animación">⏸</button>
      </div>
    </div>`;
}

// Arranca todas las animaciones que haya dentro de `raiz`.
export function iniciarAnimaciones(raiz = document) {
  raiz.querySelectorAll('.anim[data-anim]:not([data-corriendo])').forEach((el) => {
    el.dataset.corriendo = '1';
    const def = ANIMACIONES[el.dataset.anim];
    const activos = { p: el.dataset.p.split(','), s: el.dataset.s.split(',') };
    const svg = el.querySelector('svg');
    const txt = el.querySelector('.anim-fase');
    const dibujar = def.vista === 'frente' ? dibujarFrente : dibujarLateral;
    let inicio = performance.now(), pausado = false, ultimo = 0, faseAnt = -1;
    el.querySelector('.anim-pausa').addEventListener('click', (e) => {
      pausado = !pausado;
      e.currentTarget.textContent = pausado ? '▶' : '⏸';
      if (!pausado) inicio = performance.now() - ultimo;
    });
    const cuadro = (ahora) => {
      if (!el.isConnected) return;
      if (!pausado) {
        ultimo = ahora - inicio;
        const { P, fase } = poseEn(def, ultimo);
        svg.innerHTML = dibujar(def, P, activos);
        if (fase !== faseAnt) { txt.textContent = def.fases[fase]; faseAnt = fase; }
      }
      requestAnimationFrame(cuadro);
    };
    requestAnimationFrame(cuadro);
  });
}

// Dibujo fijo de una animación en el punto k (0 = inicio, 1 = final). Útil para miniaturas y pruebas.
export function svgEstatico(clave, k = 0, primarios = [], secundarios = []) {
  const def = ANIMACIONES[clave];
  const P = {};
  for (const c of new Set([...Object.keys(def.A), ...Object.keys(def.B)])) {
    const a = def.A[c] ?? def.B[c], b = def.B[c] ?? def.A[c];
    P[c] = a + (b - a) * k;
  }
  const dibujar = def.vista === 'frente' ? dibujarFrente : dibujarLateral;
  return `<svg viewBox="${VB}">${dibujar(def, P, { p: primarios, s: secundarios })}</svg>`;
}
