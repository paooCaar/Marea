import { EJERCICIOS, MUSCULOS, GRUPOS, OBJETIVOS } from './data.js?v=8';
import { bodySVG as dibujarCuerpo, etiquetar } from './body.js?v=8';
import { animacionHTML, iniciarAnimaciones } from './animacion.js?v=8';
import { DEPORTES, ORDEN_DEPORTES } from './deportes.js?v=8';
import { ALIMENTOS, buscarAlimentos } from './alimentos.js?v=8';
import { planNutricion } from './nutricion.js?v=8';
import { CONFIG } from './config.js?v=8';
import { FASES, diaDelCiclo, faseDelDia, rangosFases, diasParaRegla, ritmoDiario } from './ciclo.js?v=8';
import { generarRutina } from './rutina.js?v=8';

/* ---------------- Almacenamiento local ---------------- */
const KEY = 'marea.v1';
const estadoInicial = { perfil: null, entrenos: [], comidas: [], checkins: {}, propuestas: [], reglas: [], privacidad: null };
let S = cargar();

function cargar() {
  try {
    const datos = { ...estadoInicial, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
    // Versiones anteriores solo guardaban la última regla: la pasamos al historial
    if (datos.perfil?.ultimaRegla && !(datos.reglas || []).length) datos.reglas = [datos.perfil.ultimaRegla];
    return datos;
  } catch {
    return { ...estadoInicial };
  }
}
function guardar() {
  try {
    localStorage.setItem(KEY, JSON.stringify(S));
  } catch (e) {
    toast('No se pudo guardar (almacenamiento lleno). Borra algunas fotos.');
  }
}

/* ---------------- Tema (claro / nocturno) y color por perfil ---------------- */
const bodySVG = (opts) => dibujarCuerpo({ sexo: S.perfil?.sexo || 'mujer', ...opts });

function temaActual() {
  if (S.tema) return S.tema;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}
function aplicarTema() {
  const root = document.documentElement;
  const tema = temaActual();
  root.dataset.theme = tema;
  root.dataset.sexo = S.perfil?.sexo || 'mujer';
  const btn = document.getElementById('tema-btn');
  if (btn) {
    btn.textContent = tema === 'dark' ? '☀︎' : '☾';
    btn.setAttribute('aria-label', tema === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo nocturno');
  }
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', tema === 'dark' ? '#0b0d12' : '#1f1a2e');
}

/* ---------------- Utilidades ---------------- */
const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
const hoyISO = () => new Date().toISOString().slice(0, 10);
const uid = () => Math.random().toString(36).slice(2, 10);
const esc = (s = '') => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ej = (id) => EJERCICIOS.find((e) => e.id === id);
const fechaCorta = (iso) => new Date(iso + 'T12:00:00').toLocaleDateString('es-MX', { weekday: 'short', day: 'numeric', month: 'short' });

function toast(msg) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2600);
}

function abrirModal(html) {
  $('#modal-body').innerHTML = html;
  $('#modal').classList.remove('hidden');
  $('.modal-card').scrollTop = 0;
  requestAnimationFrame(() => { etiquetar($('#modal')); iniciarAnimaciones($('#modal')); });
}
function cerrarModal() {
  $('#modal').classList.add('hidden');
}
$('#modal').addEventListener('click', (e) => {
  if (e.target.id === 'modal' || e.target.classList.contains('modal-close')) cerrarModal();
});

/* ---------------- Perfil y contexto hormonal ---------------- */
function contextoHormonal() {
  const p = S.perfil;
  if (!p) return null;
  if (p.sexo === 'mujer' && p.situacion === 'natural' && p.ultimaRegla) {
    const dur = Number(p.duracionCiclo) || 28;
    const dia = diaDelCiclo(p.ultimaRegla, dur);
    const fase = faseDelDia(dia, dur, Number(p.duracionRegla) || 5);
    const desde = Math.floor((new Date(hoyISO() + 'T12:00:00') - new Date(p.ultimaRegla + 'T12:00:00')) / 86400000);
    return { tipo: 'ciclo', dia, fase, dur, desde, retraso: desde - dur + 1 };
  }
  if (p.sexo === 'mujer') return { tipo: p.situacion || 'natural' };
  return { tipo: 'diario' };
}

function proteinaObjetivo() {
  const peso = Number(S.perfil?.peso) || 65;
  const factor = S.perfil?.objetivo === 'salud' ? 1.2 : 1.6;
  return Math.round(peso * factor);
}

/* ---------------- Cálculos de entrenamiento ---------------- */
function entrenosUltimosDias(n = 7) {
  const lim = Date.now() - n * 86400000;
  return S.entrenos.filter((e) => new Date(e.fecha + 'T12:00:00').getTime() >= lim);
}

function seriesPorMusculo(entrenos) {
  const v = {};
  for (const e of entrenos) {
    const x = ej(e.ejercicioId);
    if (!x) continue;
    const n = e.series.length;
    x.primarios.forEach((m) => (v[m] = (v[m] || 0) + n));
    x.secundarios.forEach((m) => (v[m] = (v[m] || 0) + n * 0.5));
  }
  return v;
}

function rangoSemanal() {
  const obj = S.perfil?.objetivo || 'musculo';
  if (obj === 'salud') return [6, 12];
  if (obj === 'fuerza') return [8, 15];
  return [10, 20];
}

/* ---------------- Retroalimentación ---------------- */
function retroalimentacion(entreno) {
  const x = ej(entreno.ejercicioId);
  const items = [];
  const obj = OBJETIVOS[S.perfil?.objetivo || 'musculo'];
  const [rMin, rMax] = obj.reps.split('–').map(Number);

  // 1) Progreso contra la sesión anterior
  const previo = S.entrenos
    .filter((e) => e.ejercicioId === entreno.ejercicioId && e.id !== entreno.id)
    .sort((a, b) => b.fecha.localeCompare(a.fecha))[0];
  const mejor = (e) => Math.max(...e.series.map((s) => (Number(s.peso) || 1) * (Number(s.reps) || 0)));
  if (previo) {
    const a = mejor(previo), b = mejor(entreno);
    if (b > a) items.push(['ok', `📈 ¡Progresaste! Tu mejor serie superó la del ${fechaCorta(previo.fecha)} (${a} → ${b} kg·reps).`]);
    else if (b === a) items.push(['blue', '➡️ Igualaste tu sesión anterior. La próxima intenta +1 repetición o +1–2 kg.']);
    else items.push(['blue', '↘️ Hoy hiciste un poco menos que la vez pasada. Es normal: sueño, estrés y fase hormonal influyen. Lo importante es la tendencia.']);
  } else {
    items.push(['blue', '🆕 Primera vez que registras este ejercicio: esta será tu referencia para medir progreso.']);
  }

  // 2) Repeticiones vs objetivo
  const repsProm = entreno.series.reduce((s, x) => s + Number(x.reps || 0), 0) / entreno.series.length;
  if (repsProm < rMin) items.push(['warn', `Tu objetivo es "${obj.nombre}" (${obj.reps} reps). Hiciste ~${repsProm.toFixed(0)}: baja un poco el peso.`]);
  else if (repsProm > rMax) items.push(['warn', `Hiciste ~${repsProm.toFixed(0)} reps; para "${obj.nombre}" (${obj.reps}) puedes subir el peso.`]);
  else items.push(['ok', `Repeticiones en el rango ideal para "${obj.nombre}" (${obj.reps}).`]);

  // 3) Esfuerzo percibido (RPE) + contexto hormonal
  const ctx = contextoHormonal();
  const rpe = Number(entreno.rpe);
  if (rpe <= 6) items.push(['blue', `RPE ${rpe}: te quedaron muchas repeticiones en reserva. Sube la carga la próxima vez.`]);
  else if (rpe <= 8) items.push(['ok', `RPE ${rpe}: zona ideal (1–3 repeticiones en reserva).`]);
  else {
    if (ctx?.tipo === 'ciclo' && (ctx.fase === 'menstrual' || ctx.fase === 'lutea')) {
      items.push(['warn', `RPE ${rpe} en fase ${FASES[ctx.fase].nombre.toLowerCase()}. Tu cuerpo puede necesitar más recuperación: considera bajar 5–10% la carga o descansar más entre series.`]);
    } else {
      items.push(['warn', `RPE ${rpe}: muy cerca del fallo. Úsalo con moderación para no acumular fatiga.`]);
    }
  }

  // 4) Volumen semanal de los músculos trabajados
  const vol = seriesPorMusculo(entrenosUltimosDias(7));
  const [vMin, vMax] = rangoSemanal();
  const resumen = x.primarios.map((m) => {
    const v = vol[m] || 0;
    const estado = v < vMin ? 'bajo' : v > vMax ? 'alto' : 'ideal';
    return `${MUSCULOS[m]}: ${v.toFixed(1)} series/semana (${estado})`;
  });
  items.push(['blue', '🗓️ ' + resumen.join(' · ') + `. Rango sugerido: ${vMin}–${vMax}.`]);

  // 5) Consejo según perfil
  const sexo = S.perfil?.sexo;
  if (x.perfil?.[sexo]) items.push(['', '💡 ' + x.perfil[sexo]]);

  // 6) Conexión con la comida de hoy
  const nut = planNutricion(S.perfil || {}, diaDeHoy(), comidasDeHoy());
  const faltaP = Math.max(0, Math.round(nut.p - nut.comido.p));
  items.push(['ok', faltaP > 15
    ? `🍽 Recupera bien: en las próximas 2 h come 20–40 g de proteína con carbohidratos. Aún puedes sumar unos ${faltaP} g de proteína hoy. <button class="linkbtn" data-go="comidas">Ver ideas</button>`
    : '🍽 ¡Bien! Ya casi completas tu proteína de hoy; acompaña con carbohidratos y agua para recuperar.']);

  return `
    <h2>Retroalimentación: ${esc(x.nombre)}</h2>
    ${bodySVG({ primarios: x.primarios, secundarios: x.secundarios, etiquetas: true })}
    <div class="row wrap" style="justify-content:center">
      ${x.primarios.map((m) => `<span class="tag p">${MUSCULOS[m]}</span>`).join('')}
      ${x.secundarios.map((m) => `<span class="tag s">${MUSCULOS[m]}</span>`).join('')}
    </div>
    ${items.map(([c, t]) => `<div class="tip ${c}">${t}</div>`).join('')}
  `;
}

/* ---------------- Vistas ---------------- */
const vistas = {};

