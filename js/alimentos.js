// Base local de alimentos comunes (México y básicos). Valores APROXIMADOS por porción.
// [nombre, porción, kcal, proteína g, carbohidratos g, grasa g]
// Fuentes de referencia: tablas de composición (USDA FoodData Central / SMAE); varían según receta y marca.

const DATOS = [
  // Tortillas, panes y cereales
  ['Tortilla de maíz', '1 pieza (30 g)', 64, 1.7, 13, 0.8],
  ['Tortilla de harina', '1 pieza (45 g)', 140, 3.7, 23, 3.5],
  ['Bolillo', '1 pieza (70 g)', 200, 6.5, 40, 1.5],
  ['Pan integral', '1 rebanada', 80, 4, 14, 1],
  ['Pan blanco de caja', '1 rebanada', 75, 2.5, 14, 1],
  ['Concha (pan dulce)', '1 pieza', 300, 6, 45, 11],
  ['Avena cruda', '½ taza (40 g)', 150, 5, 27, 2.5],
  ['Arroz blanco cocido', '1 taza', 205, 4.3, 45, 0.4],
  ['Arroz rojo (a la mexicana)', '1 taza', 240, 4.5, 45, 5],
  ['Pasta cocida', '1 taza', 220, 8, 43, 1.3],
  ['Sopa de fideo', '1 taza', 150, 4, 25, 4],
  ['Cereal de caja', '1 taza (30 g)', 115, 2, 25, 1],
  ['Granola', '¼ taza (30 g)', 140, 3, 20, 5],
  ['Totopos', '1 puño (28 g)', 140, 2, 18, 7],
  ['Tostada horneada', '1 pieza', 50, 1, 10, 0.7],
  // Leguminosas
  ['Frijoles de olla', '½ taza', 110, 7, 20, 0.5],
  ['Frijoles refritos', '½ taza', 170, 8, 20, 6],
  ['Lentejas cocidas', '½ taza', 115, 9, 20, 0.4],
  ['Garbanzos cocidos', '½ taza', 135, 7, 22, 2],
  // Proteínas
  ['Huevo', '1 pieza', 72, 6.3, 0.4, 4.8],
  ['Huevo revuelto (con aceite)', '2 huevos', 200, 12.5, 1.5, 15],
  ['Huevos a la mexicana', '2 huevos', 230, 13, 5, 17],
  ['Claras de huevo', '3 claras', 51, 11, 0.7, 0.2],
  ['Pechuga de pollo a la plancha', '100 g', 165, 31, 0, 3.6],
  ['Pollo deshebrado', '½ taza (70 g)', 120, 21, 0, 3.5],
  ['Muslo de pollo con piel', '1 pieza (100 g)', 230, 24, 0, 15],
  ['Bistec de res', '100 g', 220, 26, 0, 12],
  ['Carne molida de res', '100 g', 250, 26, 0, 17],
  ['Cerdo (lomo)', '100 g', 200, 27, 0, 10],
  ['Jamón de pavo', '2 rebanadas', 60, 8, 1, 2.5],
  ['Atún en agua', '1 lata escurrida (100 g)', 116, 26, 0, 1],
  ['Salmón', '100 g', 208, 20, 0, 13],
  ['Tilapia / pescado blanco', '100 g', 128, 26, 0, 2.7],
  ['Camarones', '100 g', 100, 24, 0.2, 0.3],
  ['Tofu', '100 g', 145, 15, 3, 9],
  ['Proteína en polvo (whey)', '1 scoop (30 g)', 120, 24, 3, 1.5],
  // Lácteos
  ['Leche entera', '1 taza (240 ml)', 150, 8, 12, 8],
  ['Leche descremada', '1 taza (240 ml)', 85, 8.3, 12, 0.2],
  ['Bebida de almendra sin azúcar', '1 taza', 35, 1, 1.5, 2.5],
  ['Yogur griego natural sin grasa', '1 envase (170 g)', 100, 17, 6, 0.7],
  ['Yogur natural', '1 taza', 150, 8.5, 11.4, 8],
  ['Queso panela', '30 g', 75, 5.5, 1, 5.5],
  ['Queso Oaxaca', '30 g', 100, 7, 1, 7.5],
  ['Queso fresco', '30 g', 80, 5, 1, 6],
  ['Queso cottage', '½ taza', 90, 12, 4, 2.5],
  ['Crema', '1 cucharada', 30, 0.3, 0.6, 3],
  // Frutas
  ['Plátano', '1 mediano', 105, 1.3, 27, 0.4],
  ['Manzana', '1 mediana', 95, 0.5, 25, 0.3],
  ['Naranja', '1 pieza', 62, 1.2, 15, 0.2],
  ['Papaya', '1 taza', 62, 0.7, 16, 0.4],
  ['Mango', '1 taza', 99, 1.4, 25, 0.6],
  ['Fresas', '1 taza', 49, 1, 12, 0.5],
  ['Sandía', '1 taza', 46, 0.9, 11.5, 0.2],
  ['Uvas', '1 taza', 104, 1.1, 27, 0.2],
  ['Piña', '1 taza', 82, 0.9, 22, 0.2],
  ['Aguacate', '½ pieza', 160, 2, 8.5, 14.7],
  ['Guacamole', '¼ taza', 90, 1, 5, 8],
  // Verduras
  ['Nopales cocidos', '1 taza', 22, 2, 5, 0.1],
  ['Ensalada verde (sin aderezo)', '2 tazas', 20, 1.5, 4, 0.2],
  ['Brócoli cocido', '1 taza', 55, 3.7, 11, 0.6],
  ['Calabacita', '1 taza', 27, 2, 5, 0.5],
  ['Jitomate', '1 pieza', 22, 1, 4.8, 0.2],
  ['Zanahoria', '1 pieza', 25, 0.6, 6, 0.1],
  ['Espinaca cocida', '1 taza', 41, 5.3, 6.8, 0.5],
  ['Papa cocida', '1 mediana', 160, 4.3, 37, 0.2],
  ['Camote', '1 mediano', 112, 2, 26, 0.1],
  ['Elote cocido', '1 pieza', 125, 4.5, 27, 1.7],
  ['Esquites con mayonesa y queso', '1 vaso', 280, 7, 32, 14],
  // Grasas y semillas
  ['Almendras', '1 puño (28 g)', 164, 6, 6, 14],
  ['Cacahuates', '1 puño (28 g)', 166, 7, 6, 14],
  ['Crema de cacahuate', '1 cucharada', 95, 3.5, 3.5, 8],
  ['Aceite de oliva', '1 cucharada', 119, 0, 0, 13.5],
  ['Mayonesa', '1 cucharada', 94, 0, 0, 10],
  ['Chía', '1 cucharada', 58, 2, 5, 3.7],
  // Platillos mexicanos
  ['Taco al pastor', '1 taco', 150, 9, 14, 6],
  ['Taco de bistec', '1 taco', 150, 10, 13, 6],
  ['Taco de suadero', '1 taco', 180, 9, 13, 10],
  ['Taco de pollo', '1 taco', 130, 10, 13, 4],
  ['Taco de canasta', '1 taco', 140, 4, 16, 7],
  ['Quesadilla de queso (maíz)', '1 pieza', 200, 9, 15, 11],
  ['Quesadilla de harina', '1 pieza', 300, 13, 24, 16],
  ['Enchiladas verdes de pollo', '3 piezas', 450, 25, 40, 20],
  ['Chilaquiles verdes con pollo', '1 plato', 550, 25, 55, 25],
  ['Chilaquiles con huevo', '1 plato', 520, 18, 55, 26],
  ['Tamal verde de pollo', '1 pieza', 285, 9, 31, 14],
  ['Torta de jamón', '1 pieza', 450, 18, 55, 17],
  ['Molletes', '2 mitades', 400, 16, 50, 15],
  ['Pozole rojo', '1 plato', 380, 25, 40, 12],
  ['Caldo de pollo con verduras', '1 plato', 200, 20, 12, 7],
  ['Sope', '1 pieza', 250, 10, 25, 12],
  ['Gordita de chicharrón', '1 pieza', 350, 10, 30, 21],
  ['Tostada de tinga', '1 pieza', 180, 10, 15, 9],
  ['Ceviche de pescado', '1 taza', 160, 20, 10, 4],
  ['Burrito de frijol y queso', '1 pieza', 450, 17, 55, 18],
  // Comida rápida y snacks
  ['Hamburguesa', '1 pieza', 550, 28, 40, 30],
  ['Pizza', '1 rebanada', 285, 12, 36, 10],
  ['Papas fritas', 'Porción mediana', 365, 4, 48, 17],
  ['Barra de granola', '1 pieza', 120, 2, 20, 4],
  ['Galletas María', '6 piezas', 130, 2, 22, 4],
  ['Chocolate', '30 g', 160, 2, 17, 9],
  ['Papas de bolsa', '1 bolsa chica (45 g)', 240, 3, 24, 15],
  // Bebidas
  ['Agua natural', '1 vaso', 0, 0, 0, 0],
  ['Refresco', '1 lata (355 ml)', 140, 0, 39, 0],
  ['Agua de horchata', '1 vaso (250 ml)', 150, 1, 30, 3],
  ['Agua de jamaica con azúcar', '1 vaso (250 ml)', 90, 0, 23, 0],
  ['Jugo de naranja', '1 vaso (250 ml)', 112, 1.7, 26, 0.5],
  ['Café americano', '1 taza', 5, 0.3, 0, 0],
  ['Café con leche', '1 taza', 75, 4, 6, 4],
  ['Licuado de plátano con leche', '1 vaso', 250, 9, 40, 6],
  ['Cerveza', '1 lata (355 ml)', 150, 1.6, 13, 0],
  ['Vino', '1 copa (150 ml)', 125, 0.1, 4, 0],
  ['Bebida isotónica', '1 botella (600 ml)', 140, 0, 36, 0],
];

