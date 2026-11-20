// Catálogo de músculos y ejercicios del demo.
// Cada ejercicio indica músculos primarios (trabajo principal) y secundarios (apoyo).

export const MUSCULOS = {
  pecho: 'Pecho',
  hombros: 'Hombros',
  biceps: 'Bíceps',
  triceps: 'Tríceps',
  antebrazos: 'Antebrazos',
  abdomen: 'Abdomen',
  oblicuos: 'Oblicuos',
  trapecio: 'Trapecio',
  dorsales: 'Dorsales',
  espalda_baja: 'Espalda baja',
  gluteos: 'Glúteos',
  cuadriceps: 'Cuádriceps',
  aductores: 'Aductores',
  isquios: 'Isquiotibiales',
  pantorrillas: 'Pantorrillas',
};

export const GRUPOS = {
  piernas: 'Piernas y glúteo',
  empuje: 'Empuje (pecho/hombro)',
  jalon: 'Jalón (espalda)',
  brazos: 'Brazos',
  core: 'Core',
};

export const EJERCICIOS = [
  {
    id: 'sentadilla', nombre: 'Sentadilla con mancuerna (goblet)', grupo: 'piernas', equipo: 'Mancuerna',
    primarios: ['cuadriceps', 'gluteos'], secundarios: ['aductores', 'abdomen', 'espalda_baja'],
    tecnica: ['Pies al ancho de hombros, puntas ligeramente afuera.', 'Baja como si te sentaras entre tus talones, pecho arriba.', 'Rodillas siguen la línea de los pies (no hacia adentro).', 'Sube empujando el piso con todo el pie.'],
    errores: ['Rodillas que colapsan hacia adentro (valgo).', 'Talones que se despegan del piso.', 'Redondear la espalda baja al fondo.'],
    perfil: {
      mujer: 'Cuida que las rodillas no se vayan hacia adentro: la pelvis más ancha hace este patrón más común. Empuja suave las rodillas hacia afuera.',
      hombre: 'Si te cuesta llegar profundo, suele ser movilidad de tobillo/cadera: eleva un poco los talones con un disco.',
    },
  },
  {
    id: 'hip_thrust', nombre: 'Hip thrust', grupo: 'piernas', equipo: 'Banca + barra o mancuerna',
    primarios: ['gluteos'], secundarios: ['isquios', 'cuadriceps', 'abdomen'],
    tecnica: ['Espalda alta apoyada en la banca, pies firmes.', 'Barbilla hacia el pecho, costillas abajo.', 'Sube hasta que cadera y rodillas formen línea recta.', 'Aprieta glúteo 1 segundo arriba.'],
    errores: ['Arquear la espalda baja en lugar de extender la cadera.', 'Pies muy lejos (se activa más isquio).'],
    perfil: {
      mujer: 'Excelente para glúteo y estabilidad de cadera. Usa un cojín en la barra para mayor comodidad.',
      hombre: 'Gran complemento a sentadilla y peso muerto para fortalecer la extensión de cadera.',
    },
  },
  {
    id: 'peso_muerto_rumano', nombre: 'Peso muerto rumano', grupo: 'piernas', equipo: 'Barra o mancuernas',
    primarios: ['isquios', 'gluteos'], secundarios: ['espalda_baja', 'antebrazos', 'trapecio'],
    tecnica: ['Rodillas ligeramente flexionadas y fijas.', 'Lleva la cadera hacia atrás, el peso pegado a las piernas.', 'Baja hasta sentir estiramiento en isquios (sin redondear).', 'Sube empujando la cadera al frente.'],
    errores: ['Redondear la espalda.', 'Convertirlo en sentadilla doblando mucho las rodillas.'],
    perfil: {
      mujer: 'Si tienes mucha flexibilidad, no bajes más allá de donde mantienes la espalda neutra.',
      hombre: 'Si los isquios están rígidos, el rango será corto al inicio; prioriza la espalda neutra sobre la profundidad.',
    },
  },
  {
    id: 'zancada', nombre: 'Zancada hacia atrás', grupo: 'piernas', equipo: 'Peso corporal o mancuernas',
    primarios: ['cuadriceps', 'gluteos'], secundarios: ['aductores', 'isquios', 'pantorrillas'],
    tecnica: ['Da un paso largo hacia atrás.', 'Baja hasta que la rodilla trasera casi toque el piso.', 'Torso ligeramente inclinado al frente = más glúteo.', 'Regresa empujando con la pierna de enfrente.'],
    errores: ['Rodilla delantera que se va hacia adentro.', 'Paso demasiado corto.'],
    perfil: {
      mujer: 'Ideal para trabajar cada pierna por separado y corregir diferencias de fuerza entre lados.',
      hombre: 'Buena alternativa si la sentadilla con barra molesta la espalda baja.',
    },
  },
  {
    id: 'pantorrilla', nombre: 'Elevación de talones', grupo: 'piernas', equipo: 'Escalón',
    primarios: ['pantorrillas'], secundarios: [],
    tecnica: ['Puntas en el borde del escalón.', 'Baja el talón lento para estirar.', 'Sube lo más alto posible y pausa 1 s.'],
    errores: ['Rebotar abajo.', 'Rango de movimiento corto.'],
    perfil: { mujer: 'Fortalece tobillo, útil si usas tacones con frecuencia.', hombre: 'Hazlas lentas: responden mejor a series largas (12-20 reps).' },
  },
  {
    id: 'press_banca', nombre: 'Press de banca con mancuernas', grupo: 'empuje', equipo: 'Banca + mancuernas',
    primarios: ['pecho'], secundarios: ['triceps', 'hombros'],
    tecnica: ['Omóplatos juntos y hacia abajo.', 'Codos a ~45° del torso, no abiertos a 90°.', 'Baja controlado hasta la altura del pecho.', 'Empuja hacia arriba y ligeramente adentro.'],
    errores: ['Codos muy abiertos (estresa el hombro).', 'Despegar la cadera de la banca.'],
    perfil: {
      mujer: 'Fortalecer pecho y tríceps mejora la postura y la fuerza funcional (cargar, empujar).',
      hombre: 'Cuida la proporción empuje/jalón: por cada serie de pecho, haz al menos una de espalda.',
    },
  },
  {
    id: 'lagartijas', nombre: 'Lagartijas', grupo: 'empuje', equipo: 'Peso corporal',
    primarios: ['pecho', 'triceps'], secundarios: ['hombros', 'abdomen'],
    tecnica: ['Manos un poco más abiertas que los hombros.', 'Cuerpo en línea recta de cabeza a talones.', 'Baja hasta que el pecho casi toque el piso.'],
    errores: ['Cadera caída.', 'Medio rango de movimiento.'],
    perfil: {
      mujer: 'Si aún no salen completas, empieza con manos elevadas en una banca (no de rodillas): transfiere mejor.',
      hombre: 'Si haces más de 20 fácilmente, agrega peso o pausa abajo.',
    },
  },
  {
    id: 'press_militar', nombre: 'Press de hombro sentado', grupo: 'empuje', equipo: 'Mancuernas',
    primarios: ['hombros'], secundarios: ['triceps', 'trapecio'],
    tecnica: ['Espalda apoyada, abdomen firme.', 'Empuja hacia arriba sin chocar las mancuernas.', 'Baja hasta la altura de las orejas.'],
    errores: ['Arquear la espalda baja.', 'Bajar demasiado rápido.'],
    perfil: { mujer: 'Fortalece hombros para cargar y levantar en el día a día.', hombre: 'Si sientes pinchazo en el hombro, gira las palmas hacia adentro (agarre neutro).' },
  },
  {
    id: 'remo', nombre: 'Remo con mancuerna a una mano', grupo: 'jalon', equipo: 'Banca + mancuerna',
    primarios: ['dorsales'], secundarios: ['biceps', 'trapecio', 'antebrazos'],
    tecnica: ['Mano y rodilla apoyadas en la banca, espalda plana.', 'Jala el codo hacia la cadera, no hacia arriba.', 'Baja hasta estirar completamente.'],
    errores: ['Girar el torso para subir el peso.', 'Jalar con el bíceps en lugar de la espalda.'],
    perfil: { mujer: 'Clave para una buena postura y espalda fuerte.', hombre: 'Equilibra el trabajo de pecho y protege los hombros.' },
  },
  {
    id: 'jalon', nombre: 'Jalón al pecho', grupo: 'jalon', equipo: 'Polea',
    primarios: ['dorsales'], secundarios: ['biceps', 'trapecio'],
    tecnica: ['Pecho arriba, ligera inclinación hacia atrás.', 'Baja la barra a la parte alta del pecho.', 'Piensa en llevar los codos a tus bolsillos.'],
    errores: ['Jalar por detrás de la nuca.', 'Balancear el cuerpo.'],
    perfil: { mujer: 'Es la mejor progresión para lograr tu primera dominada.', hombre: 'Controla la subida (2-3 s) para más estímulo.' },
  },
  {
    id: 'curl', nombre: 'Curl de bíceps', grupo: 'brazos', equipo: 'Mancuernas',
    primarios: ['biceps'], secundarios: ['antebrazos'],
    tecnica: ['Codos pegados al cuerpo.', 'Sube sin balancear el torso.', 'Baja lento (2-3 s).'],
    errores: ['Usar impulso.', 'Mover los codos hacia adelante.'],
    perfil: { mujer: 'Útil para la fuerza de cargar bolsas, niños, etc.', hombre: 'Más peso no siempre es mejor: rango completo y control.' },
  },
  {
    id: 'extension_triceps', nombre: 'Extensión de tríceps sobre la cabeza', grupo: 'brazos', equipo: 'Mancuerna',
    primarios: ['triceps'], secundarios: [],
    tecnica: ['Sostén la mancuerna con ambas manos arriba.', 'Baja detrás de la cabeza doblando solo codos.', 'Extiende sin abrir los codos.'],
    errores: ['Abrir los codos.', 'Arquear la espalda.'],
    perfil: { mujer: 'Trabaja la parte trasera del brazo con buen estiramiento.', hombre: 'El tríceps es 2/3 del brazo: no lo descuides.' },
  },
  {
    id: 'plancha', nombre: 'Plancha', grupo: 'core', equipo: 'Peso corporal',
    primarios: ['abdomen'], secundarios: ['oblicuos', 'hombros', 'gluteos'],
    tecnica: ['Antebrazos bajo los hombros.', 'Aprieta glúteo y lleva costillas hacia abajo.', 'Respira normal, no aguantes el aire.'],
    errores: ['Cadera muy arriba o caída.', 'Contener la respiración.'],
    perfil: {
      mujer: 'Si estás en posparto o sientes presión en el piso pélvico, consulta a una fisioterapeuta antes de planchas largas.',
      hombre: 'Mejor 3×30 s perfectos que 1 min con la cadera caída.',
    },
  },
  {
    id: 'pallof', nombre: 'Press Pallof (antirotación)', grupo: 'core', equipo: 'Liga o polea',
    primarios: ['oblicuos'], secundarios: ['abdomen', 'gluteos'],
    tecnica: ['De lado a la polea, liga a la altura del pecho.', 'Empuja los brazos al frente sin dejar que el torso gire.', 'Sostén 2 s y regresa.'],
    errores: ['Girar el torso.', 'Estar demasiado cerca del anclaje.'],
    perfil: { mujer: 'Fortalece el core sin presión excesiva sobre el piso pélvico.', hombre: 'Protege la espalda baja en levantamientos pesados.' },
  },
];

export const OBJETIVOS = {
  fuerza: { nombre: 'Ganar fuerza', reps: '4–6', series: '3–5', descanso: '2–3 min' },
  musculo: { nombre: 'Ganar músculo', reps: '8–12', series: '3–4', descanso: '60–90 s' },
  grasa: { nombre: 'Perder grasa', reps: '10–15', series: '3', descanso: '45–60 s' },
  salud: { nombre: 'Salud general', reps: '8–15', series: '2–3', descanso: '60 s' },
};
