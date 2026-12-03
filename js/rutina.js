// Generador de la rutina semanal detallada.
// Usa: objetivo, nivel, días por semana, lugar (gimnasio/casa), deporte y contexto hormonal
// (fase del ciclo proyectada para cada día, o ritmo diario en hombres).

import { EJERCICIOS, OBJETIVOS, MUSCULOS } from './data.js?v=8';
import { diaDelCiclo, faseDelDia } from './ciclo.js?v=8';
import { DEPORTES } from './deportes.js?v=8';

// Plantillas de sesión de fuerza (patrones de movimiento en orden de prioridad)
const SESIONES = {
  fullA: { nombre: 'Cuerpo completo A', slots: ['sentadilla', 'empuje_h', 'jalon_v', 'bisagra', 'hombro_lat', 'core', 'biceps'] },
  fullB: { nombre: 'Cuerpo completo B', slots: ['bisagra', 'jalon_h', 'empuje_v', 'unilateral', 'gluteo', 'core', 'triceps'] },
  fullC: { nombre: 'Cuerpo completo C', slots: ['unilateral', 'empuje_h', 'jalon_h', 'gluteo', 'hombro_post', 'core', 'pantorrilla'] },
  torso: { nombre: 'Torso', slots: ['empuje_h', 'jalon_v', 'empuje_v', 'jalon_h', 'hombro_lat', 'biceps', 'triceps'] },
  pierna: { nombre: 'Pierna y glúteo', slots: ['sentadilla', 'bisagra', 'gluteo', 'unilateral', 'isquio', 'pantorrilla', 'core'] },
  empuje: { nombre: 'Empuje (pecho, hombro, tríceps)', slots: ['empuje_h', 'empuje_v', 'empuje_h', 'hombro_lat', 'triceps', 'core'] },
  jalon: { nombre: 'Jalón (espalda, bíceps)', slots: ['jalon_v', 'jalon_h', 'hombro_post', 'biceps', 'biceps', 'core'] },
};

const PLANES = {
  2: { nombre: 'Cuerpo completo', sesiones: ['fullA', 'fullB'] },
  3: { nombre: 'Cuerpo completo', sesiones: ['fullA', 'fullB', 'fullC'] },
  4: { nombre: 'Torso / Pierna', sesiones: ['torso', 'pierna', 'torso', 'pierna'] },
  5: { nombre: 'Torso / Pierna + Empuje / Jalón / Pierna', sesiones: ['torso', 'pierna', 'empuje', 'jalon', 'pierna'] },
  6: { nombre: 'Empuje / Jalón / Pierna ×2', sesiones: ['empuje', 'jalon', 'pierna', 'empuje', 'jalon', 'pierna'] },
};
const DIAS_ENTRENO = { 2: [0, 3], 3: [0, 2, 4], 4: [0, 1, 3, 4], 5: [0, 1, 2, 4, 5], 6: [0, 1, 2, 3, 4, 5] };
// Con deporte: cuántos días de fuerza según los días totales
const FUERZA_CON_DEPORTE = { 2: 1, 3: 1, 4: 2, 5: 2, 6: 3 };

const POR_NIVEL = { principiante: 4, intermedio: 5, avanzado: 6 };
const DIAS_SEM = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];
const PIERNA = new Set(['cuadriceps', 'isquios', 'gluteos', 'aductores', 'pantorrillas']);

const TEMPO = {
  fuerza: { txt: '2-1-1', expl: '2 s bajando, 1 s de pausa, sube con fuerza' },
  musculo: { txt: '3-0-1', expl: '3 s bajando, sube en 1 s' },
  grasa: { txt: '2-0-1', expl: '2 s bajando, sube en 1 s, ritmo constante' },
  salud: { txt: '2-0-2', expl: '2 s bajando y 2 s subiendo, controlado' },
};