vistas.hoy = () => {
  const p = S.perfil;
  if (!p) {
    return `
      <div class="card hero">
        <h1>Bienvenida/o a Marea</h1>
        <p class="muted">Entrena según tu cuerpo: ve qué músculos trabajas, recibe retroalimentación personalizada y ajusta tu entrenamiento a tu ciclo hormonal.</p>
        <button class="btn accent" data-go="perfil">Crear mi perfil</button>
      </div>
      <div class="card">
        <h2>¿Solo quieres ver el demo?</h2>
        <p class="muted">Carga un perfil y entrenamientos de ejemplo.</p>
        <button class="btn ghost" id="demo-btn">Cargar datos de ejemplo</button>
      </div>`;
  }
  const ctx = contextoHormonal();
  const ck = S.checkins[hoyISO()];
  const semana = entrenosUltimosDias(7);
  const vol = seriesPorMusculo(semana);
  const [vMin, vMax] = rangoSemanal();
  const intensidad = Object.fromEntries(Object.entries(vol).map(([m, v]) => [m, v / vMax]));
  const comidasHoy = S.comidas.filter((c) => c.fecha === hoyISO());
  const protHoy = comidasHoy.reduce((s, c) => s + Number(c.proteina || 0), 0);

  return `
    <div class="card hero">
      <small class="muted">${new Date().toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long' })}</small>
      <h1>Hola${p.nombre ? ', ' + esc(p.nombre) : ''} 👋</h1>
      ${tarjetaHormonal(ctx)}
    </div>

    ${!p.peso || !p.edad ? `<div class="card"><h3>✨ ¿Quieres recomendaciones más tuyas?</h3><p class="muted" style="margin-bottom:8px">Completa tu perfil (objetivo, deporte, días de entrenamiento, peso). Es opcional y lo puedes hacer cuando quieras.</p><button class="btn ghost small" data-go="perfil">Completar perfil</button></div>` : ''}
    ${tarjetaHoyToca()}
    ${tarjetaDeporte()}

    <div class="card">
      <h2>¿Cómo te sientes hoy?</h2>
      <label>Energía</label>
      <div class="seg" id="energia">${[1, 2, 3, 4, 5].map((n) => `<button data-v="${n}" class="${ck?.energia == n ? 'on' : ''}">${['😩', '😕', '😐', '🙂', '⚡️'][n - 1]}</button>`).join('')}</div>
      <label>Horas de sueño</label>
      <input type="number" id="sueno" min="0" max="14" step="0.5" value="${ck?.sueno ?? ''}" placeholder="Ej. 7.5" />
      ${ck ? `<div class="tip ${recomendacionDia(ctx, ck).c}">${recomendacionDia(ctx, ck).t}</div>` : '<p class="muted">Registra tu energía para recibir la recomendación del día.</p>'}
    </div>

    <div class="card">
      <div class="row spread"><h2>Tu semana</h2><small class="muted">últimos 7 días</small></div>
      <div class="grid2" style="grid-template-columns: repeat(3,1fr)">
        <div class="stat"><b>${new Set(semana.map((e) => e.fecha)).size}</b><span>días entrenados</span></div>
        <div class="stat"><b>${semana.reduce((s, e) => s + e.series.length, 0)}</b><span>series</span></div>
        <div class="stat"><b>${protHoy}/${proteinaObjetivo()}g</b><span>proteína hoy</span></div>
      </div>
      <p class="muted" style="margin-top:12px">Músculos trabajados: <b>rojo</b> = sin trabajo · <b style="color:var(--hl)">color claro</b> = poco · <b style="color:var(--hl)">brillante</b> = mucho.</p>
      ${bodySVG({ intensidad })}
      ${musculosOlvidados(vol, vMin)}
    </div>`;
};

function tarjetaHormonal(ctx) {
  if (!ctx) return '';
  if (ctx.tipo === 'ciclo') {
    const f = FASES[ctx.fase];
    const rangos = rangosFases(ctx.dur, Number(S.perfil.duracionRegla) || 5);
    const bar = rangos.map((r) => `<div style="width:${((r.hasta - r.desde + 1) / ctx.dur) * 100}%;background:${FASES[r.fase].color}"></div>`).join('');
    const pos = ((ctx.dia - 0.5) / ctx.dur) * 100;
    return `
      ${ctx.retraso > 0 ? `<div class="aviso-regla">🩸 Según tus cálculos, tu regla podía llegar hace ${ctx.retraso} ${ctx.retraso === 1 ? 'día' : 'días'}. Los ciclos varían y es normal; cuando llegue, regístrala aquí.${ctx.retraso > 10 ? ' Si el retraso continúa, considera consultar a tu médica/o.' : ''}</div>` : ''}
      <p style="margin-top:8px"><b>Día ${ctx.dia} de tu ciclo · Fase ${f.nombre}</b>${ctx.retraso > 0 ? '' : ` — faltan ~${diasParaRegla(ctx.dia, ctx.dur)} días para tu próxima regla.`}</p>
      <div class="cycle-bar">${bar}<span class="cycle-marker" style="left:calc(${pos}% - 2px)"></span></div>
      <div class="legend">${Object.values(FASES).map((x) => `<span><i style="background:${x.color}"></i>${x.nombre}</span>`).join('')}</div>
      <div class="row wrap regla-btns">
        <button class="btn small hero-btn" id="regla-hoy">🩸 Me llegó la regla hoy</button>
        <label class="btn small hero-btn" style="margin:0;color:#fff">📅 Otro día<input type="date" id="regla-fecha" max="${hoyISO()}" class="fecha-oculta" /></label>
      </div>
      <p style="margin-top:10px"><b>Intensidad sugerida:</b> ${f.intensidad}</p>
      <p class="muted">${f.hormonas} ${f.entrenamiento}</p>
      <p class="muted">🥗 ${f.nutricion}</p>`;
  }
  if (ctx.tipo === 'anticonceptivo') {
    return `<p class="muted" style="margin-top:8px">Con anticonceptivos hormonales tus hormonas se mantienen más estables, así que la app te guía principalmente por tu energía y sueño diarios. Registra tus síntomas abajo.</p>`;
  }
  if (ctx.tipo === 'menopausia') {
    return `<p class="muted" style="margin-top:8px">En peri/menopausia baja el estrógeno, lo que afecta hueso y músculo. Prioriza <b>fuerza 2–3 veces por semana</b>, ejercicios de impacto si tu médico lo permite y <b>proteína alta</b> (~1.6 g/kg).</p>`;
  }
  if (ctx.tipo === 'embarazo') {
    return `<p class="muted" style="margin-top:8px">🤰 Durante el embarazo consulta a tu médico antes de cambiar tu rutina. Evita ejercicios boca arriba prolongados después del primer trimestre y los de riesgo de caída.</p>`;
  }
  const r = ritmoDiario();
  return `
    <p style="margin-top:8px"><b>Tu ritmo diario · ${r.bloque}</b></p>
    <p class="muted">${r.texto}</p>
    <p class="muted">La testosterona sigue un ciclo de 24 h: alta al despertar y baja en la noche. Dormir 7–9 h es lo que más la protege.</p>`;
}

function recomendacionDia(ctx, ck) {
  const e = Number(ck.energia), s = Number(ck.sueno);
  const pocoSueno = s && s < 6;
  const faseBaja = ctx?.tipo === 'ciclo' && ['menstrual', 'lutea'].includes(ctx.fase);
  const faseAlta = ctx?.tipo === 'ciclo' && ['folicular', 'ovulatoria'].includes(ctx.fase);
  if (e <= 2 || pocoSueno) return { c: 'warn', t: `Hoy toca un día suave: ${pocoSueno ? 'dormiste poco, ' : ''}prioriza movilidad, caminar o fuerza ligera (RPE 5–6). Recuperarte también es progresar.` };
  if (e >= 4 && (faseAlta || ctx?.tipo === 'diario')) return { c: 'ok', t: '¡Día para ir con todo! Intenta subir carga o hacer tu entrenamiento más exigente de la semana.' };
  if (faseBaja) return { c: 'blue', t: 'Entrena normal pero con intensidad moderada (RPE 6–7) y descansos un poco más largos.' };
  return { c: 'ok', t: 'Entrena según tu plan con intensidad moderada-alta (RPE 7–8).' };
}


/* ---------------- Rutina semanal ---------------- */
function rutinaActual() {
  return generarRutina(S.perfil || {});
}

// Sugerencia de peso según el último registro del ejercicio
function sugerenciaCarga(id) {
  const previos = S.entrenos.filter((e) => e.ejercicioId === id).sort((a, b) => b.fecha.localeCompare(a.fecha));
  if (!previos.length) return 'Primera vez: elige un peso con el que te sobren 2–3 repeticiones.';
  const u = previos[0];
  const peso = Math.max(...u.series.map((s) => Number(s.peso) || 0));
  const reps = Math.max(...u.series.map((s) => Number(s.reps) || 0));
  if (!peso) return `Última vez: ${u.series.length} × ${reps} sin peso. Intenta 1–2 repeticiones más.`;
  const sube = Number(u.rpe) <= 7;
  const nuevo = Math.round(peso * 1.05 * 2) / 2;
  return `Última vez: ${u.series.length} × ${reps} con ${peso} kg (RPE ${u.rpe}). ${sube ? `Hoy prueba con ${nuevo === peso ? peso + 1 : nuevo} kg.` : 'Repite el peso y busca una repetición más.'}`;
}

function diaDeHoy() {
  return rutinaActual().semana.find((x) => x.esHoy);
}
const comidasDeHoy = () => S.comidas.filter((c) => c.fecha === hoyISO());
// ¿La persona quiere ver calorías? (se puede ocultar en Perfil o en Comidas)
const verKcal = () => S.perfil?.verCalorias !== 'no';
const kc = (n, pre = '') => (verKcal() ? `${pre}${n} kcal` : '');

// Chips de alimentos que se agregan al plato con un toque
function chipsAlimentos(ids) {
  return `<div class="row wrap chips">${ids.map((id) => `<button type="button" class="chip-al" data-agregar-comida="${id}">${ALIMENTOS[id].nombre}${verKcal() ? ` <small>${ALIMENTOS[id].kcal} kcal</small>` : ''}</button>`).join('')}</div>`;
}

