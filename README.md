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

**Recomendado:** Chrome, Safari o Firefox actuales. La experiencia tiene **dos composiciones**: móvil vertical (390 × 844 de referencia) y escritorio 16:9. Las etapas 1 y 2 usan el fondo del bosque (`Bg 1 phone/pc`) y la etapa 3 el océano azul (`Bg 2 phone/pc`). El título conserva su arte original.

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
| **Curarse** | Si está herida, abre el botiquín, toca la herida para suturarla y consume 1 pez para recuperar 1 corazón. |
| **Pelear** | Abre la cacería: atrapa al menos un pez y sobrevive para ganar. En las etapas 1 y 2 aparecen **varios tiburones** que solo te quitan vida si los tocas; en la etapa 3 toca al tiburón para defenderte. |
| **Mochila** | Abre el inventario de 10 peces. Toca un pez para comértelo. |
| **Peces de la barra** | Tócalos para comerlos y recuperar saciedad. |
| **Mover a la criatura** | Arrástrala o toca el suelo. En escritorio también con **flechas** o **WASD**. |
| **EVOLUCIONAR** | Aparece al ganar un combate. Puedes curarte una o varias veces; si recuperas toda la vida, la evolución se lanza al cerrar la sutura. También puedes tocar el botón directamente aunque sigas herido. |
| **?** | Reabre el tutorial en cualquier momento. |
| **SFX** | Activa o silencia los efectos de sonido. |

### Bucle de juego

1. **Movimiento:** la criatura camina por la zona del home con sprites de 4 direcciones y 3 frames por dirección. Se puede arrastrar, tocar el suelo o usar el teclado en escritorio. **Si está herida no se mueve**; usa su sprite `Herido` y vuelve a caminar al recuperar toda la vida.
2. **Saciedad:** baja poco a poco con el tiempo. Si llega a 0, empiezas a perder vida. Cada pez restaura saciedad.
3. **Cacería:** cada pelea dura 20–30 s según la etapa. Atrapa al menos un pez y sobrevive para ganar. En las etapas 1 y 2 cruzan varios tiburones: si no los tocas pasan de largo y no te hacen daño; solo te quitan un corazón si los tocas por error. En la etapa 3 aparece un tiburón que puedes defenderte tocándolo.
4. **Descanso:** al dormir se recuperan corazones y saciedad, y avanza el día. La luna permite despertar antes.
5. **Evolución:** cada **combate ganado** llena la barra EVO y deja disponible el botón **EVOLUCIONAR**. Al volver al home puedes curarte primero, tantas veces como necesites. Si recuperas toda la vida, la evolución se lanza al cerrar la sutura; si sigues herido, puedes seguir curándote o tocar el botón. La evolución ya no restaura vida automáticamente. La secuencia es etapa 1 → 2 → 3 y la tercera es la forma final. Si no atrapas ningún pez o te retiras, no hay evolución.
6. **Guardado:** la partida se guarda automáticamente en `localStorage`, incluida la posición y dirección de la criatura. Al morir se borra la partida, pero se conserva el récord personal.

### Etapas

| Etapa | Criatura | Entorno | Combates para evolucionar |
| --- | --- | --- | --- |
| 1 | Tilacino (Evolución 1) | Jungla (Bg 1) | 1 combate ganado |
| 2 | Espinosaurio (Evolución 2) | Jungla (Bg 1) | 1 combate ganado |
| 3 | Mosasaurio (Evolución 3) | Océano (Bg 2) | Forma final |

El orden sigue la numeración de los assets originales (`Evolución 1 → 2 → 3`). Si se quiere invertir la narrativa, basta con reordenar el array `STAGES` en `js/data.js` y ajustar los fondos por etapa.

## Curacion

Cuando la vida de la mascota no está completa, se muestra el sprite **Herido** correspondiente a su evolución (`Evolucion 1/2/3 Herido`) y la mascota queda **estática**: no se puede arrastrar ni mover con teclado hasta curarla por completo.

El botiquín abre un primer plano de la herida actual. Al tocar la imagen se cambia por la versión suturada, se consume 1 pez y se recupera 1 corazón. Hay variantes **Phone** y **Pc**, y una imagen distinta para Evo 1-2 y para Evo 3. Al recuperar toda la vida, la mascota vuelve a su sprite normal y recupera el movimiento.

| Herida (sin movimiento) | Curacion |
| --- | --- |
| ![Herido](docs/screenshots/herido.png) | ![Curacion](docs/screenshots/curacion.png) |

### Evolucion pendiente

Tras ganar un combate, la evolución no se lanza automáticamente: vuelves al home con el botón **EVOLUCIONAR** disponible. Puedes curarte varias veces, revisar el inventario o descansar. Si recuperas toda la vida, la evolución comienza al cerrar la sutura; si sigues herido, el botón sigue disponible para evolucionar cuando quieras. La evolución conserva la vida actual, así que curarse antes sí importa.

