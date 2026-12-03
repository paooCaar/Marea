# 🌊 Marea — demo

> Tu cuerpo tiene ciclos, tu entrenamiento también.

App para medir el ejercicio que haces, ver qué músculos trabajas y recibir retroalimentación personalizada según tu cuerpo: sexo, objetivo, nivel y **ciclo hormonal** (ciclo menstrual en mujeres, ritmo diario de testosterona en hombres). También permite **tomar fotos de tus comidas**.

> Demo web (HTML + CSS + JavaScript, sin dependencias). Funciona en el celular y se puede instalar como app (PWA).

## Al abrir la app

1. **Aviso de privacidad**: explica que todo se guarda solo en el teléfono y pide aceptarlo.
2. **Una sola pregunta**: *¿Cuándo empezó tu última menstruación?* (o "no menstrúo": hombre, anticonceptivo, menopausia, embarazo o prefiero no decir). El resto del perfil es opcional y se completa después.

## Funciones del demo

| Sección | Qué hace |
|---|---|
| **Hoy** | Tarjeta **"Tu día"** que conecta todo: lo que toca entrenar (gym o deporte), tu fase del ciclo, tus calorías, proteína, carbohidratos y agua del día y tu progreso de proteína. Además check-in de energía y sueño, consejo de tu deporte y mapa de músculos trabajados en la semana. |
| **Músculos** | Mapa anatómico de mujer u hombre: **toca un músculo** para ver qué ejercicios lo trabajan. 31 ejercicios, cada uno con **animación de cómo se hace** (fases y tiempos), músculos iluminados y etiquetados, técnica paso a paso, errores comunes, consejo según tu perfil y enlace a videos. Filtros por grupo, "En casa" y "Para tu deporte". Botón para **proponer un ejercicio nuevo** a la desarrolladora (abre una propuesta en GitHub o por correo). |
| **Rutina** | Rutina semanal **detallada**: calentamiento, bloque principal (series, repeticiones, descanso, tempo, esfuerzo RPE y peso sugerido según tu historial) y enfriamiento con estiramientos, con duración estimada. Se adapta a tu objetivo, nivel, días, lugar (gimnasio/casa) y **deporte** (10 deportes: correr, fútbol, natación, ciclismo, básquetbol, voleibol, tenis/pádel, yoga/pilates, CrossFit y box), mezclando sesiones del deporte con fuerza y ejercicios de prevención de lesiones. Cada día se ajusta a la fase proyectada del ciclo. **Tú eliges qué día es gym, cuál es tu deporte, cuál **los dos** (deporte + gym con volumen reducido) y cuál descanso** (o usas la recomendación automática), y cada día trae su sección "Comida del día". |
| **Entrenar** | Registro de series (reps × kg) y esfuerzo (RPE) con retroalimentación: progreso, rango de repeticiones, ajuste por fase y volumen semanal por músculo. |
| **Comidas** | Buscador con **112 alimentos comunes** (muchos mexicanos) con porciones: arma tu plato y calcula calorías, proteína, carbohidratos y grasa. **Meta de cada día** según lo que entrenas ese día, tu deporte, tu fase del ciclo y tu objetivo (con el desglose). Sección **"Qué comer hoy"**: ideas antes y después de entrenar, alimentos para tu fase (hierro en la menstrual, magnesio en la lútea) y lo que te falta de proteína; toca un alimento y se agrega a tu plato. Foto opcional. |
| **Perfil** | Sexo, situación hormonal, edad, estatura, peso, deporte, objetivo, nivel, días, lugar y si quieres ver calorías. **Historial de tu ciclo**: cada regla que registras ("Me llegó la regla" en Hoy) se guarda y Marea calcula la duración promedio de tu ciclo. |

**Modo nocturno** con el botón ☾ de la barra superior. El color cambia según el perfil: rosa (mujer), azul (hombre) o violeta (prefiero no decir).

Los datos se guardan solo en el navegador (`localStorage`). En **Perfil → Cargar datos de ejemplo** puedes ver el demo lleno.

### Cuidado con las calorías

Las calorías se muestran como una **referencia aproximada**, nunca como una regla: no hay alertas por "pasarse", las barras no se ponen rojas y los mensajes hablan de ideas para sumar, no de lo que "falta". Con **"Prefiero no ver calorías"** (en Comidas o en Perfil) la app oculta calorías, carbohidratos y grasa, y solo muestra proteína, agua e ideas de comida.

### Sobre el contador de calorías

Las calorías salen de una base de datos local (`js/alimentos.js`) con valores aproximados. La foto **todavía no se analiza**: reconocer la comida automáticamente requiere un servidor que llame a un servicio de visión por IA (cada foto tiene un costo), y es uno de los siguientes pasos.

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
js/rutina.js      # generador de la rutina semanal detallada
js/deportes.js    # deportes: músculos clave, sesiones y prevención
js/animacion.js   # animaciones de cómo se hace cada ejercicio
js/alimentos.js   # base de alimentos y cálculo de meta calórica
js/nutricion.js   # plan de comida del día (entreno + ciclo + deporte)
js/config.js      # repositorio y correo para las propuestas de ejercicios
js/cuerpos.js     # trazos del cuerpo (ver THIRD_PARTY_LICENSES.md)
version.sh        # cambia el número de versión de los archivos (evita caché vieja)
manifest.json     # para instalar como app
```

## Siguientes pasos (roadmap)

- [ ] Reconocimiento de comida por foto con IA (requiere servidor y API de visión).
- [ ] Conectar a una base de alimentos en línea (p. ej. Open Food Facts) para escanear códigos de barras.
- [ ] Cuentas de usuario y base de datos (p. ej. Supabase o Firebase) para sincronizar entre dispositivos.
- [ ] Videos propios de técnica para cada ejercicio.
- [ ] Marcar la rutina como completada y llevar racha semanal.
- [ ] Registro de síntomas del ciclo (cólicos, ánimo, sueño) para personalizar más.
- [ ] Versión nativa (React Native / Expo) para iOS y Android.

## Privacidad

Hoy Marea no tiene servidor: los datos viven en el `localStorage` del navegador y el aviso de privacidad lo dice así. Si en el futuro se agregan cuentas o un servidor, los datos del ciclo son **datos de salud (sensibles)**: en México la Ley Federal de Protección de Datos Personales en Posesión de los Particulares pide un aviso de privacidad formal y consentimiento expreso. Conviene revisarlo con alguien especialista en ese momento.

## Recibir propuestas de ejercicios

El botón "Proponer un ejercicio" abre un *issue* en `github.com/paooCaar/Marea` con el mensaje ya escrito (la persona necesita cuenta de GitHub). Si quieres recibirlas también por correo, escribe tu correo en `js/config.js` (`correo: 'tu@correo.com'`). Las propuestas te llegan en la pestaña **Issues** del repositorio.

## Si la app sale en blanco

Casi siempre es porque algún archivo de `js/` no se subió o el navegador guardó una versión vieja. Revisa con `git status` que todo esté subido y recarga la página. Cada vez que cambies archivos puedes correr `./version.sh N` (con un número nuevo) para obligar al navegador a descargar la versión nueva.

## Créditos

Trazos del cuerpo humano: [react-native-body-highlighter](https://github.com/HichamELBSI/react-native-body-highlighter) (MIT). Ver `THIRD_PARTY_LICENSES.md`.

## Aviso

Marea ofrece orientación general y no sustituye la consulta con profesionales de la salud. La evidencia sobre entrenar según la fase del ciclo menstrual todavía es limitada, por eso la app combina la fase con cómo te sientes cada día.