function tarjetaHoyToca() {
  const d = diaDeHoy();
  if (!d) return '';
  const ck = S.checkins[hoyISO()];
  const ligera = ck && (Number(ck.energia) <= 2 || (ck.sueno && Number(ck.sueno) < 6));
  const n = planNutricion(S.perfil || {}, d, comidasDeHoy());
  const resumen = d.tipo === 'fuerza' ? d.ejercicios.map((e) => e.nombre).join(' · ')
    : d.tipo === 'doble' ? `${d.sesionDeporte.replace(/^\S+\s/, '')} y gym: ${d.ejercicios.map((e) => e.nombre).join(' · ')}`
    : d.tipo === 'deporte' ? d.principal.join(' ') : d.descanso;
  const pctP = Math.min(100, (n.comido.p / n.p) * 100);
  return `<div class="card tu-dia">
    <div class="row spread"><h2 style="margin:0">Tu día</h2><button class="btn ghost small" data-go="rutina">Ver rutina</button></div>
    <div class="dia-fila"><span class="dia-ico">${d.tipo === 'fuerza' ? '🏋️' : d.tipo === 'deporte' || d.tipo === 'doble' ? (S.perfil?.deporte ? DEPORTES[S.perfil.deporte].icono : '🏅') : '😌'}</span>
      <div><b>${d.tipo === 'deporte' || d.tipo === 'doble' ? d.titulo.replace(/^\S+\s/, '') : d.titulo}</b>${d.duracion ? ` <small class="muted">· ~${d.duracion} min</small>` : ''}<br><small class="muted">${resumen}</small></div></div>
    ${d.fase ? `<div class="dia-fila"><span class="dia-ico">🌙</span><div><b>Fase ${FASES[d.fase].nombre}</b> <small class="muted">· intensidad ${FASES[d.fase].intensidad.toLowerCase()}</small></div></div>` : ''}
    <div class="dia-fila"><span class="dia-ico">🍽</span><div>
      <b>${n.kcal && verKcal() ? `≈ ${n.kcal} kcal` : 'Comida del día'}</b> <small class="muted">· proteína ${n.p} g${verKcal() ? ` · carbohidratos ${n.c} g` : ''} · agua ${n.agua} L</small>
      <div class="bar" style="margin-top:6px"><div style="width:${pctP}%;background:var(--ok)"></div></div>
      <small class="muted">Proteína hoy: ${Math.round(n.comido.p)} de ${n.p} g</small></div></div>
    ${ligera && d.tipo !== 'descanso' ? '<div class="tip warn">Registraste poca energía o poco sueño: haz la versión ligera (una serie menos por ejercicio, esfuerzo 6/10) y no te saltes la comida post-entreno.</div>'
      : `<div class="tip">${[d.nota, n.enfoque[0]].filter(Boolean).join(' ')}</div>`}
    <button class="btn ghost small block" data-go="comidas">🍽 Ver qué comer hoy</button>
  </div>`;
}

function tarjetaDeporte() {
  const dep = DEPORTES[S.perfil?.deporte];
  if (!dep || S.perfil.deporte === 'ninguno') return '';
  return `<div class="card"><h2>${dep.icono} Tu deporte: ${dep.nombre}</h2><p class="muted">${dep.tip}</p></div>`;
}

const listaHTML = (arr, tag = "ol") => `<${tag} class="clean">${arr.map((x) => `<li>${x}</li>`).join('')}</${tag}>`;

function htmlComidaDia(d) {
  const n = planNutricion(S.perfil || {}, d, []);
  const momentos = n.momentos.filter((m) => !m.titulo.startsWith('💧')).slice(0, 2);
  return `<details class="bloque comida"><summary>🍽 Comida del día${n.kcal && verKcal() ? ` · ≈ ${n.kcal} kcal` : ''}</summary>
    <p style="margin:6px 0 4px;font-size:.9rem">Proteína ${n.p} g${verKcal() ? ` · Carbohidratos ${n.c} g${n.g ? ` · Grasa ${n.g} g` : ''}` : ''} · Agua ${n.agua} L</p>
    <p class="muted" style="font-size:.85rem;margin:4px 0">${n.enfoque.join(' ')}</p>
    ${momentos.map((m) => `<p style="margin:8px 0 2px;font-size:.88rem"><b>${m.titulo}</b> <span class="muted">${m.texto}</span></p>${chipsAlimentos(m.alimentos.slice(0, 4))}`).join('')}
  </details>`;
}

function htmlDia(d) {
  const fmt = (f) => f.toLocaleDateString('es-MX', { day: 'numeric', month: 'short' });
  const cab = `
    <div class="row spread">
      <div><b>${d.nombreDia}</b> <small class="muted">${fmt(d.fecha)}</small> ${d.esHoy ? '<span class="tag p">Hoy</span>' : ''}</div>
      ${d.fase ? `<span class="tag fase" style="background:${FASES[d.fase].color}">${FASES[d.fase].nombre} · día ${d.diaCiclo}</span>` : ''}
    </div>`;
  if (d.tipo === 'descanso') {
    return `<div class="card dia descanso ${d.esHoy ? 'hoy' : ''}">${cab}<p class="muted" style="margin-bottom:0">😌 ${d.descanso}</p>${htmlComidaDia(d)}</div>`;
  }
  const meta = d.tipo === 'fuerza'
    ? `⏱ ~${d.duracion} min · esfuerzo RPE ${d.rpe} · tempo ${d.tempo.txt}`
    : d.tipo === 'doble'
      ? `⏱ ~${d.duracion} min en total (${d.duracionDeporte} de deporte + ${d.duracionFuerza} de gym) · RPE ${d.rpe}`
      : `⏱ ~${d.duracion} min · intensidad ${d.intensidad}`;
  const deporteDoble = d.tipo === 'doble' ? `<div class="bloque-t">🏅 Sesión 1 · ${d.sesionDeporte}</div>${listaHTML(d.principal, 'ul')}` : '';
  const principal = d.tipo === 'fuerza' || d.tipo === 'doble'
    ? `${deporteDoble}<div class="bloque-t">💪 ${d.tipo === 'doble' ? 'Sesión 2 · Gym (volumen reducido)' : 'Bloque principal'}</div>
       <div class="list ej-dia">
         ${d.ejercicios.map((e, i) => `
           <div class="item" data-ej="${e.id}">
             <div>
               <b>${i + 1}. ${e.nombre}</b>${e.prevencion ? ' <span class="tag casa">🛡 prevención</span>' : ''}
               <br><small class="muted">${e.series} series × ${e.reps} · descanso ${e.descanso}${e.tempo !== 'sostener' ? ` · tempo ${e.tempo}` : ''}</small>
               ${d.esHoy ? `<br><small class="sug">💡 ${sugerenciaCarga(e.id)}</small>` : ''}
             </div>
             <span class="muted">›</span>
           </div>`).join('')}
       </div>`
    : `<div class="bloque-t">🏅 Sesión</div>${listaHTML(d.principal, 'ul')}`;
  return `
    <div class="card dia ${d.esHoy ? 'hoy' : ''}">
      ${cab}
      <h3 style="margin-top:8px">${d.titulo}</h3>
      <small class="muted">${meta}</small>
      <details class="bloque" ${d.esHoy ? 'open' : ''}><summary>🔥 Calentamiento (8–10 min)</summary>${listaHTML(d.calentamiento)}</details>
      ${principal}
      <details class="bloque" ${d.esHoy ? 'open' : ''}><summary>🧘 Enfriamiento (5 min)</summary>${listaHTML(d.enfriamiento)}</details>
      ${htmlComidaDia(d)}
      ${d.nota ? `<div class="tip" style="margin-bottom:0">${d.nota}</div>` : ''}
    </div>`;
}

vistas.rutina = () => {
  const p = S.perfil || {};
  const r = rutinaActual();
  const cobertura = {};
  r.semana.forEach((d) => (d.ejercicios || []).forEach((e) => {
    e.primarios.forEach((m) => (cobertura[m] = (cobertura[m] || 0) + e.series));
    e.secundarios.forEach((m) => (cobertura[m] = (cobertura[m] || 0) + e.series * 0.5));
  }));
  if (r.conDeporte) r.deporte.musculos.forEach((m) => (cobertura[m] = (cobertura[m] || 0) + 6));
  const max = Math.max(1, ...Object.values(cobertura));
  const intensidad = Object.fromEntries(Object.entries(cobertura).map(([m, v]) => [m, v / max]));
  const tempo = r.semana.find((d) => d.tipo === 'fuerza')?.tempo;

  return `
    <h1>Tu rutina de la semana</h1>
    ${!S.perfil ? '<div class="tip warn">Crea tu perfil para personalizar la rutina. Mientras, te mostramos una rutina general.</div>' : ''}
    ${r.embarazo ? '<div class="tip warn">🤰 Durante el embarazo consulta a tu médico antes de seguir cualquier rutina. Evita ejercicios boca arriba prolongados después del primer trimestre y los de riesgo de caída.</div>' : ''}
    <div class="card">
      <p style="margin-top:0"><b>${r.plan}</b> · ${r.objetivo} · ${p.nivel ? p.nivel[0].toUpperCase() + p.nivel.slice(1) : 'Principiante'}</p>
      <label>¿Practicas algún deporte?</label>
      <select id="sel-deporte">${ORDEN_DEPORTES.map((k) => `<option value="${k}" ${k === (p.deporte || 'ninguno') ? 'selected' : ''}>${DEPORTES[k].icono} ${DEPORTES[k].nombre}</option>`).join('')}</select>
      <label>Elige qué haces cada día <small>(toca un día para cambiarlo)</small></label>
      <div class="agenda" id="agenda">
        ${r.agenda.map((a, i) => `<button type="button" class="ag ag-${a}" data-agenda="${i}" aria-label="${['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'][i]}: ${a}">
          <small>${['L', 'M', 'Mi', 'J', 'V', 'S', 'D'][i]}</small><span>${a === 'gym' ? '🏋️' : a === 'deporte' ? r.deporte.icono : a === 'ambos' ? `${r.deporte.icono}<i>+</i>🏋️` : '😌'}</span><small>${a === 'gym' ? 'Gym' : a === 'deporte' ? 'Deporte' : a === 'ambos' ? 'Ambos' : 'Libre'}</small></button>`).join('')}
      </div>
      <p class="muted" style="font-size:.8rem;margin:6px 0 0">🏋️ Gym${r.conDeporte ? ` · ${r.deporte.icono} ${r.deporte.nombre} · ${r.deporte.icono}+🏋️ los dos el mismo día` : ''} · 😌 Descanso. ${r.personalizada ? '<button type="button" class="linkbtn" id="agenda-auto">Volver a la recomendación automática</button>' : 'Ahora ves la recomendación automática.'}</p>
      ${r.personalizada ? '' : `<label>O elige solo cuántos días</label>
      <div class="seg" id="seg-dias">${[2, 3, 4, 5, 6].map((n) => `<button data-v="${n}" class="${n === r.dias ? 'on' : ''}">${n}</button>`).join('')}</div>`}
      <label>¿Dónde haces la fuerza?</label>
      <div class="seg" id="seg-lugar">
        <button data-v="gimnasio" class="${r.lugar !== 'casa' ? 'on' : ''}">🏋️ Gimnasio</button>
        <button data-v="casa" class="${r.lugar === 'casa' ? 'on' : ''}">🏠 Casa</button>
      </div>
      <p class="muted" style="margin-top:10px">Músculos que trabaja tu semana:</p>
      ${bodySVG({ intensidad })}
      ${tempo ? `<p class="muted" style="font-size:.85rem">📖 <b>Cómo leer la rutina:</b> "4 series × 8–12" = 4 rondas de 8 a 12 repeticiones. <b>Tempo ${tempo.txt}</b> = ${tempo.expl}. <b>RPE</b> = qué tan difícil fue del 1 al 10 (8 = te quedaban 2 repeticiones).</p>` : ''}
    </div>

    ${r.conDeporte ? `
      <div class="card">
        <h2>${r.deporte.icono} Lo que tu cuerpo necesita para ${r.deporte.nombre.toLowerCase()}</h2>
        <p class="muted">${r.deporte.tip}</p>
        <p><b>Lesiones comunes:</b> ${r.deporte.lesiones}</p>
        <p style="margin-bottom:4px"><b>Ejercicios de prevención</b> (ya incluidos en tus días de fuerza):</p>
        <div class="row wrap">${r.deporte.prevencion.map((id) => `<span class="tag link" data-ej="${id}">${ej(id)?.nombre}</span>`).join('')}</div>
      </div>` : ''}

    ${r.semana.map(htmlDia).join('')}
    <p class="muted" style="font-size:.78rem">La rutina se recalcula con tu perfil. Toca un ejercicio para ver la animación de cómo se hace y registrarlo. Si un día te sientes mal, descansa: la constancia semanal importa más que un día.</p>`;
};

