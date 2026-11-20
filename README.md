# 🌊 Marea — demo

> Tu cuerpo tiene ciclos, tu entrenamiento también.

App para medir el ejercicio que haces, ver qué músculos trabajas y recibir retroalimentación personalizada según tu cuerpo: sexo, objetivo, nivel y **ciclo hormonal** (ciclo menstrual en mujeres, ritmo diario de testosterona en hombres). También permite **tomar fotos de tus comidas**.

> Demo web (HTML + CSS + JavaScript, sin dependencias). Funciona en el celular y se puede instalar como app (PWA).

## Funciones del demo

| Sección | Qué hace |
|---|---|
| **Hoy** | Día y fase del ciclo (menstrual, folicular, ovulatoria, lútea) con intensidad sugerida; ritmo diario para hombres; check-in de energía y sueño → recomendación del día; mapa de calor de músculos trabajados en la semana. |
| **Músculos** | Biblioteca de ejercicios con mapa muscular (frente/espalda), músculos principales y de apoyo, técnica, errores comunes y consejos según tu perfil. |
| **Entrenar** | Registro de series (reps × kg) y esfuerzo (RPE). Retroalimentación: progreso vs. sesión anterior, rango de repeticiones para tu objetivo, ajuste por fase del ciclo, volumen semanal por músculo. |
| **Comidas** | Foto con la cámara del celular, tipo de comida, calorías y proteína; meta de proteína según tu peso y consejos de nutrición por fase. |
| **Perfil** | Sexo, situación hormonal (ciclo natural, anticonceptivo, menopausia, embarazo), edad, peso, objetivo y nivel. |

Los datos se guardan solo en el navegador (`localStorage`). En **Perfil → Cargar datos de ejemplo** puedes ver el demo lleno.

## Correr localmente

```bash
git clone https://github.com/paooCaar/marea.git
cd marea
python3 -m http.server 8000
# abre http://localhost:8000
```

(Se necesita un servidor porque usa módulos de JavaScript; abrir el `index.html` con doble clic no funciona.)

## Publicarlo gratis con GitHub Pages

1. En GitHub: **Settings → Pages**.
2. *Source*: `Deploy from a branch`, rama `main`, carpeta `/ (root)`.
3. En 1–2 minutos queda en `https://paooCaar.github.io/marea/`.

## Estructura

```
index.html        # contenedor y navegación
css/styles.css    # estilos (mobile-first)
js/app.js         # vistas, estado y retroalimentación
js/data.js        # músculos, ejercicios y objetivos
js/body.js        # mapa muscular en SVG
js/ciclo.js       # lógica del ciclo menstrual y ritmo diario
manifest.json     # para instalar como app
```

## Siguientes pasos (roadmap)

- [ ] Reconocimiento de comida por foto con IA (calorías y macros automáticos).
- [ ] Cuentas de usuario y base de datos (p. ej. Supabase o Firebase) para sincronizar entre dispositivos.
- [ ] Más ejercicios y videos/animaciones de técnica.
- [ ] Rutinas generadas automáticamente según fase del ciclo y objetivo.
- [ ] Registro de síntomas del ciclo (cólicos, ánimo, sueño) para personalizar más.
- [ ] Versión nativa (React Native / Expo) para iOS y Android.

## Aviso

Marea ofrece orientación general y no sustituye la consulta con profesionales de la salud. La evidencia sobre entrenar según la fase del ciclo menstrual todavía es limitada, por eso la app combina la fase con cómo te sientes cada día.
