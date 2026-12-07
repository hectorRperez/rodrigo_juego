# Evolution of a Warrior

Juego web de supervivencia y evolución hecho con **HTML, CSS y JavaScript vanilla** para el proyecto de desarrollo web / WebJam. La dirección de arte y los recursos provienen del kit entregado en `RECURSOS JUEGO/` y de las pantallas de referencia de `webjam arte final.pdf`.

> Sobrevive, caza, come, duerme y evoluciona. Empiezas como un tilacino en tierra firme y terminas como un mosasaurio en el fondo del océano.

![Pantalla de inicio](docs/screenshots/titulo.png)

## Demo rápida

No hay build ni dependencias. Se puede abrir `index.html` directamente o servirlo con cualquier servidor estático:

```bash
# Desde la carpeta del proyecto
python3 -m http.server 8000
# Abre http://localhost:8000
```

También funciona en GitHub Pages, Netlify, Vercel o cualquier hosting estático. El proyecto incluye un `manifest.webmanifest` para instalarlo como PWA en móvil (añadir a pantalla de inicio).

**Recomendado:** Chrome, Safari o Firefox actuales. La experiencia está diseñada primero para móvil vertical (390 × 844 de referencia) y en escritorio se muestra dentro de un marco tipo teléfono.

## Deploy en Vercel

El proyecto ya incluye `vercel.json` y `.vercelignore` para desplegarse como sitio estático, sin build.

### Opción A: CLI (rápido)

```bash
cd /Users/hectorperez/Desktop/juegos/rodrigo_juego
npx vercel
# Para producción:
npx vercel --prod
```

Es importante ejecutar el comando **desde esta carpeta**, la que contiene `index.html`.

### Opción B: GitHub + Vercel

1. Sube esta carpeta a un repositorio (GitHub/GitLab/Bitbucket).
2. En Vercel, importa el repositorio.
3. En **Root Directory**, selecciona la carpeta que contiene `index.html` (si el repositorio ya es esta carpeta, déjalo en `./`).
4. En **Framework Preset**, elige **Other**.
5. Deja **Build Command**, **Install Command** y **Output Directory** vacíos (Vercel servirá los archivos estáticos del root).
6. Haz deploy.

`vercel.json` fuerza la ausencia de framework/build y activa `cleanUrls`, por lo que `/` sirve `index.html` y `/index.html` redirige a `/`.

### Si aparece “This page doesn’t exist”

Ese es el 404 de Vercel. Casi siempre significa que Vercel está mirando una carpeta distinta a la del juego, o que un preset de framework espera una carpeta `dist/` que aquí no existe.

Revisa en **Project → Settings → General**:

- **Root Directory:** debe ser la carpeta que contiene `index.html`; en este proyecto, `rodrigo_juego` si el repo incluye la carpeta padre, o `./` si el repo es esta carpeta.
- **Framework Preset:** `Other`.
- **Build Command:** vacío.
- **Output Directory:** vacío.
- **Install Command:** vacío.

Después pulsa **Redeploy** (idealmente con “Clear build cache”). Abre la URL de producción en `/`, no una subruta inventada. El proyecto también incluye un `404.html` personalizado con un enlace de vuelta al juego.

## Cómo jugar

| Acción | Qué hace |
| --- | --- |
| **INICIAR** | Empieza una partida nueva o continúa la guardada. |
| **Sol / Luna** | Duerme para recuperar vida y saciedad, o despierta para empezar un nuevo día. |
| **Curarse** | Consume un pez y recupera 1 corazón. |
| **Pelear** | Abre la cacería: toca los peces para atraparlos y toca al depredador antes de que te alcance. |
| **Mochila** | Abre el inventario de 10 peces. Toca un pez para comértelo. |
| **Peces de la barra** | Tócalos para comerlos y recuperar saciedad + experiencia. |
| **?** | Reabre el tutorial en cualquier momento. |
| **SFX** | Activa o silencia los efectos de sonido. |

### Bucle de juego

1. **Saciedad:** baja poco a poco con el tiempo. Si llega a 0, empiezas a perder vida. Cada pez restaura saciedad y da experiencia.
2. **Cacería:** cada pelea dura 20–30 s según la etapa. Los peces dan XP y van al inventario; el depredador quita un corazón si no lo tocas a tiempo.
3. **Descanso:** al dormir se recuperan corazones y saciedad, se gana XP y avanza el día. La luna permite despertar antes.
4. **Evolución:** al llenar la barra **EVO** se reproduce una cinemática y cambia la criatura, el entorno y la dificultad. Hay tres etapas.
5. **Guardado:** la partida se guarda automáticamente en `localStorage`. Al morir se borra la partida, pero se conserva el récord personal.

### Etapas

| Etapa | Criatura | Entorno | XP para evolucionar |
| --- | --- | --- | --- |
| 1 | Tilacino (Evolución 1) | Tierra / volcán | 5 |
| 2 | Espinosaurio (Evolución 2) | Tierra / volcán | 8 |
| 3 | Mosasaurio (Evolución 3) | Océano | Forma final |

El orden sigue la numeración de los assets originales (`Evolución 1 → 2 → 3`). Si se quiere invertir la narrativa, basta con reordenar el array `STAGES` en `js/data.js` y ajustar los fondos por etapa.