function musculosOlvidados(vol, vMin) {
  if (!S.entrenos.length) return '<p class="muted">Aún no hay entrenamientos esta semana. Ve a <b>Entrenar</b> para registrar uno.</p>';
  const bajos = Object.keys(MUSCULOS).filter((m) => (vol[m] || 0) < Math.min(3, vMin / 2));
  if (!bajos.length) return '<div class="tip ok">¡Semana balanceada! Todos tus músculos están recibiendo estímulo.</div>';
  return `<div class="tip warn">Músculos con poco trabajo esta semana: ${bajos.map((m) => `<span class="tag">${MUSCULOS[m]}</span>`).join('')}</div>`;
}

let filtroGrupo = 'todos';
let filtroMusculo = null;
vistas.ejercicios = () => {
  const dep = S.perfil?.deporte && S.perfil.deporte !== 'ninguno' ? DEPORTES[S.perfil.deporte] : null;
  const pasaGrupo = (e) => filtroGrupo === 'todos' || (filtroGrupo === 'casa' ? e.casa : filtroGrupo === 'deporte' ? dep?.prevencion.includes(e.id) : e.grupo === filtroGrupo);
  const lista = EJERCICIOS
    .filter((e) => pasaGrupo(e) && (!filtroMusculo || e.primarios.includes(filtroMusculo) || e.secundarios.includes(filtroMusculo)))
    .sort((a, b) => (filtroMusculo ? (b.primarios.includes(filtroMusculo) ? 1 : 0) - (a.primarios.includes(filtroMusculo) ? 1 : 0) : 0));
  return `
    <h1>Ejercicios y músculos</h1>
    <p class="muted">${EJERCICIOS.length} ejercicios con animación. <b>Toca un músculo</b> del cuerpo para ver qué ejercicios lo trabajan.</p>
    ${bodySVG({ seleccion: filtroMusculo, tocable: true })}
    ${filtroMusculo ? `<div class="row spread" id="lista-ej"><h2 style="margin:0">Para ${MUSCULOS[filtroMusculo]}</h2><button class="btn ghost small" data-quitar-musculo="1">Quitar filtro ✕</button></div>` : '<div id="lista-ej"></div>'}
    <div class="filters" style="margin-top:10px">
      <button class="btn small ${filtroGrupo === 'todos' ? '' : 'ghost'}" data-grupo="todos">Todos</button>
      ${dep ? `<button class="btn small ${filtroGrupo === 'deporte' ? '' : 'ghost'}" data-grupo="deporte">${dep.icono} Para ${dep.nombre.toLowerCase()}</button>` : ''}
      <button class="btn small ${filtroGrupo === 'casa' ? '' : 'ghost'}" data-grupo="casa">🏠 En casa</button>
      ${Object.entries(GRUPOS).map(([k, v]) => `<button class="btn small ${filtroGrupo === k ? '' : 'ghost'}" data-grupo="${k}">${v}</button>`).join('')}
    </div>
    <button class="btn ghost block" id="proponer-btn" style="margin-top:10px">💡 ¿Falta un ejercicio? Propónlo a la desarrolladora</button>
    <div class="card list" style="margin-top:12px">
      ${lista.length ? lista.map((e) => `
        <div class="item" data-ej="${e.id}">
          <div><b>${e.nombre}</b><br><small class="muted">${e.primarios.map((m) => MUSCULOS[m]).join(', ')} · ${e.equipo}</small></div>
          <span class="muted">›</span>
        </div>`).join('') : '<p class="muted">No hay ejercicios con estos filtros.</p>'}
    </div>`;
};

/* ---------------- Proponer un ejercicio ---------------- */
function formPropuesta() {
  return `
    <h2>💡 Proponer un ejercicio</h2>
    <p class="muted">Cuéntale a la desarrolladora qué ejercicio te gustaría ver en Marea.</p>
    <form id="form-propuesta" autocomplete="off">
      <label>Nombre del ejercicio *</label>
      <input id="prop-nombre" placeholder="Ej. Remo con barra, Kettlebell swing…" />
      <label>¿Qué músculos trabaja?</label>
      <div class="row wrap prop-musc">
        ${Object.entries(MUSCULOS).map(([k, v]) => `<label class="chk"><input type="checkbox" value="${k}" /> ${v}</label>`).join('')}
      </div>
      <label>Equipo que se necesita</label>
      <input id="prop-equipo" placeholder="Ej. mancuernas, liga, peso corporal" />
      <label>¿Cómo se hace? (opcional)</label>
      <textarea id="prop-desc" rows="3" placeholder="Describe el movimiento o pega un enlace a un video"></textarea>
      <label>Tu nombre (opcional)</label>
      <input id="prop-autor" placeholder="Para darte crédito" />
      <a class="btn accent block" id="prop-github" href="#" target="_blank" rel="noopener" style="margin-top:14px;text-align:center;text-decoration:none">Enviar en GitHub</a>
      ${CONFIG.correo ? `<a class="btn block" id="prop-correo" href="#" style="margin-top:8px;text-align:center;text-decoration:none">✉️ Enviar por correo</a><p class="muted" style="font-size:.78rem;margin:4px 0 0">Correo: ${esc(CONFIG.correo)}</p>` : ''}
      <button type="button" class="btn ghost block" id="prop-copiar" style="margin-top:8px">📋 Copiar mensaje</button>
      <p class="muted" style="font-size:.78rem">"Enviar en GitHub" abre una propuesta (issue) en el proyecto; necesitas una cuenta de GitHub gratuita. Si no tienes, copia el mensaje y mándalo por WhatsApp o correo.</p>
    </form>`;
}

function mensajePropuesta() {
  const nombre = $('#prop-nombre')?.value.trim() || '';
  const musc = $$('.prop-musc input:checked').map((c) => MUSCULOS[c.value]);
  const titulo = `Propuesta de ejercicio: ${nombre || '(sin nombre)'}`;
  const cuerpo = [
    `**Ejercicio:** ${nombre}`,
    `**Músculos:** ${musc.join(', ') || 'No especificado'}`,
    `**Equipo:** ${$('#prop-equipo').value.trim() || 'No especificado'}`,
    `**Cómo se hace:**`,
    $('#prop-desc').value.trim() || '—',
    '',
    `_Enviado desde la app Marea${$('#prop-autor').value.trim() ? ' por ' + $('#prop-autor').value.trim() : ''}._`,
  ].join('\n');
  return { nombre, titulo, cuerpo };
}

function actualizarEnlacesPropuesta() {
  const { titulo, cuerpo } = mensajePropuesta();
  const gh = $('#prop-github');
  if (gh) gh.href = `https://github.com/${CONFIG.repo}/issues/new?title=${encodeURIComponent(titulo)}&body=${encodeURIComponent(cuerpo)}`;
  const co = $('#prop-correo');
  if (co) co.href = `mailto:${CONFIG.correo}?subject=${encodeURIComponent(titulo)}&body=${encodeURIComponent(cuerpo.replace(/\*\*|_/g, ''))}`;
}

function detalleEjercicio(id) {
  const e = ej(id);
  const sexo = S.perfil?.sexo;
  const obj = OBJETIVOS[S.perfil?.objetivo || 'musculo'];
  const nivel = S.perfil?.nivel || 'principiante';
  const dep = DEPORTES[S.perfil?.deporte];
  const paraDeporte = dep && dep.prevencion.includes(e.id);
  const video = `https://www.youtube.com/results?search_query=${encodeURIComponent(e.nombre + ' técnica correcta')}`;
  return `
    <h2>${e.nombre}</h2>
    <small class="muted">${GRUPOS[e.grupo]} · ${e.equipo}${e.casa ? ' · 🏠 se puede en casa' : ''}</small>
    ${paraDeporte ? `<div class="tip ok">${dep.icono} Recomendado para ${dep.nombre.toLowerCase()}: ayuda a prevenir lesiones.</div>` : ''}
    <h3 style="margin-top:14px">Cómo se hace</h3>
    ${animacionHTML(e.id, e.primarios, e.secundarios)}
    <ol class="pasos">${e.tecnica.map((t) => `<li>${t}</li>`).join('')}</ol>
    <a class="btn ghost small" href="${video}" target="_blank" rel="noopener">▶ Ver videos de la técnica en YouTube</a>
    <h3 style="margin-top:16px">Músculos que trabaja</h3>
    ${bodySVG({ primarios: e.primarios, secundarios: e.secundarios, etiquetas: true })}
    <div class="row wrap" style="justify-content:center">
      ${e.primarios.map((m) => `<span class="tag p">${MUSCULOS[m]}</span>`).join('')}
      ${e.secundarios.map((m) => `<span class="tag s">${MUSCULOS[m]}</span>`).join('')}
    </div>
    <p class="muted" style="text-align:center"><span class="tag p">principal</span><span class="tag s">apoyo</span></p>
    <div class="card"><h3>Para tu objetivo: ${obj.nombre}</h3>
      <p>${obj.series} series de ${obj.reps} repeticiones · descanso ${obj.descanso}${nivel === 'principiante' ? '. Empieza con un peso que domines y prioriza la técnica.' : ''}</p>
      <p class="muted" style="margin-bottom:0">💡 ${sugerenciaCarga(e.id)}</p></div>
    <div class="card"><h3>Errores comunes</h3><ul class="clean">${e.errores.map((t) => `<li>${t}</li>`).join('')}</ul></div>
    ${sexo && e.perfil[sexo] ? `<div class="tip">💡 <b>Para ti:</b> ${e.perfil[sexo]}</div>` : Object.values(e.perfil).map((t) => `<div class="tip">💡 ${t}</div>`).join('')}
    <button class="btn accent block" data-registrar="${e.id}" style="margin-top:10px">Registrar este ejercicio</button>`;
}

