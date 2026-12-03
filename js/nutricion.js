// Plan de nutrición del día: conecta la comida con lo que toca entrenar,
// la fase del ciclo y el deporte. Valores orientativos, no sustituyen a una nutrióloga.

import { ALIMENTOS } from './alimentos.js?v=8';
import { DEPORTES } from './deportes.js?v=8';

// Gasto de cada deporte (MET aproximado a intensidad media)
const MET = { correr: 9, futbol: 8, natacion: 7, ciclismo: 7.5, basquetbol: 7, voleibol: 4.5, tenis: 7, yoga: 3, crossfit: 8, boxeo: 8 };
const FACTOR_INT = { suave: 0.75, media: 1, alta: 1.2 };
// Carbohidratos (g por kg) según el tipo de día — guías de nutrición deportiva
const CARBS = { descanso: 3, fuerza: 4, suave: 4, media: 5, alta: 6 };

const TAGS = {
  hierro: ['Lentejas cocidas', 'Espinaca cocida', 'Bistec de res', 'Frijoles de olla', 'Garbanzos cocidos', 'Huevo', 'Tofu'],
  vitc: ['Naranja', 'Fresas', 'Papaya', 'Mango', 'Piña', 'Jitomate'],
  magnesio: ['Almendras', 'Cacahuates', 'Chocolate', 'Plátano', 'Aguacate', 'Chía', 'Espinaca cocida'],
  pre: ['Plátano', 'Avena cruda', 'Pan integral', 'Tortilla de maíz', 'Camote', 'Yogur griego natural sin grasa', 'Arroz blanco cocido'],
  post: ['Yogur griego natural sin grasa', 'Pechuga de pollo a la plancha', 'Huevo', 'Atún en agua', 'Licuado de plátano con leche', 'Proteína en polvo (whey)', 'Queso cottage'],
  durante: ['Bebida isotónica', 'Plátano', 'Sandía'],
  omega3: ['Salmón', 'Chía', 'Almendras'],
  calcio: ['Leche descremada', 'Yogur griego natural sin grasa', 'Queso panela', 'Queso cottage', 'Tofu'],
  proteina: ['Pechuga de pollo a la plancha', 'Atún en agua', 'Yogur griego natural sin grasa', 'Claras de huevo', 'Queso cottage', 'Proteína en polvo (whey)', 'Tilapia / pescado blanco', 'Camarones'],
};

const porNombre = (n) => ALIMENTOS.find((a) => a.nombre === n);
const idsDe = (tag, max = 6) => TAGS[tag].map(porNombre).filter(Boolean).slice(0, max).map((a) => a.id);

function gastoEjercicio(dia, perfil) {
  const peso = Number(perfil.peso) || 65;
  if (!dia || dia.tipo === 'descanso') return 0;
  const fuerza = (min) => Math.round((5 - 1) * peso * (min / 60) * 0.85);
  const deporte = (min) => Math.round(((MET[perfil.deporte] || 6) - 1) * peso * ((min - 15) / 60) * (FACTOR_INT[dia.intensidad] || 1));
  if (dia.tipo === 'fuerza') return fuerza(dia.duracion);
  if (dia.tipo === 'doble') return fuerza(dia.duracionFuerza) + deporte(dia.duracionDeporte);
  return deporte(dia.duracion);
}