![Evolucion pendiente](docs/screenshots/evolucion-pendiente.png)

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
│   ├── bg/                     # Fondos mobile y fondos 16:9 para desktop
│   ├── ui/                     # Título, botones, inventario e iconos
│   ├── player/                 # Base, dormido, herido, pelea y walk frames
│   ├── heal/                   # Herida y sutura por evolución y layout
│   ├── fish/                   # Peces de inventario y enemigos de pelea
│   ├── enemies/                # Depredador
│   ├── hearts/                 # 9 estados de vida (medio corazón)
│   ├── xp/                     # 6 estados de la barra de evolución
│   └── font/Minecraft.ttf      # Fuente pixel original del kit
├── docs/screenshots/           # Capturas para documentación
└── RECURSOS JUEGO/             # Kit original (PDF, Bg, Sprites Sheets, heridas y fuente)
```

## Decisiones técnicas

- **Sin frameworks ni build:** scripts clásicos (`data.js`, `audio.js`, `game.js`) para que funcione incluso abriendo el archivo directamente, sin depender de un servidor para módulos ES.
- **Dos layouts reales:** móvil vertical con base de 390 px y escritorio 16:9 con base de 960 px. La variable `--u` cambia de escala según el layout; el HUD, los paneles y los sprites se reposicionan con CSS. La versión móvil conserva el diseño original.
- **Movimiento del personaje:** 36 frames direccionales (`front`, `back`, `left`, `right` × 3) precargados por etapa. El movimiento usa `requestAnimationFrame`, limita la criatura a la zona caminable y conserva su posición/dirección en el guardado. En móvil se arrastra o se toca el suelo; en escritorio se suman flechas/WASD y clic en el suelo. Cuando la vida no está completa se usa el sprite `Herido` y el movimiento queda bloqueado hasta curarse por completo.
- **Escalado por altura y ancho:** los sprites se anclan por los pies, se escalan de forma proporcional a la etapa y el layout, y se limitan para que no se salgan del escenario ni queden tapados por la luna al dormir.
- **Arte original, UI interactiva:** las imágenes del pack se usan como arte (paneles, botones, corazones, barra de evolución, sprites) y encima se construyen botones y estados reales con HTML/CSS. El inventario superpone una cuadrícula interactiva a la ilustración original.
- **Pelea con `requestAnimationFrame`:** los peces y el depredador se mueven con posiciones calculadas en píxeles dentro del campo; los toques son botones reales, accesibles por teclado, con feedback visual y sonoro.
- **Estado y persistencia:** un único estado serializable en `localStorage` (etapa, vida, saciedad, progreso de evolución, día, inventario, récords). Guardado automático al comer, cazar, dormir, evolucionar, salir y cada 12 s.
- **Audio sin archivos:** efectos generados con osciladores y ruido en Web Audio API; se desbloquean con el primer gesto del usuario y respetan el ajuste de silencio.
- **Accesibilidad:** botones semánticos, etiquetas `aria`, foco visible, cierre con `Escape`, movimiento por teclado, región `aria-live` para avisos, `prefers-reduced-motion`, áreas táctiles amplias y `touch-action` adecuado.
- **Detalles de rendimiento:** sprites precargados, animaciones CSS, sin librerías externas y sin peticiones de red más allá de los assets.

### Nota sobre la fuente

`Minecraft.ttf` no incluye vocales acentuadas ni `ñ`, `¿`, `·` o `♪`. Para conservar el look pixel sin mezclar tipografías, todos los textos de interfaz usan mayúsculas sin acentos (por ejemplo `DIA`, `CORAZON`, `EVOLUCION`). Los assets con texto ya vienen rotulados en inglés/español desde el arte original.

## Ajustar el balance

Casi todo el balance está en `js/data.js`:

- `CONFIG.foodInterval`, `starveInterval`, daño, curación, cooldown de pelea, inventario máximo.
- `STAGES`: nombres, descripciones, tiempo de pelea y fondo.
- `FISH`: rareza, saciedad, velocidad y peso de aparición.

La barra EVO se llena al ganar un combate (atrapar al menos un pez y sobrevivir). La etapa 3 queda en **MAX**. La vida se mide en **medios corazones** (0–8) y se representa con los 9 estados de `assets/hearts/`.

## Próximos pasos

- Pulir más animaciones de idle/daño y transiciones entre direcciones.
- Añadir más biomas/enemigos y una pantalla de victoria o modo infinito.
- Música ambiental y más variedad de SFX.
- Service worker para modo offline completo y puntuaciones persistentes.
- Tests automatizados del flujo de estado y de la pelea.

## Créditos

- **Arte, título, corazones, inventario, personajes, sprites de caminata, peces, fondos mobile/desktop y fuente:** kit original de `RECURSOS JUEGO/` (`webjam arte final.pdf`, `Bg/` y `Sprites Sheets/`).
- **Código, diseño de interacción y efectos de sonido sintetizados:** proyecto de desarrollo web / WebJam.