## Capturas

| Juego | Inventario |
| --- | --- |
| ![Juego](docs/screenshots/juego.png) | ![Inventario](docs/screenshots/inventario.png) |

| Pelea | Evolución |
| --- | --- |
| ![Pelea](docs/screenshots/pelea.png) | ![Evolución](docs/screenshots/evolucion.png) |

| Descanso | Escritorio |
| --- | --- |
| ![Dormir](docs/screenshots/dormir.png) | ![Escritorio](docs/screenshots/escritorio.png) |

## Estructura del proyecto

```
.
├── index.html                  # Estructura de pantallas y overlays
├── manifest.webmanifest        # Instalación como PWA
├── css/
│   └── styles.css              # Todo el diseño mobile-first y responsive
├── js/
│   ├── data.js                 # Balance, etapas, peces y configuración
│   ├── audio.js                # Efectos 8-bit sintetizados con Web Audio API
│   └── game.js                 # Estado, UI, guardado, pelea y evolución
├── assets/                     # Copias optimizadas y renombradas de los recursos
│   ├── bg/                     # Fondos de tierra, océano y pelea
│   ├── ui/                     # Título, botones, inventario e iconos
│   ├── player/                 # Base, dormido, herido y pelea de cada etapa
│   ├── fish/                   # Peces de inventario y enemigos de pelea
│   ├── enemies/                # Depredador
│   ├── hearts/                 # 9 estados de vida (medio corazón)
│   ├── xp/                     # 6 estados de la barra de evolución
│   └── font/Minecraft.ttf      # Fuente pixel original del kit
├── docs/screenshots/           # Capturas para documentación
└── RECURSOS JUEGO/             # Kit original recibido (PDF + PNG + fuente)
```

## Decisiones técnicas

- **Sin frameworks ni build:** scripts clásicos (`data.js`, `audio.js`, `game.js`) para que funcione incluso abriendo el archivo directamente, sin depender de un servidor para módulos ES.
- **Mobile-first real:** toda la interfaz se escala con la variable CSS `--u`, calculada a partir del ancho del contenedor (diseño base 390 px). Las posiciones usan porcentajes y los tamaños usan `--u`, así el juego se adapta de 320 px a tablets sin romper la composición. En escritorio se muestra un marco 9:16 centrado con fondo ambiente.
- **Arte original, UI interactiva:** las imágenes del pack se usan como arte (paneles, botones, corazones, barra de XP, sprites) y encima se construyen botones y estados reales con HTML/CSS. El inventario superpone una cuadrícula interactiva a la ilustración original.
- **Pelea con `requestAnimationFrame`:** los peces y el depredador se mueven con posiciones calculadas en píxeles dentro del campo; los toques son botones reales, accesibles por teclado, con feedback visual y sonoro.
- **Estado y persistencia:** un único estado serializable en `localStorage` (etapa, vida, saciedad, XP, día, inventario, récords). Guardado automático al comer, cazar, dormir, evolucionar, salir y cada 12 s.
- **Audio sin archivos:** efectos generados con osciladores y ruido en Web Audio API; se desbloquean con el primer gesto del usuario y respetan el ajuste de silencio.
- **Accesibilidad:** botones semánticos, etiquetas `aria`, foco visible, cierre con `Escape`, región `aria-live` para avisos, `prefers-reduced-motion`, áreas táctiles amplias y `touch-action: manipulation`.
- **Detalles de rendimiento:** sprites precargados, animaciones CSS, sin librerías externas y sin peticiones de red más allá de los assets.

### Nota sobre la fuente

`Minecraft.ttf` no incluye vocales acentuadas ni `ñ`, `¿`, `·` o `♪`. Para conservar el look pixel sin mezclar tipografías, todos los textos de interfaz usan mayúsculas sin acentos (por ejemplo `DIA`, `CORAZON`, `EVOLUCION`). Los assets con texto ya vienen rotulados en inglés/español desde el arte original.

## Ajustar el balance

Casi todo el balance está en `js/data.js`:

- `CONFIG.foodInterval`, `starveInterval`, daño, curación, cooldown de pelea, inventario máximo.
- `STAGES`: nombres, descripciones, tiempo de pelea, XP necesaria y fondo.
- `FISH`: rareza, saciedad, XP, velocidad y peso de aparición.

Los umbrales de evolución se leen de `STAGES[*].xpToNext`. La vida se mide en **medios corazones** (0–8) y se representa con los 9 estados de `assets/hearts/`.

## Próximos pasos

- Sustituir el marco responsive por la composición específica de escritorio cuando lleguen esos recursos.
- Añadir más biomas/enemigos y una pantalla de victoria o modo infinito.
- Música ambiental y más variedad de SFX.
- Service worker para modo offline completo y puntuaciones persistentes.
- Tests automatizados del flujo de estado y de la pelea.

## Créditos

- **Arte, título, corazones, inventario, personajes, peces, fondos y fuente:** kit original de `RECURSOS JUEGO/` (`webjam arte final.pdf`).
- **Código, diseño de interacción y efectos de sonido sintetizados:** proyecto de desarrollo web / WebJam.