export function planNutricion(perfil = {}, dia = null, comidasHoy = []) {
  const peso = Number(perfil.peso), alt = Number(perfil.altura), edad = Number(perfil.edad);
  const completo = peso && alt && edad;
  const pesoCalc = peso || 65;
  const fase = dia?.fase || null;
  const tipoDia = !dia || dia.tipo === 'descanso' ? 'descanso' : dia.tipo === 'fuerza' ? 'fuerza' : (dia.intensidad || 'media');
  const doble = dia?.tipo === 'doble';
  const dep = DEPORTES[perfil.deporte];

  // ---- Calorías del día ----
  let kcal = null, desglose = [];
  if (completo) {
    const sexoAj = perfil.sexo === 'hombre' ? 5 : perfil.sexo === 'mujer' ? -161 : -78;
    const tmb = 10 * peso + 6.25 * alt - 5 * edad + sexoAj;
    const base = Math.round(tmb * 1.35);
    const ejercicio = gastoEjercicio(dia, perfil);
    const lutea = fase === 'lutea' ? 150 : 0;
    const ajObj = { grasa: -0.15, musculo: 0.08, fuerza: 0.05, salud: 0 }[perfil.objetivo] || 0;
    const objetivo = Math.round(base * ajObj);
    kcal = Math.round((base + ejercicio + lutea + objetivo) / 10) * 10;
    desglose = [
      { txt: 'Tu cuerpo en el día (metabolismo + actividad diaria)', kcal: base },
      ejercicio ? { txt: dia.tipo === 'fuerza' ? 'Entrenamiento de fuerza' : doble ? `${dep?.nombre || 'Deporte'} + gym` : `${dep?.nombre || 'Deporte'} (${dia.intensidad})`, kcal: ejercicio } : null,
      lutea ? { txt: 'Fase lútea (tu gasto sube un poco)', kcal: lutea } : null,
      objetivo ? { txt: perfil.objetivo === 'grasa' ? 'Ajuste suave para tu objetivo' : 'Extra para ganar músculo/fuerza', kcal: objetivo } : null,
    ].filter(Boolean);
  }

  // ---- Macros ----
  const pGkg = perfil.objetivo === 'salud' ? 1.2 : perfil.objetivo === 'grasa' ? 1.8 : 1.6;
  const p = Math.round(pesoCalc * pGkg);
  let c = Math.round(pesoCalc * (Math.min(7, CARBS[tipoDia] + (doble ? 1 : 0)) - (perfil.objetivo === 'grasa' ? 0.5 : 0)));
  let g = null;
  if (kcal) {
    g = Math.round((kcal - p * 4 - c * 4) / 9);
    const gMin = Math.round(pesoCalc * 0.8);
    if (g < gMin) { g = gMin; c = Math.max(0, Math.round((kcal - p * 4 - g * 9) / 4)); }
  }
  const minEjer = dia && dia.tipo !== 'descanso' ? dia.duracion : 0;
  const agua = Math.round((0.035 * pesoCalc + 0.5 * (minEjer / 60) + (fase === 'lutea' ? 0.3 : 0)) * 10) / 10;

  // ---- Resumen conectado ----
  const enfoque = [];
  if (doble) enfoque.push(`Día doble (${dep?.nombre.toLowerCase() || 'deporte'} + gym): tu cuerpo necesita más energía hoy. Come entre las dos sesiones algo con carbohidratos y proteína.`);
  else if (tipoDia === 'descanso') enfoque.push('Día de descanso: menos carbohidratos que un día de entreno, proteína igual de alta para recuperar.');
  else if (dia.tipo === 'fuerza') enfoque.push('Día de fuerza: reparte la proteína en 3–4 comidas y come carbohidratos antes y después de entrenar.');
  else if (tipoDia === 'alta') enfoque.push(`Sesión intensa de ${dep?.nombre.toLowerCase() || 'tu deporte'}: es el día con más carbohidratos de tu semana (${CARBS.alta} g/kg).`);
  else enfoque.push(`Sesión de ${dep?.nombre.toLowerCase() || 'tu deporte'}: carbohidratos moderados y buena hidratación.`);
  if (fase === 'menstrual') enfoque.push('Fase menstrual: prioriza hierro (frijoles, lentejas, carne roja, espinaca) junto con vitamina C para absorberlo.');
  if (fase === 'folicular') enfoque.push('Fase folicular: tu cuerpo usa muy bien los carbohidratos; aprovéchalos alrededor del entrenamiento.');
  if (fase === 'ovulatoria') enfoque.push('Fase ovulatoria: energía alta; mantén proteína y fibra, e hidrátate bien.');
  if (fase === 'lutea') enfoque.push('Fase lútea: es normal y sano tener más hambre; tu cuerpo gasta un poco más. Magnesio y carbohidratos complejos ayudan con los antojos.');
  if (perfil.sexo === 'mujer' && perfil.situacion === 'menopausia') enfoque.push('Menopausia: calcio, vitamina D y proteína alta para proteger huesos y músculo.');
  if (perfil.objetivo === 'grasa' && (tipoDia === 'alta' || minEjer >= 75)) enfoque.push('Hoy entrenas fuerte: come bien para tener energía. Comer poco en días intensos afecta tu rendimiento y tus hormonas.');

  // ---- Momentos e ideas ----
  const momentos = [];
  if (tipoDia !== 'descanso') {
    momentos.push({ titulo: '⏰ Antes de entrenar (1–2 h)', texto: 'Carbohidratos fáciles de digerir y algo de proteína.', alimentos: idsDe('pre') });
    if (minEjer >= 75) momentos.push({ titulo: '💧 Durante (si pasa de 75 min)', texto: 'Agua cada 15–20 min y algo de azúcar rápida.', alimentos: idsDe('durante', 3) });
    if (doble) momentos.push({ titulo: '🔄 Entre las dos sesiones', texto: 'Recarga con carbohidratos + algo de proteína.', alimentos: [...idsDe('pre', 3), ...idsDe('post', 3)] });
    momentos.push({ titulo: '🍽 Después (en las 2 h siguientes)', texto: '20–40 g de proteína + carbohidratos para recuperar.', alimentos: idsDe('post') });
  }
  if (fase === 'menstrual') momentos.push({ titulo: '🩸 Para tu fase menstrual', texto: 'Hierro + vitamina C en la misma comida.', alimentos: [...idsDe('hierro', 4), ...idsDe('vitc', 3)] });
  if (fase === 'lutea') momentos.push({ titulo: '🌙 Para tu fase lútea', texto: 'Magnesio y omega-3 para antojos e inflamación.', alimentos: [...idsDe('magnesio', 4), ...idsDe('omega3', 2)] });
  if (perfil.sexo === 'mujer' && perfil.situacion === 'menopausia') momentos.push({ titulo: '🦴 Calcio', texto: 'Para proteger tus huesos.', alimentos: idsDe('calcio') });

  // ---- Lo que falta hoy ----
  const comido = comidasHoy.reduce((t, x) => ({ kcal: t.kcal + Number(x.kcal || 0), p: t.p + Number(x.proteina || 0) }), { kcal: 0, p: 0 });
  const faltaP = Math.max(0, p - comido.p);
  const faltante = faltaP > 15
    ? { texto: `Ideas para sumar proteína hoy (unos ${Math.round(faltaP)} g más te ayudan a recuperarte):`, alimentos: idsDe('proteina', 5) }
    : comidasHoy.length ? { texto: '¡Ya casi completas tu proteína de hoy! 💪', alimentos: [] } : null;

  return { kcal, desglose, p, c, g, agua, enfoque, momentos, faltante, comido, completo, tipoDia };
}