let ejercicioPreseleccionado = null;
vistas.entrenar = () => {
  const sel = ejercicioPreseleccionado || EJERCICIOS[0].id;
  const vol = seriesPorMusculo(entrenosUltimosDias(7));
  const [vMin, vMax] = rangoSemanal();
  const historial = [...S.entrenos].sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 12);
  return `
    <h1>Registrar entrenamiento</h1>
    <form class="card" id="form-entreno">
      <label>Ejercicio</label>
      <select name="ejercicio">${EJERCICIOS.map((e) => `<option value="${e.id}" ${e.id === sel ? 'selected' : ''}>${e.nombre}</option>`).join('')}</select>
      <label>Fecha</label>
      <input type="date" name="fecha" value="${hoyISO()}" />
      <label>Series (repeticiones × peso en kg)</label>
      <div id="series"></div>
      <button type="button" class="btn ghost small" id="add-serie">+ Agregar serie</button>
      <label>¿Qué tan difícil fue? (RPE 1–10) <b id="rpe-v">7</b></label>
      <input type="range" name="rpe" min="1" max="10" value="7" />
      <small class="muted">10 = no podías hacer ni una repetición más · 7 = te quedaban ~3</small>
      <button class="btn accent block" style="margin-top:14px">Guardar y ver retroalimentación</button>
    </form>

    <div class="card">
      <h2>Volumen semanal por músculo</h2>
      <p class="muted">Series en los últimos 7 días (apoyo cuenta como ½). Rango sugerido para tu objetivo: <b>${vMin}–${vMax}</b>.</p>
      ${Object.entries(MUSCULOS).map(([m, n]) => {
        const v = vol[m] || 0;
        const color = v < vMin ? 'var(--warn)' : v > vMax ? 'var(--accent-2)' : 'var(--ok)';
        return `<div class="vol-row"><span>${n}</span><div class="bar"><div style="width:${Math.min(100, (v / vMax) * 100)}%;background:${color}"></div></div><small>${v.toFixed(1)}</small></div>`;
      }).join('')}
    </div>

    <div class="card">
      <h2>Historial</h2>
      ${historial.length ? historial.map((h) => `
        <div class="row spread" style="padding:8px 0;border-bottom:1px solid var(--line)">
          <div><b>${ej(h.ejercicioId)?.nombre || h.ejercicioId}</b><br><small class="muted">${fechaCorta(h.fecha)} · ${h.series.map((s) => `${s.reps}×${s.peso || 0}kg`).join(', ')} · RPE ${h.rpe}</small></div>
          <button class="btn ghost small" data-borrar-entreno="${h.id}" aria-label="Borrar">🗑</button>
        </div>`).join('') : '<p class="muted">Todavía no hay registros.</p>'}
    </div>`;
};

function filaSerie(reps = 10, peso = '') {
  return `<div class="row serie" style="margin-bottom:6px">
    <input type="number" min="1" name="reps" value="${reps}" placeholder="reps" aria-label="Repeticiones" />
    <span>×</span>
    <input type="number" min="0" step="0.5" name="peso" value="${peso}" placeholder="kg" aria-label="Peso en kg" />
    <button type="button" class="btn ghost small quitar" aria-label="Quitar serie">−</button>
  </div>`;
}

let fotoTemporal = null;
let plato = []; // [{ a: alimento, cant }]

const sumaMacros = (items) => items.reduce((t, x) => ({
  kcal: t.kcal + Number(x.kcal || 0), p: t.p + Number(x.p ?? x.proteina ?? 0), c: t.c + Number(x.c || 0), g: t.g + Number(x.g || 0),
}), { kcal: 0, p: 0, c: 0, g: 0 });

function itemsPlato() {
  return plato.map(({ a, cant }) => ({ nombre: a.nombre, porcion: a.porcion, cant, kcal: Math.round(a.kcal * cant), p: +(a.p * cant).toFixed(1), c: +(a.c * cant).toFixed(1), g: +(a.g * cant).toFixed(1) }));
}

function htmlPlato() {
  if (!plato.length) return '<p class="muted" style="margin:6px 0">Tu plato está vacío. Busca y agrega alimentos.</p>';
  const items = itemsPlato();
  const t = sumaMacros(items);
  return `
    ${items.map((x, i) => `
      <div class="plato-item">
        <div><b>${esc(x.nombre)}</b><br><small class="muted">${esc(x.porcion)} × ${x.cant} · ${kc(x.kcal, '', )}${verKcal() ? ' · ' : ''}${x.p} g prot.</small></div>
        <div class="row" style="gap:4px">
          <button type="button" class="btn ghost small" data-plato-menos="${i}" aria-label="Menos">−</button>
          <button type="button" class="btn ghost small" data-plato-mas="${i}" aria-label="Más">+</button>
        </div>
      </div>`).join('')}
    <div class="plato-total"><b>Total del plato:</b> ${verKcal() ? `${t.kcal} kcal · P ${t.p.toFixed(0)} g · C ${t.c.toFixed(0)} g · G ${t.g.toFixed(0)} g` : `${t.p.toFixed(0)} g de proteína`}</div>`;
}

function barraMacro(nombre, valor, meta, unidad, color) {
  const pct = meta ? Math.min(100, (valor / meta) * 100) : 0; // nunca pasa de 100%: sin alertas por "pasarse"
  return `<div class="vol-row"><span>${nombre}</span><div class="bar"><div style="width:${pct}%;background:${color}"></div></div><small>${Math.round(valor)}${meta ? '/' + meta : ''}${unidad}</small></div>`;
}

vistas.comidas = () => {
  const hoy = S.comidas.filter((c) => c.fecha === hoyISO());
  const tot = sumaMacros(hoy.map((c) => ({ kcal: c.kcal, p: c.proteina, c: c.carb, g: c.grasa })));
  const d = diaDeHoy();
  const n = planNutricion(S.perfil || {}, d, hoy);
  const meta = n.kcal ? n : null;
  const anteriores = S.comidas.filter((c) => c.fecha !== hoyISO()).sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 12);
  return `
    <h1>Comidas</h1>
    <div class="card">
      <div class="row spread"><h2 style="margin:0">Hoy</h2>${meta && verKcal() ? `<small class="muted">Referencia ≈ ${meta.kcal} kcal</small>` : ''}</div>
      ${d ? `<p class="muted" style="margin:4px 0 8px;font-size:.88rem">${d.tipo === 'descanso' ? '😌 Día de descanso' : d.tipo === 'fuerza' ? `🏋️ ${d.titulo}` : d.titulo}${d.fase ? ` · 🌙 fase ${FASES[d.fase].nombre.toLowerCase()}` : ''} · 💧 ${n.agua} L de agua</p>` : ''}
      ${verKcal() ? barraMacro('Energía', tot.kcal, meta?.kcal, ' kcal', 'color-mix(in srgb, var(--accent) 55%, var(--soft))') : ''}
      ${barraMacro('Proteína', tot.p, n.p, ' g', 'var(--ok)')}
      ${verKcal() ? barraMacro('Carbohidratos', tot.c, n.c, ' g', 'var(--warn)') : ''}
      ${verKcal() ? barraMacro('Grasa', tot.g, meta?.g, ' g', 'var(--blue)') : ''}
      ${meta && verKcal() ? `<details class="bloque"><summary>¿Cómo se calcula tu referencia de hoy?</summary>
          <ul class="clean" style="font-size:.88rem">${n.desglose.map((x) => `<li>${x.txt}: <b>${x.kcal > 0 && x !== n.desglose[0] ? '+' : ''}${x.kcal} kcal</b></li>`).join('')}</ul>
          <p class="muted" style="font-size:.8rem;margin:4px 0 0">Cambia cada día según lo que entrenas, tu fase del ciclo y tu objetivo. Es una estimación.</p></details>`
        : !verKcal() ? '' : '<div class="tip blue" style="margin-bottom:0">Si quieres una referencia de energía para cada día, agrega tu <b>edad, estatura y peso</b> en el Perfil (es opcional).</div>'}
      <p class="muted amable">💛 Estos números son una guía aproximada, no una regla. Ningún día "arruina" tu progreso: come según tu hambre y tu energía, y prioriza sentirte bien.
        <button type="button" class="linkbtn" id="toggle-kcal">${verKcal() ? 'Prefiero no ver calorías' : 'Mostrar calorías'}</button></p>
    </div>

    <div class="card">
      <h2>Qué comer hoy</h2>
      ${n.enfoque.map((t) => `<p class="muted" style="font-size:.9rem;margin:4px 0">• ${t}</p>`).join('')}
      ${n.faltante ? `<div class="tip ok">${n.faltante.texto}${n.faltante.alimentos.length ? chipsAlimentos(n.faltante.alimentos) : ''}</div>` : ''}
      ${n.momentos.map((m) => `<p style="margin:10px 0 2px"><b>${m.titulo}</b> <span class="muted" style="font-size:.88rem">${m.texto}</span></p>${chipsAlimentos(m.alimentos)}`).join('')}
      <p class="muted" style="font-size:.78rem;margin:8px 0 0">Toca un alimento para agregarlo a tu plato.</p>
    </div>

    <form class="card" id="form-comida" autocomplete="off">
      <h2>Agregar comida</h2>
      <label class="btn ghost block" style="text-align:center;color:var(--ink)">
        📷 Tomar o subir foto (opcional)
        <input type="file" accept="image/*" capture="environment" id="foto" hidden />
      </label>
      <img id="preview" class="preview" ${fotoTemporal ? `src="${fotoTemporal}"` : 'hidden'} alt="Vista previa de la comida" />
      <label>Tipo</label>
      <select name="tipo"><option>Desayuno</option><option>Comida</option><option>Cena</option><option>Snack</option><option>Pre-entreno</option><option>Post-entreno</option></select>
      <label>Busca lo que comiste</label>
      <input id="buscar-alimento" placeholder="Ej. taco al pastor, huevo, plátano…" />
      <div id="sugerencias" class="sugerencias"></div>
      <div id="plato">${htmlPlato()}</div>
      <details class="bloque"><summary>¿No está en la lista? Escríbelo a mano</summary>
        <input id="man-nombre" placeholder="Nombre" style="margin-top:8px" />
        <div class="grid2" style="margin-top:6px">
          <input id="man-kcal" type="number" min="0" placeholder="Calorías" ${verKcal() ? '' : 'hidden'} />
          <input id="man-p" type="number" min="0" placeholder="Proteína (g)" />
        </div>
        <button type="button" class="btn ghost small" id="add-manual" style="margin-top:8px">Agregar al plato</button>
      </details>
      <button class="btn accent block" style="margin-top:12px">Guardar comida</button>
      <p class="muted" style="font-size:.78rem;margin-bottom:0">Las calorías salen de una base de ${ALIMENTOS.length} alimentos comunes con valores aproximados. La foto se guarda como recuerdo; el reconocimiento automático por foto llegará en una versión con servidor.</p>
    </form>

    <h2>Registradas hoy</h2>
    ${hoy.length ? `<div class="meals">${hoy.map(tarjetaComida).join('')}</div>` : '<p class="muted">Aún no registras comidas hoy.</p>'}
    ${anteriores.length ? `<h2 style="margin-top:16px">Días anteriores</h2><div class="meals">${anteriores.map(tarjetaComida).join('')}</div>` : ''}
  `;
};

