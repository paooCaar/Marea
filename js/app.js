import { EJERCICIOS, MUSCULOS, GRUPOS, OBJETIVOS } from './data.js';
import { bodySVG as dibujarCuerpo } from './body.js';
import { FASES, diaDelCiclo, faseDelDia, rangosFases, diasParaRegla, ritmoDiario } from './ciclo.js';

/* ---------------- Almacenamiento local ---------------- */
const KEY = 'marea.v1';
const estadoInicial = { perfil: null, entrenos: [], comidas: [], checkins: {} };
let S = cargar();

function cargar() {
  try {
    return { ...estadoInicial, ...JSON.parse(localStorage.getItem(KEY) || '{}') };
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
    return { tipo: 'ciclo', dia, fase, dur };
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
      <h1>Hola, ${esc(p.nombre || '')} 👋</h1>
      ${tarjetaHormonal(ctx)}
    </div>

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
      <p style="margin-top:8px"><b>Día ${ctx.dia} de tu ciclo · Fase ${f.nombre}</b> — faltan ~${diasParaRegla(ctx.dia, ctx.dur)} días para tu próxima regla.</p>
      <div class="cycle-bar">${bar}<span class="cycle-marker" style="left:calc(${pos}% - 2px)"></span></div>
      <div class="legend">${Object.values(FASES).map((x) => `<span><i style="background:${x.color}"></i>${x.nombre}</span>`).join('')}</div>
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

function musculosOlvidados(vol, vMin) {
  if (!S.entrenos.length) return '<p class="muted">Aún no hay entrenamientos esta semana. Ve a <b>Entrenar</b> para registrar uno.</p>';
  const bajos = Object.keys(MUSCULOS).filter((m) => (vol[m] || 0) < Math.min(3, vMin / 2));
  if (!bajos.length) return '<div class="tip ok">¡Semana balanceada! Todos tus músculos están recibiendo estímulo.</div>';
  return `<div class="tip warn">Músculos con poco trabajo esta semana: ${bajos.map((m) => `<span class="tag">${MUSCULOS[m]}</span>`).join('')}</div>`;
}

let filtroGrupo = 'todos';
vistas.ejercicios = () => {
  const lista = EJERCICIOS.filter((e) => filtroGrupo === 'todos' || e.grupo === filtroGrupo);
  return `
    <h1>Ejercicios y músculos</h1>
    <p class="muted">Toca un ejercicio para ver qué músculos trabaja, la técnica y consejos para ti.</p>
    <div class="filters">
      <button class="btn small ${filtroGrupo === 'todos' ? '' : 'ghost'}" data-grupo="todos">Todos</button>
      ${Object.entries(GRUPOS).map(([k, v]) => `<button class="btn small ${filtroGrupo === k ? '' : 'ghost'}" data-grupo="${k}">${v}</button>`).join('')}
    </div>
    <div class="card list" style="margin-top:12px">
      ${lista.map((e) => `
        <div class="item" data-ej="${e.id}">
          <div><b>${e.nombre}</b><br><small class="muted">${e.primarios.map((m) => MUSCULOS[m]).join(', ')} · ${e.equipo}</small></div>
          <span class="muted">›</span>
        </div>`).join('')}
    </div>`;
};

function detalleEjercicio(id) {
  const e = ej(id);
  const sexo = S.perfil?.sexo;
  const obj = OBJETIVOS[S.perfil?.objetivo || 'musculo'];
  const nivel = S.perfil?.nivel || 'principiante';
  return `
    <h2>${e.nombre}</h2>
    <small class="muted">${GRUPOS[e.grupo]} · ${e.equipo}</small>
    ${bodySVG({ primarios: e.primarios, secundarios: e.secundarios, etiquetas: true })}
    <div class="row wrap" style="justify-content:center">
      ${e.primarios.map((m) => `<span class="tag p">${MUSCULOS[m]}</span>`).join('')}
      ${e.secundarios.map((m) => `<span class="tag s">${MUSCULOS[m]}</span>`).join('')}
    </div>
    <p class="muted" style="text-align:center"><span class="tag p">principal</span><span class="tag s">apoyo</span></p>
    <div class="card"><h3>Para tu objetivo: ${obj.nombre}</h3>
      <p>${obj.series} series de ${obj.reps} repeticiones · descanso ${obj.descanso}${nivel === 'principiante' ? '. Empieza con un peso que domines y prioriza la técnica.' : ''}</p></div>
    <div class="card"><h3>Técnica</h3><ul class="clean">${e.tecnica.map((t) => `<li>${t}</li>`).join('')}</ul></div>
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
vistas.comidas = () => {
  const hoy = S.comidas.filter((c) => c.fecha === hoyISO());
  const kcal = hoy.reduce((s, c) => s + Number(c.kcal || 0), 0);
  const prot = hoy.reduce((s, c) => s + Number(c.proteina || 0), 0);
  const objP = proteinaObjetivo();
  const anteriores = S.comidas.filter((c) => c.fecha !== hoyISO()).sort((a, b) => b.fecha.localeCompare(a.fecha)).slice(0, 12);
  return `
    <h1>Comidas</h1>
    <div class="card">
      <div class="grid2">
        <div class="stat"><b>${kcal}</b><span>kcal hoy</span></div>
        <div class="stat"><b>${prot} / ${objP} g</b><span>proteína</span></div>
      </div>
      <div class="bar" style="margin-top:10px"><div style="width:${Math.min(100, (prot / objP) * 100)}%"></div></div>
      ${proteinaTip(prot, objP)}
    </div>

    <form class="card" id="form-comida">
      <h2>Agregar comida</h2>
      <label class="btn ghost block" style="text-align:center;color:var(--ink)">
        📷 Tomar o subir foto
        <input type="file" accept="image/*" capture="environment" id="foto" hidden />
      </label>
      <img id="preview" class="preview" ${fotoTemporal ? `src="${fotoTemporal}"` : 'hidden'} alt="Vista previa de la comida" />
      <label>Tipo</label>
      <select name="tipo"><option>Desayuno</option><option>Comida</option><option>Cena</option><option>Snack</option><option>Pre-entreno</option><option>Post-entreno</option></select>
      <label>¿Qué comiste?</label>
      <input name="desc" placeholder="Ej. tacos de pollo con frijoles" />
      <div class="grid2">
        <div><label>Calorías (aprox.)</label><input type="number" name="kcal" min="0" placeholder="kcal" /></div>
        <div><label>Proteína (g)</label><input type="number" name="proteina" min="0" placeholder="g" /></div>
      </div>
      <small class="muted">Próximamente: estimación automática de calorías y proteína a partir de la foto con IA.</small>
      <button class="btn accent block" style="margin-top:12px">Guardar comida</button>
    </form>

    <h2>Hoy</h2>
    ${hoy.length ? `<div class="meals">${hoy.map(tarjetaComida).join('')}</div>` : '<p class="muted">Aún no registras comidas hoy.</p>'}
    ${anteriores.length ? `<h2 style="margin-top:16px">Días anteriores</h2><div class="meals">${anteriores.map(tarjetaComida).join('')}</div>` : ''}
  `;
};

function tarjetaComida(c) {
  return `<div class="meal">
    ${c.foto ? `<img src="${c.foto}" alt="${esc(c.desc)}" />` : '<div class="noimg">🍽</div>'}
    <div class="info"><b>${esc(c.tipo)}</b> · <small class="muted">${fechaCorta(c.fecha)}</small><br>${esc(c.desc)}<br>
      <small class="muted">${c.kcal || '–'} kcal · ${c.proteina || '–'} g prot.</small>
      <button class="btn ghost small" data-borrar-comida="${c.id}" style="float:right" aria-label="Borrar">🗑</button></div>
  </div>`;
}

function proteinaTip(prot, obj) {
  const ctx = contextoHormonal();
  let extra = '';
  if (ctx?.tipo === 'ciclo' && FASES[ctx.fase]) extra = `<div class="tip">🩸 Fase ${FASES[ctx.fase].nombre}: ${FASES[ctx.fase].nutricion}</div>`;
  if (prot >= obj) return `<div class="tip ok">¡Cumpliste tu meta de proteína! 💪</div>${extra}`;
  return `<p class="muted">Te faltan <b>${obj - prot} g</b> de proteína (meta ≈ ${S.perfil?.objetivo === 'salud' ? '1.2' : '1.6'} g por kg de peso).</p>${extra}`;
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
  const p = S.perfil || { sexo: 'mujer', situacion: 'natural', duracionCiclo: 28, duracionRegla: 5, objetivo: 'musculo', nivel: 'principiante' };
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
          <label>Primer día de tu última regla</label><input type="date" name="ultimaRegla" value="${p.ultimaRegla || ''}" />
          <div class="grid2">
            <div><label>Duración del ciclo (días)</label><input type="number" name="duracionCiclo" min="21" max="40" value="${p.duracionCiclo || 28}" /></div>
            <div><label>Días de regla</label><input type="number" name="duracionRegla" min="2" max="9" value="${p.duracionRegla || 5}" /></div>
          </div>
        </div>
      </div>

      <div class="grid2">
        <div><label>Edad</label><input type="number" name="edad" min="12" max="100" value="${p.edad || ''}" /></div>
        <div><label>Peso (kg)</label><input type="number" name="peso" min="30" max="250" step="0.1" value="${p.peso || ''}" /></div>
      </div>
      <label>Objetivo</label>
      <select name="objetivo">${Object.entries(OBJETIVOS).map(([k, v]) => `<option value="${k}" ${o(k, p.objetivo)}>${v.nombre}</option>`).join('')}</select>
      <label>Nivel</label>
      <select name="nivel">
        <option value="principiante" ${o('principiante', p.nivel)}>Principiante (menos de 6 meses)</option>
        <option value="intermedio" ${o('intermedio', p.nivel)}>Intermedio (6 meses – 2 años)</option>
        <option value="avanzado" ${o('avanzado', p.nivel)}>Avanzado (más de 2 años)</option>
      </select>
      <button class="btn accent block" style="margin-top:14px">Guardar perfil</button>
    </form>
    <div class="card">
      <h2>Datos</h2>
      <p class="muted">Todo se guarda solo en este dispositivo (demo sin servidor).</p>
      <div class="row wrap">
        <button class="btn ghost small" id="demo-btn">Cargar datos de ejemplo</button>
        <button class="btn ghost small" id="reset-btn">Borrar todo</button>
      </div>
    </div>
    <p class="muted" style="font-size:.78rem">Marea ofrece orientación general y no sustituye la consulta con profesionales de la salud. La investigación sobre entrenar según el ciclo menstrual aún es limitada; usa también cómo te sientes cada día.</p>`;
};

/* ---------------- Datos de ejemplo ---------------- */
function cargarDemo() {
  const d = (n) => new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);
  S = {
    perfil: { nombre: 'Ana', sexo: 'mujer', situacion: 'natural', ultimaRegla: d(9), duracionCiclo: 28, duracionRegla: 5, edad: 27, peso: 62, objetivo: 'musculo', nivel: 'intermedio' },
    entrenos: [
      { id: uid(), fecha: d(6), ejercicioId: 'sentadilla', series: [{ reps: 10, peso: 16 }, { reps: 10, peso: 16 }, { reps: 9, peso: 16 }], rpe: 7 },
      { id: uid(), fecha: d(6), ejercicioId: 'hip_thrust', series: [{ reps: 12, peso: 40 }, { reps: 12, peso: 40 }, { reps: 10, peso: 40 }], rpe: 8 },
      { id: uid(), fecha: d(4), ejercicioId: 'remo', series: [{ reps: 10, peso: 10 }, { reps: 10, peso: 10 }, { reps: 10, peso: 10 }], rpe: 7 },
      { id: uid(), fecha: d(4), ejercicioId: 'press_banca', series: [{ reps: 10, peso: 8 }, { reps: 9, peso: 8 }, { reps: 8, peso: 8 }], rpe: 8 },
      { id: uid(), fecha: d(2), ejercicioId: 'peso_muerto_rumano', series: [{ reps: 10, peso: 30 }, { reps: 10, peso: 30 }, { reps: 10, peso: 30 }], rpe: 7 },
      { id: uid(), fecha: d(2), ejercicioId: 'plancha', series: [{ reps: 30, peso: 0 }, { reps: 30, peso: 0 }], rpe: 6 },
    ],
    comidas: [
      { id: uid(), fecha: hoyISO(), tipo: 'Desayuno', desc: 'Huevos revueltos con frijoles y tortilla', kcal: 450, proteina: 25, foto: null },
    ],
    checkins: {},
    tema: S.tema,
  };
  guardar();
  toast('Datos de ejemplo cargados');
  ir('hoy');
}

/* ---------------- Navegación y eventos ---------------- */
let actual = 'hoy';
function ir(tab) {
  actual = tab;
  aplicarTema();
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

document.addEventListener('click', async (e) => {
  const t = e.target.closest('button, .item, [data-go]');
  if (!t) return;
  if (t.dataset.tab) return ir(t.dataset.tab);
  if (t.dataset.go) return ir(t.dataset.go);
  if (t.id === 'tema-btn') {
    S.tema = temaActual() === 'dark' ? 'light' : 'dark';
    guardar();
    return aplicarTema();
  }
  if (t.id === 'demo-btn') return cargarDemo();
  if (t.id === 'reset-btn') {
    S = { ...estadoInicial, checkins: {}, tema: S.tema };
    guardar();
    toast('Datos borrados');
    return ir('hoy');
  }
  if (t.dataset.grupo) { filtroGrupo = t.dataset.grupo; return ir('ejercicios'); }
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
  if (t.closest('#energia')) {
    const k = hoyISO();
    S.checkins[k] = { ...(S.checkins[k] || {}), energia: Number(t.dataset.v), sueno: $('#sueno').value };
    guardar();
    return ir('hoy');
  }
});

document.addEventListener('change', async (e) => {
  const t = e.target;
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
});

document.addEventListener('submit', (e) => {
  e.preventDefault();
  const f = e.target;
  const fd = Object.fromEntries(new FormData(f));
  if (f.id === 'form-perfil') {
    S.perfil = { ...fd };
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
    if (!fd.desc && !fotoTemporal) return toast('Agrega una foto o descripción');
    S.comidas.push({ id: uid(), fecha: hoyISO(), tipo: fd.tipo, desc: fd.desc, kcal: fd.kcal, proteina: fd.proteina, foto: fotoTemporal });
    fotoTemporal = null;
    guardar();
    toast('Comida guardada');
    return ir('comidas');
  }
});

ir('hoy');