const ESTIRAMIENTOS = {
  cuadriceps: 'Cuádriceps de pie, talón al glúteo (30 s por pierna)',
  isquios: 'Isquiotibiales: pierna estirada en un escalón e inclínate al frente (30 s por pierna)',
  gluteos: 'Figura 4 acostada/o para glúteo (30 s por lado)',
  aductores: 'Mariposa sentada/o (30 s)',
  pantorrillas: 'Pantorrilla contra la pared (30 s por pierna)',
  pecho: 'Pecho en el marco de una puerta (30 s)',
  dorsales: 'Postura del niño con brazos estirados (30 s)',
  hombros: 'Brazo cruzado al pecho (30 s por lado)',
  triceps: 'Tríceps detrás de la cabeza (30 s por lado)',
  biceps: 'Bíceps con la palma en la pared (30 s por lado)',
  espalda_baja: 'Rodillas al pecho, acostada/o (30 s)',
  abdomen: 'Cobra suave (20 s)',
  oblicuos: 'Inclinación lateral de pie (20 s por lado)',
  trapecio: 'Cuello: oreja al hombro (20 s por lado)',
  antebrazos: 'Antebrazo: brazo estirado, jala los dedos hacia ti (20 s)',
};

export function lunesDeEstaSemana(hoy = new Date()) {
  const d = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
}

function candidatosPara(patron, enCasa, usados) {
  return EJERCICIOS.filter((e) => e.patron === patron && (enCasa ? e.casa : !e.soloCasa) && !usados.has(e.id));
}

function elegirEjercicios(slots, indiceSesion, perfil, prevencion = []) {
  const enCasa = perfil.lugar === 'casa';
  const n = POR_NIVEL[perfil.nivel] || 5;
  const usados = new Set(), lista = [], conteo = {};
  for (const patron of slots) {
    if (lista.length >= n) break;
    const cand = candidatosPara(patron, enCasa, usados);
    if (!cand.length) continue;
    conteo[patron] = (conteo[patron] || 0) + 1;
    const ej = cand[(indiceSesion + conteo[patron] - 1) % cand.length];
    usados.add(ej.id);
    lista.push(ej);
  }
  // Asegura al menos un ejercicio de prevención del deporte
  if (prevencion.length && !lista.some((e) => prevencion.includes(e.id))) {
    const prev = EJERCICIOS.find((e) => prevencion[indiceSesion % prevencion.length] === e.id && (enCasa ? e.casa : !e.soloCasa))
      || EJERCICIOS.find((e) => prevencion.includes(e.id) && (enCasa ? e.casa : !e.soloCasa));
    if (prev) {
      if (lista.length >= n) lista[lista.length - 1] = prev;
      else lista.push(prev);
    }
  }
  return lista;
}

function seriesBase(objetivo, nivel) {
  const [a, b] = OBJETIVOS[objetivo].series.split('–').map(Number);
  return nivel === 'principiante' || !b ? a : b;
}

function segundosDescanso(txt) {
  const n = txt.match(/\d+/g).map(Number);
  const prom = n.length > 1 ? (n[0] + n[1]) / 2 : n[0];
  return txt.includes('min') ? prom * 60 : prom;
}

function ajusteFase(fase) {
  switch (fase) {
    case 'menstrual':
      return { seriesDelta: -1, rpe: '6–7', extraDescanso: 0, nota: 'Versión ligera: si tienes cólicos o poca energía, haz una serie menos o cambia por movilidad. Si te sientes bien, entrena normal.' };
    case 'folicular':
      return { seriesDelta: 0, rpe: '8–9', extraDescanso: 0, nota: 'Día ideal para subir cargas e intentar récords personales.' };
    case 'ovulatoria':
      return { seriesDelta: 0, rpe: '8–9', extraDescanso: 0, nota: 'Fuerza alta: ve pesado, pero calienta muy bien y cuida las rodillas en saltos.' };
    case 'lutea':
      return { seriesDelta: 0, rpe: '7–8', extraDescanso: 30, nota: 'Intensidad moderada; descansa 30 s más entre series e hidrátate bien.' };
    default:
      return { seriesDelta: 0, rpe: '7–8', extraDescanso: 0, nota: '' };
  }
}