function tarjetaComida(c) {
  return `<div class="meal">
    ${c.foto ? `<img src="${c.foto}" alt="${esc(c.desc)}" />` : '<div class="noimg">🍽</div>'}
    <div class="info"><b>${esc(c.tipo)}</b> · <small class="muted">${fechaCorta(c.fecha)}</small><br>${esc(c.desc)}<br>
      <small class="muted">${verKcal() ? `${c.kcal || '–'} kcal · ` : ''}${c.proteina || '–'} g prot.</small>
      <button class="btn ghost small" data-borrar-comida="${c.id}" style="float:right" aria-label="Borrar">🗑</button></div>
  </div>`;
}


function comprimirImagen(file, max = 480) {
  return new Promise((res, rej) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      res(c.toDataURL('image/jpeg', 0.72));
    };
    img.onerror = rej;
    img.src = url;
  });
}

vistas.perfil = () => {
  const p = S.perfil || { sexo: 'mujer', situacion: 'natural', duracionCiclo: 28, duracionRegla: 5, objetivo: 'musculo', nivel: 'principiante', diasSemana: 3, lugar: 'gimnasio', deporte: 'ninguno' };
  const o = (v, cur) => (v == cur ? 'selected' : '');
  return `
    <h1>Mi perfil</h1>
    <form class="card" id="form-perfil">
      <label>Nombre</label><input name="nombre" value="${esc(p.nombre || '')}" placeholder="¿Cómo te llamamos?" />
      <label>Sexo biológico (para ajustar recomendaciones hormonales)</label>
      <div class="seg" id="seg-sexo">
        ${['mujer', 'hombre', 'otro'].map((s) => `<button type="button" data-v="${s}" class="${p.sexo === s ? 'on' : ''}">${{ mujer: 'Mujer', hombre: 'Hombre', otro: 'Prefiero no decir' }[s]}</button>`).join('')}
      </div>
      <input type="hidden" name="sexo" value="${p.sexo}" />

      <div id="bloque-ciclo" ${p.sexo === 'mujer' ? '' : 'hidden'}>
        <label>Situación hormonal</label>
        <select name="situacion">
          <option value="natural" ${o('natural', p.situacion)}>Ciclo menstrual natural</option>
          <option value="anticonceptivo" ${o('anticonceptivo', p.situacion)}>Uso anticonceptivo hormonal</option>
          <option value="menopausia" ${o('menopausia', p.situacion)}>Peri / menopausia</option>
          <option value="embarazo" ${o('embarazo', p.situacion)}>Embarazo</option>
        </select>
        <div id="bloque-natural" ${p.situacion === 'natural' ? '' : 'hidden'}>
          <label>Primer día de tu última regla</label><input type="date" name="ultimaRegla" max="${hoyISO()}" value="${p.ultimaRegla || ''}" />
          <div class="grid2">
            <div><label>Duración del ciclo (días)</label><input type="number" name="duracionCiclo" min="21" max="40" value="${p.duracionCiclo || 28}" /></div>
            <div><label>Días de regla</label><input type="number" name="duracionRegla" min="2" max="9" value="${p.duracionRegla || 5}" /></div>
          </div>
        </div>
      </div>

      <div class="grid2" style="grid-template-columns:repeat(3,1fr)">
        <div><label>Edad</label><input type="number" name="edad" min="12" max="100" value="${p.edad || ''}" /></div>
        <div><label>Estatura (cm)</label><input type="number" name="altura" min="120" max="230" value="${p.altura || ''}" /></div>
        <div><label>Peso (kg)</label><input type="number" name="peso" min="30" max="250" step="0.1" value="${p.peso || ''}" /></div>
      </div>
      <label>¿Practicas algún deporte?</label>
      <select name="deporte">${ORDEN_DEPORTES.map((k) => `<option value="${k}" ${o(k, p.deporte || 'ninguno')}>${DEPORTES[k].icono} ${DEPORTES[k].nombre}</option>`).join('')}</select>
      <label>Objetivo</label>
      <select name="objetivo">${Object.entries(OBJETIVOS).map(([k, v]) => `<option value="${k}" ${o(k, p.objetivo)}>${v.nombre}</option>`).join('')}</select>
      <label>Nivel</label>
      <select name="nivel">
        <option value="principiante" ${o('principiante', p.nivel)}>Principiante (menos de 6 meses)</option>
        <option value="intermedio" ${o('intermedio', p.nivel)}>Intermedio (6 meses – 2 años)</option>
        <option value="avanzado" ${o('avanzado', p.nivel)}>Avanzado (más de 2 años)</option>
      </select>
      <div class="grid2">
        <div><label>Días de entrenamiento</label>
          <select name="diasSemana">${[2, 3, 4, 5, 6].map((n) => `<option value="${n}" ${o(n, p.diasSemana || 3)}>${n} días</option>`).join('')}</select></div>
        <div><label>Fuerza en</label>
          <select name="lugar"><option value="gimnasio" ${o('gimnasio', p.lugar)}>Gimnasio</option><option value="casa" ${o('casa', p.lugar)}>Casa</option></select></div>
      </div>
      <label>Calorías</label>
      <select name="verCalorias">
        <option value="si" ${o('si', p.verCalorias || 'si')}>Mostrar calorías</option>
        <option value="no" ${o('no', p.verCalorias)}>Prefiero no ver calorías (solo ideas y proteína)</option>
      </select>
      <button class="btn accent block" style="margin-top:14px">Guardar perfil</button>
    </form>
    ${p.sexo === 'mujer' && (p.situacion || 'natural') === 'natural' ? `<div class="card"><h2>🩸 Historial de tu ciclo</h2>${htmlHistorialCiclo()}
      <p class="muted" style="font-size:.8rem;margin-bottom:0">Registra cada regla desde la pantalla Hoy ("Me llegó la regla"). Con tu historial calculamos la duración real de tu ciclo.</p></div>` : ''}
    <div class="card">
      <h2>Datos y privacidad</h2>
      <p class="muted">Todo se guarda solo en este dispositivo. <button type="button" class="linkbtn" id="ver-privacidad">Ver aviso de privacidad</button></p>
      <div class="row wrap">
        <button class="btn ghost small" id="demo-btn">Cargar datos de ejemplo</button>
        <button class="btn ghost small" id="reset-btn">Borrar todo</button>
      </div>
    </div>
    <p class="muted" style="font-size:.78rem">Marea ofrece orientación general y no sustituye la consulta con profesionales de la salud. La investigación sobre entrenar según el ciclo menstrual aún es limitada; usa también cómo te sientes cada día. Trazos del cuerpo: react-native-body-highlighter (MIT).</p>`;
};

/* ---------------- Aviso de privacidad ---------------- */
const PRIVACIDAD_FECHA = '23 de noviembre de 2026';
function textoPrivacidad() {
  return `
    <h2>🔒 Aviso de privacidad</h2>
    <p class="muted" style="font-size:.8rem">Última actualización: ${PRIVACIDAD_FECHA}</p>
    <p><b>Tus datos se quedan en tu teléfono.</b> Marea guarda tu información solo en este dispositivo, en el almacenamiento de tu navegador. No tenemos servidor: tus datos no se envían a nadie, no se venden y no se usan para publicidad.</p>
    <p><b>Qué guardamos:</b> las fechas de tu menstruación, tu perfil (si decides llenarlo: edad, estatura, peso, objetivo, deporte), tus entrenamientos, tus comidas y sus fotos, y cómo te sientes cada día.</p>
    <p><b>Datos de salud:</b> la información de tu ciclo es sensible. Por eso nunca sale de tu dispositivo y no la compartimos con nadie.</p>
    <p><b>Tú tienes el control:</b> puedes ver y cambiar tus datos en Perfil, y borrarlos todos cuando quieras con <b>Perfil → Borrar todo</b>. Si borras los datos del navegador o cambias de teléfono, la información se pierde.</p>
    <p><b>Propuestas de ejercicios:</b> si propones un ejercicio, solo se envía lo que tú escribas. Si lo mandas por GitHub, tu propuesta será <b>pública</b>; no incluyas datos personales.</p>
    <p><b>Salud:</b> Marea da orientación general y no sustituye la consulta con profesionales de la salud.</p>`;
}

function vistaPrivacidad() {
  return `
    <div class="card hero" style="margin-top:6px">
      <h1>🌊 Bienvenida/o a Marea</h1>
      <p class="muted">Antes de empezar, queremos que sepas cómo cuidamos tu información.</p>
    </div>
    <div class="card">${textoPrivacidad()}
      <button class="btn accent block" id="aceptar-privacidad" style="margin-top:8px">Entiendo y acepto</button>
    </div>`;
}

/* ---------------- Inicio: una sola pregunta ---------------- */
function vistaInicio() {
  return `
    <div class="card hero" style="margin-top:6px">
      <h1>🌊 Empecemos</h1>
      <p class="muted">Solo necesitamos un dato para acompañarte según tu ciclo. Lo demás lo puedes completar después, si quieres.</p>
    </div>
    <form class="card" id="form-inicio">
      <h2>¿Cuándo empezó tu última menstruación?</h2>
      <label>Primer día de tu última regla</label>
      <input type="date" name="fecha" max="${hoyISO()}" required />
      <p class="muted" style="font-size:.82rem">No pasa nada si no recuerdas el día exacto: pon el más cercano. Cada vez que te llegue la regla puedes registrarla y Marea aprenderá la duración de tu ciclo.</p>
      <button class="btn accent block">Guardar y empezar</button>
    </form>
    <div class="card">
      <h3>¿No menstrúas?</h3>
      <div class="row wrap" style="gap:6px">
        <button class="btn ghost small" data-inicio="hombre">Soy hombre</button>
        <button class="btn ghost small" data-inicio="anticonceptivo">Uso anticonceptivo hormonal</button>
        <button class="btn ghost small" data-inicio="menopausia">Estoy en menopausia</button>
        <button class="btn ghost small" data-inicio="embarazo">Estoy embarazada</button>
        <button class="btn ghost small" data-inicio="otro">Prefiero no decir</button>
      </div>
      <p style="margin:12px 0 0"><button type="button" class="linkbtn" id="demo-btn">Solo quiero ver el demo con datos de ejemplo</button></p>
    </div>`;
}