export const ALIMENTOS = DATOS.map(([nombre, porcion, kcal, p, c, g], i) => ({ id: i, nombre, porcion, kcal, p, c, g }));

const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

export function buscarAlimentos(q, max = 8) {
  const t = norm(q.trim());
  if (!t) return [];
  const palabras = t.split(/\s+/);
  return ALIMENTOS
    .map((a) => {
      const n = norm(a.nombre);
      if (!palabras.every((w) => n.includes(w))) return null;
      return { a, score: n.startsWith(t) ? 0 : n.includes(' ' + palabras[0]) ? 1 : 2 };
    })
    .filter(Boolean)
    .sort((x, y) => x.score - y.score || x.a.nombre.length - y.a.nombre.length)
    .slice(0, max)
    .map((x) => x.a);
}

// Gasto calórico diario estimado (Mifflin-St Jeor × actividad) ajustado al objetivo.
export function metaCalorias(perfil) {
  const peso = Number(perfil?.peso), alt = Number(perfil?.altura), edad = Number(perfil?.edad);
  if (!peso || !alt || !edad) return null;
  const sexoAj = perfil.sexo === 'hombre' ? 5 : perfil.sexo === 'mujer' ? -161 : -78;
  const tmb = 10 * peso + 6.25 * alt - 5 * edad + sexoAj;
  const act = { 2: 1.375, 3: 1.45, 4: 1.55, 5: 1.65, 6: 1.725 }[Number(perfil.diasSemana) || 3] || 1.45;
  const obj = { grasa: 0.85, musculo: 1.08, fuerza: 1.05, salud: 1 }[perfil.objetivo] || 1;
  const kcal = Math.round((tmb * act * obj) / 10) * 10;
  const p = Math.round(peso * (perfil.objetivo === 'salud' ? 1.2 : 1.6));
  const g = Math.round((kcal * 0.27) / 9);
  const c = Math.max(0, Math.round((kcal - p * 4 - g * 9) / 4));
  return { kcal, p, c, g, tmb: Math.round(tmb) };
}