function calentamientoFuerza(ejercicios, enCasa) {
  const musc = ejercicios.flatMap((e) => e.primarios);
  const pierna = musc.filter((m) => PIERNA.has(m)).length;
  const torso = musc.length - pierna;
  const pasos = [enCasa ? '5 min de saltos suaves, marcha en el lugar o escaleras' : '5 min de bici, caminadora o elíptica a ritmo suave'];
  if (pierna >= torso) {
    pasos.push('Movilidad: 10 círculos de cadera, 10 balanceos de pierna por lado y 10 sentadillas sin peso');
    pasos.push('Activación: 15 puentes de glúteo');
  }
  if (torso > 0) {
    pasos.push('Movilidad: 10 círculos de brazos, 10 rotaciones de espalda alta por lado');
    pasos.push(enCasa ? 'Activación: 10 lagartijas inclinadas en la pared' : 'Activación: 15 aperturas con liga o polea ligera');
  }
  pasos.push(`Series de aproximación: 1–2 series ligeras de ${ejercicios[0]?.nombre.toLowerCase() || 'tu primer ejercicio'} (50–70% del peso)`);
  return pasos;
}

function enfriamiento(musculos) {
  const unicos = [...new Set(musculos)].filter((m) => ESTIRAMIENTOS[m]).slice(0, 4);
  return ['2–3 min caminando o respirando profundo para bajar pulsaciones', ...unicos.map((m) => ESTIRAMIENTOS[m])];
}

function diaFuerza(base, slots, nombre, idx, p, ctx, reducido = false) {
  const obj = OBJETIVOS[p.objetivo] || OBJETIVOS.musculo;
  const aj = ajusteFase(base.fase);
  const nSeries = Math.max(2, seriesBase(p.objetivo in OBJETIVOS ? p.objetivo : 'musculo', p.nivel) + aj.seriesDelta - (reducido ? 1 : 0));
  const dep = DEPORTES[p.deporte] || DEPORTES.ninguno;
  const tempo = TEMPO[p.objetivo] || TEMPO.musculo;
  const descSeg = segundosDescanso(obj.descanso) + aj.extraDescanso;
  let lista = elegirEjercicios(slots, idx, p, dep.prevencion);
  if (reducido) lista = lista.slice(0, Math.max(3, lista.length - 1));
  const ejercicios = lista.map((e) => {
    const isom = e.id === 'plancha' || e.id === 'plancha_lateral';
    return {
      id: e.id, nombre: e.nombre, primarios: e.primarios, secundarios: e.secundarios,
      series: e.patron === 'core' ? Math.min(nSeries, 3) : nSeries,
      reps: isom ? '30–45 s' : e.patron === 'pantorrilla' ? '12–20' : obj.reps,
      tempo: isom ? 'sostener' : tempo.txt,
      descanso: obj.descanso + (aj.extraDescanso ? ' +30 s' : ''),
      prevencion: dep.prevencion.includes(e.id),
    };
  });
  const minutos = 10 + 6 + ejercicios.reduce((s, e) => s + (e.series * (40 + descSeg)) / 60, 0);
  let nota = aj.nota;
  if (!ctx.usaCiclo && p.sexo === 'hombre') nota = 'Si puedes, entrena por la tarde (15–19 h), cuando suele estar el pico de fuerza.';
  if (p.sexo === 'mujer' && p.situacion === 'menopausia') nota = 'Prioriza la fuerza con cargas progresivas: protege hueso y músculo.';
  return {
    ...base, tipo: 'fuerza', titulo: nombre, rpe: aj.rpe, tempo, nota,
    duracion: Math.round(minutos / 5) * 5,
    calentamiento: calentamientoFuerza(ejercicios, p.lugar === 'casa'),
    ejercicios,
    enfriamiento: enfriamiento(ejercicios.flatMap((e) => e.primarios)),
  };
}