const PERFIL_BASE = { objetivo: 'salud', nivel: 'principiante', diasSemana: 3, lugar: 'gimnasio', deporte: 'ninguno', duracionCiclo: 28, duracionRegla: 5 };

/* ---------------- Historial del ciclo ---------------- */
const DIA = 86400000;
const difDias = (a, b) => Math.round((new Date(b + 'T12:00:00') - new Date(a + 'T12:00:00')) / DIA);

// Duraciones de ciclo a partir del historial (solo las razonables: 18–45 días)
function duracionesCiclo() {
  const r = [...(S.reglas || [])].sort();
  const out = [];
  for (let i = 1; i < r.length; i++) {
    const d = difDias(r[i - 1], r[i]);
    if (d >= 18 && d <= 45) out.push({ desde: r[i - 1], hasta: r[i], dias: d });
  }
  return out;
}

function registrarRegla(fecha) {
  if (!fecha) return;
  S.reglas = [...new Set([...(S.reglas || []), fecha])].sort();
  const ultima = S.reglas[S.reglas.length - 1];
  S.perfil = { ...PERFIL_BASE, sexo: 'mujer', situacion: 'natural', ...(S.perfil || {}), ultimaRegla: ultima };
  const durs = duracionesCiclo().slice(-6);
  if (durs.length) S.perfil.duracionCiclo = Math.round(durs.reduce((s, d) => s + d.dias, 0) / durs.length);
  guardar();
}

function htmlHistorialCiclo() {
  const r = [...(S.reglas || [])].sort().reverse();
  if (!r.length) return '<p class="muted">Aún no hay reglas registradas.</p>';
  const durs = duracionesCiclo();
  const prom = durs.length ? Math.round(durs.slice(-6).reduce((s, d) => s + d.dias, 0) / Math.min(6, durs.length)) : null;
  return `
    ${prom ? `<p>Tu ciclo dura en promedio <b>${prom} días</b> (según tus últimos ${Math.min(6, durs.length)} ciclos).</p>` : '<p class="muted">Registra al menos dos reglas para calcular la duración de tu ciclo.</p>'}
    <div class="list">
      ${r.slice(0, 8).map((f) => {
        const d = durs.find((x) => x.desde === f);
        return `<div class="item" style="cursor:default"><span>🩸 ${fechaCorta(f)}</span>
          <span class="row" style="gap:6px"><small class="muted">${d ? `ciclo de ${d.dias} días` : f === r[0] ? 'ciclo actual' : ''}</small>
          <button type="button" class="btn ghost small" data-borrar-regla="${f}" aria-label="Borrar">🗑</button></span></div>`;
      }).join('')}
    </div>`;
}

/* ---------------- Datos de ejemplo ---------------- */
function cargarDemo() {
  const d = (n) => new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);
  S = {
    perfil: { nombre: 'Ana', sexo: 'mujer', situacion: 'natural', ultimaRegla: d(9), duracionCiclo: 28, duracionRegla: 5, edad: 27, altura: 163, peso: 62, objetivo: 'musculo', nivel: 'intermedio', diasSemana: 4, lugar: 'gimnasio', deporte: 'correr' },
    entrenos: [
      { id: uid(), fecha: d(6), ejercicioId: 'sentadilla', series: [{ reps: 10, peso: 16 }, { reps: 10, peso: 16 }, { reps: 9, peso: 16 }], rpe: 7 },
      { id: uid(), fecha: d(6), ejercicioId: 'hip_thrust', series: [{ reps: 12, peso: 40 }, { reps: 12, peso: 40 }, { reps: 10, peso: 40 }], rpe: 8 },
      { id: uid(), fecha: d(4), ejercicioId: 'remo', series: [{ reps: 10, peso: 10 }, { reps: 10, peso: 10 }, { reps: 10, peso: 10 }], rpe: 7 },
      { id: uid(), fecha: d(4), ejercicioId: 'press_banca', series: [{ reps: 10, peso: 8 }, { reps: 9, peso: 8 }, { reps: 8, peso: 8 }], rpe: 8 },
      { id: uid(), fecha: d(2), ejercicioId: 'peso_muerto_rumano', series: [{ reps: 10, peso: 30 }, { reps: 10, peso: 30 }, { reps: 10, peso: 30 }], rpe: 7 },
      { id: uid(), fecha: d(2), ejercicioId: 'plancha', series: [{ reps: 30, peso: 0 }, { reps: 30, peso: 0 }], rpe: 6 },
    ],
    comidas: [
      { id: uid(), fecha: hoyISO(), tipo: 'Desayuno', desc: 'Huevo revuelto (con aceite), Frijoles de olla, Tortilla de maíz ×2', kcal: 438, proteina: 23, carb: 47, grasa: 17, foto: null },
    ],
    checkins: {},
    tema: S.tema,
    privacidad: S.privacidad || { aceptado: new Date().toISOString(), version: PRIVACIDAD_FECHA },
    reglas: [d(9 + 29 + 27), d(9 + 29), d(9)],
  };
  guardar();
  toast('Datos de ejemplo cargados');
  ir('hoy');
}

/* ---------------- Navegación y eventos ---------------- */
let actual = 'hoy';
function ir(tab) {
  actual = tab;
  cerrarModal();
  aplicarTema();
  // 1) aviso de privacidad, 2) pregunta inicial — antes de la app
  const pantallaInicial = !S.privacidad ? vistaPrivacidad : !S.perfil && !S.saltoInicio ? vistaInicio : null;
  document.body.classList.toggle('onb', !!pantallaInicial);
  if (pantallaInicial) {
    $('#view').innerHTML = pantallaInicial();
    $('#topbar-chip').textContent = '';
    window.scrollTo(0, 0);
    return;
  }
  $$('.tabbar button').forEach((b) => b.classList.toggle('active', b.dataset.tab === tab));
  $('#view').innerHTML = vistas[tab]();
  const ctx = contextoHormonal();
  $('#topbar-chip').textContent = ctx?.tipo === 'ciclo' ? `Día ${ctx.dia} · ${FASES[ctx.fase].nombre}` : ctx?.tipo === 'diario' ? ritmoDiario().bloque : '';
  window.scrollTo(0, 0);
  if (tab === 'entrenar') initEntrenar();
}

function initEntrenar() {
  const cont = $('#series');
  cont.innerHTML = filaSerie() + filaSerie() + filaSerie();
  ejercicioPreseleccionado = null;
}

function refrescarPlato() {
  const cont = $('#plato');
  if (cont) cont.innerHTML = htmlPlato();
}

