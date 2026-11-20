// Lógica de ciclos hormonales.
// Mujeres: ciclo menstrual (~28 días). Hombres: ritmo diario (circadiano) de testosterona y temperatura.
// La evidencia científica sobre entrenar según el ciclo es mixta: las recomendaciones
// son orientativas y siempre se combinan con cómo se siente la persona hoy.

export const FASES = {
  menstrual: {
    nombre: 'Menstrual', color: '#c23a5e',
    hormonas: 'Estrógeno y progesterona en su punto más bajo.',
    entrenamiento: 'Escucha a tu cuerpo: si tienes cólicos o cansancio, baja la intensidad (movilidad, caminata, fuerza ligera). Si te sientes bien, puedes entrenar normal.',
    intensidad: 'Baja a moderada',
    nutricion: 'Prioriza hierro (frijoles, lentejas, espinaca, carne roja) con vitamina C para absorberlo.',
  },
  folicular: {
    nombre: 'Folicular', color: '#e0457b',
    hormonas: 'El estrógeno sube: más energía y mejor recuperación para muchas personas.',
    entrenamiento: 'Buen momento para entrenamientos intensos, subir cargas e intentar récords personales.',
    intensidad: 'Alta',
    nutricion: 'Carbohidratos alrededor del entrenamiento para rendir al máximo.',
  },
  ovulatoria: {
    nombre: 'Ovulatoria', color: '#f08a5d',
    hormonas: 'Pico de estrógeno y LH. Fuerza a menudo alta.',
    entrenamiento: 'Puedes ir pesado, pero calienta bien: algunas investigaciones asocian esta fase con más laxitud de ligamentos (cuida rodillas en saltos y cambios de dirección).',
    intensidad: 'Alta (con buen calentamiento)',
    nutricion: 'Hidratación y fibra; mantén la proteína alta.',
  },
  lutea: {
    nombre: 'Lútea', color: '#8a6fd1',
    hormonas: 'Sube la progesterona: aumenta la temperatura corporal y puede bajar la energía.',
    entrenamiento: 'Mantén la fuerza con intensidad moderada, más descansos entre series y buena hidratación. Al final de la fase puede haber síntomas premenstruales: ajusta según cómo te sientas.',
    intensidad: 'Moderada',
    nutricion: 'Tu gasto calórico sube un poco; es normal tener más hambre. Magnesio (cacao, nueces) puede ayudar.',
  },
};

const DIA_MS = 86400000;

export function diaDelCiclo(ultimaRegla, duracion = 28, hoy = new Date()) {
  if (!ultimaRegla) return null;
  const inicio = new Date(ultimaRegla + 'T00:00:00');
  const h = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  const dias = Math.floor((h - inicio) / DIA_MS);
  if (dias < 0) return null;
  return (dias % duracion) + 1;
}

export function rangosFases(duracion = 28, duracionRegla = 5) {
  const ov = duracion - 14; // la ovulación suele ocurrir ~14 días antes de la siguiente regla
  return [
    { fase: 'menstrual', desde: 1, hasta: duracionRegla },
    { fase: 'folicular', desde: duracionRegla + 1, hasta: ov - 2 },
    { fase: 'ovulatoria', desde: ov - 1, hasta: ov + 1 },
    { fase: 'lutea', desde: ov + 2, hasta: duracion },
  ];
}

export function faseDelDia(dia, duracion = 28, duracionRegla = 5) {
  if (!dia) return null;
  const r = rangosFases(duracion, duracionRegla).find((f) => dia >= f.desde && dia <= f.hasta);
  return r ? r.fase : 'lutea';
}

export function diasParaRegla(dia, duracion = 28) {
  return dia ? duracion - dia + 1 : null;
}

// Ritmo diario (útil para hombres y para cualquier persona).
export function ritmoDiario(hora = new Date().getHours()) {
  if (hora >= 5 && hora < 11) {
    return {
      bloque: 'Mañana',
      texto: 'La testosterona suele estar en su punto más alto del día, pero la temperatura corporal aún es baja: calienta más tiempo antes de levantar pesado.',
    };
  }
  if (hora >= 11 && hora < 15) {
    return { bloque: 'Mediodía', texto: 'Buen momento para técnica y trabajo moderado; la energía va subiendo.' };
  }
  if (hora >= 15 && hora < 20) {
    return {
      bloque: 'Tarde',
      texto: 'Para muchas personas aquí está el pico de fuerza y potencia (temperatura corporal más alta). Ideal para tu entrenamiento más exigente.',
    };
  }
  return {
    bloque: 'Noche',
    texto: 'Evita entrenamientos muy intensos cerca de dormir. El sueño es cuando se produce la mayor parte de la testosterona y la recuperación muscular.',
  };
}