function diaDeporte(base, sesion, dep) {
  let s = { ...sesion }, nota = '';
  if (base.fase === 'menstrual' && s.intensidad === 'alta') {
    nota = 'Fase menstrual: si te sientes con poca energía, haz esta sesión a 6/10 o cámbiala por una suave.';
  } else if (base.fase === 'ovulatoria') {
    nota = dep.faseOvulatoria || 'Energía alta: buen día para la sesión más intensa, con buen calentamiento.';
  } else if (base.fase === 'lutea') {
    nota = 'Fase lútea: tu temperatura corporal es más alta; hidrátate más y no fuerces el ritmo.';
  } else if (base.fase === 'folicular' && s.intensidad === 'alta') {
    nota = 'Fase folicular: aprovecha para ir fuerte.';
  }
  return {
    ...base, tipo: 'deporte', titulo: `${dep.icono} ${s.nombre}`, intensidad: s.intensidad, nota,
    duracion: s.min + 15,
    calentamiento: ['5 min de movimiento suave (trote, bici o cuerda)', 'Movilidad dinámica: balanceos de pierna, círculos de cadera y de brazos', 'Activación específica: 3–4 aceleraciones o gestos del deporte progresivos'],
    principal: s.detalle,
    enfriamiento: enfriamiento(dep.musculos),
  };
}