document.addEventListener('click', async (e) => {
  // Abrir el calendario al tocar "Otro día"
  if (e.target.id === 'regla-fecha') { try { e.target.showPicker(); } catch { /* el navegador lo abre solo */ } return; }
  // Tocar un músculo del mapa → filtrar ejercicios
  const musc = e.target.closest('.bodies.tocable path.m[data-m]');
  if (musc) {
    filtroMusculo = musc.dataset.m;
    ir('ejercicios');
    $('#lista-ej')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }
  const t = e.target.closest('button, .item, [data-go], [data-ej], #prop-github, #prop-correo');
  if (!t) return;
  if (t.dataset.tab) return ir(t.dataset.tab);
  if (t.dataset.go) return ir(t.dataset.go);
  if (t.id === 'tema-btn') {
    S.tema = temaActual() === 'dark' ? 'light' : 'dark';
    guardar();
    return aplicarTema();
  }
  if (t.id === 'demo-btn') return cargarDemo();
  if (t.id === 'aceptar-privacidad') {
    S.privacidad = { aceptado: new Date().toISOString(), version: PRIVACIDAD_FECHA };
    guardar();
    return ir('hoy');
  }
  if (t.id === 'ver-privacidad') return abrirModal(textoPrivacidad());
  if (t.dataset.inicio) {
    const v = t.dataset.inicio;
    S.perfil = v === 'hombre' ? { ...PERFIL_BASE, sexo: 'hombre' }
      : v === 'otro' ? { ...PERFIL_BASE, sexo: 'otro' }
      : { ...PERFIL_BASE, sexo: 'mujer', situacion: v };
    guardar();
    toast('¡Listo! Puedes completar tu perfil cuando quieras');
    return ir('hoy');
  }
  if (t.id === 'regla-hoy') {
    registrarRegla(hoyISO());
    toast('Regla registrada 🩸 Tu ciclo se reinició hoy');
    return ir(actual);
  }
  if (t.dataset.borrarRegla) {
    S.reglas = (S.reglas || []).filter((f) => f !== t.dataset.borrarRegla);
    if (S.perfil) S.perfil.ultimaRegla = S.reglas[S.reglas.length - 1] || S.perfil.ultimaRegla;
    guardar();
    const y = window.scrollY; ir('perfil'); window.scrollTo(0, y);
    return;
  }
  if (t.id === 'reset-btn') {
    S = { ...estadoInicial, checkins: {}, reglas: [], tema: S.tema };
    guardar();
    toast('Datos borrados');
    return ir('hoy');
  }
  if (t.dataset.grupo) { filtroGrupo = t.dataset.grupo; return ir('ejercicios'); }
  if (t.dataset.quitarMusculo) { filtroMusculo = null; return ir('ejercicios'); }
  if (t.id === 'toggle-kcal') {
    S.perfil = { sexo: 'mujer', objetivo: 'musculo', nivel: 'principiante', ...(S.perfil || {}), verCalorias: verKcal() ? 'no' : 'si' };
    guardar();
    toast(verKcal() ? 'Calorías visibles' : 'Listo: ya no verás calorías, solo ideas y proteína');
    const y = window.scrollY; ir(actual); window.scrollTo(0, y);
    return;
  }
  if (t.id === 'proponer-btn') { abrirModal(formPropuesta()); return actualizarEnlacesPropuesta(); }
  if (t.id === 'prop-github' || t.id === 'prop-correo') {
    const { nombre } = mensajePropuesta();
    if (!nombre) { e.preventDefault(); toast('Escribe el nombre del ejercicio'); return $('#prop-nombre').focus(); }
    actualizarEnlacesPropuesta();
    S.propuestas = [...(S.propuestas || []), { nombre, fecha: hoyISO() }];
    guardar();
    toast('¡Gracias! Termina de enviar tu propuesta en la ventana que se abrió');
    return; // deja que el enlace se abra
  }
  if (t.id === 'prop-copiar') {
    const { nombre, titulo, cuerpo } = mensajePropuesta();
    if (!nombre) { toast('Escribe el nombre del ejercicio'); return $('#prop-nombre').focus(); }
    const texto = `${titulo}\n\n${cuerpo.replace(/\*\*|_/g, '')}`;
    try { await navigator.clipboard.writeText(texto); toast('Mensaje copiado 📋'); }
    catch { toast('No se pudo copiar automáticamente; selecciona el texto a mano'); }
    return;
  }
  if (t.dataset.agenda !== undefined) {
    const r = rutinaActual();
    const ag = [...(S.perfil?.agenda?.length === 7 ? S.perfil.agenda : r.agenda)];
    const i = Number(t.dataset.agenda);
    const ciclo = r.conDeporte ? ['descanso', 'gym', 'deporte', 'ambos'] : ['descanso', 'gym'];
    ag[i] = ciclo[(ciclo.indexOf(ag[i]) + 1) % ciclo.length];
    S.perfil = { sexo: 'mujer', objetivo: 'musculo', nivel: 'principiante', ...(S.perfil || {}), agenda: ag };
    guardar();
    const y = window.scrollY; ir('rutina'); window.scrollTo(0, y);
    return;
  }
  if (t.id === 'agenda-auto') {
    if (S.perfil) delete S.perfil.agenda;
    guardar();
    const y = window.scrollY; ir('rutina'); window.scrollTo(0, y);
    return;
  }
  if (t.dataset.agregarComida !== undefined) {
    plato.push({ a: ALIMENTOS[Number(t.dataset.agregarComida)], cant: 1 });
    toast(`${ALIMENTOS[Number(t.dataset.agregarComida)].nombre} agregado a tu plato`);
    if (actual !== 'comidas') ir('comidas');
    else refrescarPlato();
    $('#form-comida')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    return;
  }
  if (t.dataset.alimento !== undefined) {
    plato.push({ a: ALIMENTOS[Number(t.dataset.alimento)], cant: 1 });
    $('#buscar-alimento').value = '';
    $('#sugerencias').innerHTML = '';
    $('#buscar-alimento').focus();
    return refrescarPlato();
  }
  if (t.dataset.platoMas !== undefined) { plato[Number(t.dataset.platoMas)].cant += 0.5; return refrescarPlato(); }
  if (t.dataset.platoMenos !== undefined) {
    const i = Number(t.dataset.platoMenos);
    plato[i].cant -= 0.5;
    if (plato[i].cant <= 0) plato.splice(i, 1);
    return refrescarPlato();
  }
  if (t.id === 'add-manual') {
    const nombre = $('#man-nombre').value.trim();
    const kcal = Number($('#man-kcal').value) || 0;
    if (!nombre || (!kcal && verKcal())) return toast(verKcal() ? 'Escribe el nombre y las calorías' : 'Escribe el nombre');
    plato.push({ a: { nombre, porcion: '1 porción', kcal, p: Number($('#man-p').value) || 0, c: 0, g: 0 }, cant: 1 });
    $('#man-nombre').value = $('#man-kcal').value = $('#man-p').value = '';
    return refrescarPlato();
  }
  if (t.dataset.ej) return abrirModal(detalleEjercicio(t.dataset.ej));
  if (t.dataset.registrar) { cerrarModal(); ejercicioPreseleccionado = t.dataset.registrar; return ir('entrenar'); }
  if (t.id === 'add-serie') {
    const ult = $$('#series .serie').pop();
    $('#series').insertAdjacentHTML('beforeend', filaSerie(ult ? $('[name=reps]', ult).value : 10, ult ? $('[name=peso]', ult).value : ''));
    return;
  }
  if (t.classList.contains('quitar')) {
    if ($$('#series .serie').length > 1) t.closest('.serie').remove();
    return;
  }
  if (t.dataset.borrarEntreno) {
    S.entrenos = S.entrenos.filter((x) => x.id !== t.dataset.borrarEntreno);
    guardar();
    return ir('entrenar');
  }
  if (t.dataset.borrarComida) {
    S.comidas = S.comidas.filter((x) => x.id !== t.dataset.borrarComida);
    guardar();
    return ir('comidas');
  }
  if (t.closest('#seg-sexo')) {
    $$('#seg-sexo button').forEach((b) => b.classList.toggle('on', b === t));
    $('[name=sexo]').value = t.dataset.v;
    $('#bloque-ciclo').hidden = t.dataset.v !== 'mujer';
    document.documentElement.dataset.sexo = t.dataset.v;
    return;
  }
  if (t.closest('#seg-dias') || t.closest('#seg-lugar')) {
    const campo = t.closest('#seg-dias') ? 'diasSemana' : 'lugar';
    S.perfil = { sexo: 'mujer', objetivo: 'musculo', nivel: 'principiante', ...(S.perfil || {}), [campo]: t.dataset.v };
    if (campo === 'diasSemana') delete S.perfil.agenda;
    guardar();
    return ir('rutina');
  }
  if (t.closest('#energia')) {
    const k = hoyISO();
    S.checkins[k] = { ...(S.checkins[k] || {}), energia: Number(t.dataset.v), sueno: $('#sueno').value };
    guardar();
    return ir('hoy');
  }
});

document.addEventListener('change', async (e) => {
  const t = e.target;
  if (t.closest?.('#form-propuesta')) return actualizarEnlacesPropuesta();
  if (t.id === 'regla-fecha' && t.value) {
    if (t.value > hoyISO()) return toast('Elige una fecha que ya haya pasado');
    registrarRegla(t.value);
    toast(`Regla registrada el ${fechaCorta(t.value)} 🩸`);
    return ir(actual);
  }
  if (t.id === 'sel-deporte') {
    S.perfil = { sexo: 'mujer', objetivo: 'musculo', nivel: 'principiante', ...(S.perfil || {}), deporte: t.value };
    guardar();
    return ir('rutina');
  }
  if (t.name === 'situacion') $('#bloque-natural').hidden = t.value !== 'natural';
  if (t.id === 'sueno') {
    const k = hoyISO();
    S.checkins[k] = { energia: 3, ...(S.checkins[k] || {}), sueno: t.value };
    guardar();
    ir('hoy');
  }
  if (t.id === 'foto' && t.files[0]) {
    try {
      fotoTemporal = await comprimirImagen(t.files[0]);
      const p = $('#preview');
      p.src = fotoTemporal;
      p.hidden = false;
    } catch {
      toast('No se pudo leer la imagen');
    }
  }
});

document.addEventListener('input', (e) => {
  if (e.target.name === 'rpe') $('#rpe-v').textContent = e.target.value;
  if (e.target.closest?.('#form-propuesta')) actualizarEnlacesPropuesta();
  if (e.target.id === 'buscar-alimento') {
    const res = buscarAlimentos(e.target.value);
    $('#sugerencias').innerHTML = res.map((a) => `
      <button type="button" class="sug-item" data-alimento="${a.id}">
        <span><b>${a.nombre}</b><br><small class="muted">${a.porcion}</small></span>
        <small class="muted">${verKcal() ? `${a.kcal} kcal · ` : ''}${a.p} g prot. ＋</small>
      </button>`).join('') || (e.target.value.trim() ? '<p class="muted" style="margin:6px 0">Sin resultados. Agrégalo a mano abajo.</p>' : '');
  }
});

document.addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target;
  const fd = Object.fromEntries(new FormData(f));
  if (f.id === 'form-inicio') {
    if (!fd.fecha || fd.fecha > hoyISO()) return toast('Elige una fecha que ya haya pasado');
    S.perfil = { ...PERFIL_BASE, sexo: 'mujer', situacion: 'natural', ultimaRegla: fd.fecha };
    S.reglas = [];
    registrarRegla(fd.fecha);
    toast('¡Listo! Ya calculamos tu fase 🌙');
    return ir('hoy');
  }
  if (f.id === 'form-perfil') {
    const antes = S.perfil || {};
    S.perfil = { ...fd, agenda: antes.agenda };
    if (!S.perfil.agenda) delete S.perfil.agenda;
    // La fecha de la regla también se guarda en el historial
    if (fd.sexo === 'mujer' && fd.situacion === 'natural' && fd.ultimaRegla && fd.ultimaRegla !== antes.ultimaRegla) {
      if (fd.ultimaRegla > hoyISO()) return toast('La fecha de tu regla no puede ser futura');
      registrarRegla(fd.ultimaRegla);
    }
    guardar();
    toast('Perfil guardado');
    return ir('hoy');
  }
  if (f.id === 'form-entreno') {
    const series = $$('#series .serie')
      .map((r) => ({ reps: Number($('[name=reps]', r).value), peso: Number($('[name=peso]', r).value) || 0 }))
      .filter((s) => s.reps > 0);
    if (!series.length) return toast('Agrega al menos una serie');
    const entreno = { id: uid(), fecha: fd.fecha || hoyISO(), ejercicioId: fd.ejercicio, series, rpe: Number(fd.rpe) };
    S.entrenos.push(entreno);
    guardar();
    ir('entrenar');
    abrirModal(retroalimentacion(entreno));
    return;
  }
  if (f.id === 'form-comida') {
    if (!plato.length && !fotoTemporal) return toast('Agrega alimentos a tu plato o una foto');
    const items = itemsPlato();
    const t = sumaMacros(items);
    S.comidas.push({
      id: uid(), fecha: hoyISO(), tipo: fd.tipo, foto: fotoTemporal, items,
      desc: items.map((x) => x.nombre + (x.cant !== 1 ? ` ×${x.cant}` : '')).join(', ') || 'Comida (foto)',
      kcal: Math.round(t.kcal), proteina: Math.round(t.p), carb: Math.round(t.c), grasa: Math.round(t.g),
    });
    fotoTemporal = null;
    plato = [];
    guardar();
    toast('Comida guardada');
    return ir('comidas');
  }
});

// Si algo falla, mostrar un aviso en vez de dejar la pantalla en blanco
function mostrarError(msg) {
  const v = document.getElementById('view');
  if (v) v.insertAdjacentHTML('afterbegin', `<div class="tip warn"><b>Algo salió mal:</b> ${esc(String(msg))}<br><small>Recarga la página. Si sigue pasando, revisa que hayas subido todos los archivos de la carpeta <code>js/</code>.</small></div>`);
}
window.addEventListener('error', (e) => mostrarError(e.message));
window.addEventListener('unhandledrejection', (e) => mostrarError(e.reason?.message || e.reason));

window.__mareaOK = true;
try {
  ir('hoy');
} catch (err) {
  mostrarError(err.message);
}