export function generarRutina(perfil, hoy = new Date()) {
  const p = { objetivo: 'musculo', nivel: 'principiante', diasSemana: 3, lugar: 'gimnasio', deporte: 'ninguno', ...perfil };
  const dias = Math.min(6, Math.max(2, Number(p.diasSemana) || 3));
  const dep = DEPORTES[p.deporte] || DEPORTES.ninguno;
  const conDeporte = p.deporte && p.deporte !== 'ninguno';
  const lunes = lunesDeEstaSemana(hoy);
  const hoyStr = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate()).toDateString();
  const usaCiclo = !!(p.sexo === 'mujer' && p.situacion === 'natural' && p.ultimaRegla);
  const dur = Number(p.duracionCiclo) || 28;
  const ctx = { usaCiclo };

  // ¿Qué toca cada día? 'fuerza' | 'deporte' | 'descanso'
  let tipos = Array(7).fill('descanso');
  const agendaValida = Array.isArray(p.agenda) && p.agenda.length === 7;
  if (agendaValida) {
    // Agenda elegida por la persona (gym / deporte / descanso)
    tipos = p.agenda.map((a) => (a === 'gym' ? 'fuerza' : a === 'ambos' ? (conDeporte ? 'doble' : 'fuerza') : a === 'deporte' && conDeporte ? 'deporte' : 'descanso'));
  } else {
    const diasEntreno = DIAS_ENTRENO[dias];
    if (!conDeporte) diasEntreno.forEach((d) => (tipos[d] = 'fuerza'));
    else {
      const nF = FUERZA_CON_DEPORTE[dias], nD = dias - nF;
      let f = 0, d = 0;
      diasEntreno.forEach((dia, i) => {
        const tocaDeporte = (d < nD) && (f >= nF || (i % 2 === 0) === (nD >= nF));
        tipos[dia] = tocaDeporte ? 'deporte' : 'fuerza';
        if (tocaDeporte) d++; else f++;
      });
    }
  }

  // Sesiones de fuerza según cuántos días de gym hay
  const nGym = tipos.filter((t) => t === 'fuerza' || t === 'doble').length;
  const rot = (arr, k) => [...arr.slice(k), ...arr.slice(0, k)];
  let sesionesFuerza;
  if (conDeporte) {
    sesionesFuerza = Array.from({ length: nGym }, (_, k) => ({
      slots: k % 2 === 0 ? dep.enfoque : rot(dep.enfoque, 2),
      nombre: `Fuerza para ${dep.nombre.toLowerCase()} ${'ABCDEF'[k]}`,
    }));
  } else {
    const base = nGym <= 1 ? ['fullA'] : PLANES[Math.min(6, nGym)].sesiones;
    sesionesFuerza = Array.from({ length: nGym }, (_, k) => {
      const key = base[k % base.length];
      return { slots: SESIONES[key].slots, nombre: SESIONES[key].nombre };
    });
  }

  let idxFuerza = 0, idxDeporte = 0;
  const semana = DIAS_SEM.map((nombreDia, i) => {
    const fecha = new Date(lunes);
    fecha.setDate(lunes.getDate() + i);
    let fase = null, diaCiclo = null;
    if (usaCiclo) {
      diaCiclo = diaDelCiclo(p.ultimaRegla, dur, fecha);
      fase = diaCiclo ? faseDelDia(diaCiclo, dur, Number(p.duracionRegla) || 5) : null;
    }
    const base = { nombreDia, fecha, fase, diaCiclo, esHoy: fecha.toDateString() === hoyStr };
    if (tipos[i] === 'descanso') {
      let descanso = 'Descanso activo: caminata de 30–45 min o 15 min de movilidad.';
      if (p.objetivo === 'grasa') descanso = 'Cardio suave 20–30 min (caminar rápido, bici, nadar) + movilidad.';
      if (fase === 'menstrual') descanso = 'Descanso: yoga suave, estiramientos o caminar. Escucha a tu cuerpo.';
      return { ...base, tipo: 'descanso', titulo: 'Descanso', descanso };
    }
    if (tipos[i] === 'deporte') return diaDeporte(base, dep.sesiones[idxDeporte++ % dep.sesiones.length], dep);
    if (tipos[i] === 'doble') {
      // Deporte + gym el mismo día: la fuerza va con menos volumen
      const dd = diaDeporte(base, dep.sesiones[idxDeporte++ % dep.sesiones.length], dep);
      const sfd = sesionesFuerza[idxFuerza];
      const df = diaFuerza(base, sfd.slots, sfd.nombre, idxFuerza++, p, ctx, true);
      return {
        ...df, tipo: 'doble',
        titulo: `${dd.titulo} + 🏋️ ${df.titulo}`,
        sesionDeporte: dd.titulo, intensidad: dd.intensidad, principal: dd.principal,
        duracionDeporte: dd.duracion, duracionFuerza: df.duracion, duracion: dd.duracion + df.duracion - 10,
        enfriamiento: [...new Set([...dd.enfriamiento, ...df.enfriamiento])].slice(0, 6),
        nota: [
          'Día doble: si puedes, sepáralos (por ejemplo deporte en la mañana y gym en la tarde, con 6 h entre sesiones). Si van juntos, haz primero lo que más te importe hoy.',
          'La fuerza de hoy trae una serie menos para que no llegues agotada/o.',
          dd.nota,
        ].filter(Boolean).join(' '),
      };
    }
    const sf = sesionesFuerza[idxFuerza];
    return diaFuerza(base, sf.slots, sf.nombre, idxFuerza++, p, ctx);
  });

  const nEntreno = tipos.filter((t) => t !== 'descanso').length;
  const nDep = tipos.filter((t) => t === 'deporte' || t === 'doble').length;
  const dd = (n) => `${n} ${n === 1 ? 'día' : 'días'}`;
  const nombrePlan = conDeporte
    ? `${dep.icono} ${dep.nombre} (${dd(nDep)}) + fuerza (${dd(nGym)})`
    : `${nGym <= 1 ? 'Cuerpo completo' : PLANES[Math.min(6, nGym)].nombre} (${dd(nGym)})`;
  return {
    plan: nombrePlan, dias: nEntreno, lugar: p.lugar, personalizada: agendaValida,
    agenda: tipos.map((t) => (t === 'fuerza' ? 'gym' : t === 'doble' ? 'ambos' : t)), objetivo: (OBJETIVOS[p.objetivo] || OBJETIVOS.musculo).nombre,
    deporte: dep, conDeporte, semana, embarazo: p.sexo === 'mujer' && p.situacion === 'embarazo',
  };
}

export { MUSCULOS };
