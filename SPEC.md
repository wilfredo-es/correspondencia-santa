# SPEC — La Correspondencia de Santa

## 1. Objetivo

**La Correspondencia de Santa** es una aplicación web interactiva con temática navideña que permite a cualquier persona escribir una carta a Santa Claus desde su ciudad, enviarla al Polo Norte y recibir de vuelta una postal personalizada con una respuesta festiva. También permite consultar las cartas enviadas recientemente en un buzón compartido en memoria.

---

## 2. Stack técnico

- **Framework**: Next.js 15 (App Router, `output: "standalone"`)
- **Lenguaje**: TypeScript (modo estricto)
- **Estilos**: Tailwind CSS v4 (`@tailwindcss/postcss`)
- **Runtime / Contenedor**: Node.js 22 (Alpine) en Docker multi-etapa, listo para Google Cloud Run (`0.0.0.0:8080`)
- **Almacenamiento actual**: Lista en memoria en el servidor (`globalThis`)

---

## 3. Diseño visual

- **Paleta de colores principales**:
  - **Rojo navideño** (`#9b1c24` y variante profunda `#7a141b`): botones principales, encabezados destacados, sello del Polo Norte y acentos del formulario.
  - **Verde pino** (`#164e36`): pestaña de cartas recientes, estado del taller, firma de la postal y detalles de navegación.
  - **Blanco nieve** (`#ffffff` en tarjetas/postales y fondo general `#f8faf9`): base limpia, luminosa y de alto contraste para lectura cómoda en escritorio y celular.
  - **Dorado** (`#b8860b` y acento suave `#d4a348`): anillos decorativos, filetes de tarjeta, detalles de la estampilla y borde de la posdata en la postal.
- **Fondo escénico invernal**: paisaje nocturno nevado ilustrado en capas (`aria-hidden="true"`) detrás del contenido principal:
  - **Cielo nocturno despejado y aurora boreal**: cielo azul noche profundo con bandas suaves animadas de **aurora boreal verde y violeta** (`.aurora-boreal`) y estrellas destellantes.
  - **Santa Claus, trineo y estela mágica**: silueta animada de **Santa Claus y su trineo con renos** (`.trineo-vuelo`) cruzando el cielo nocturno sobre las montañas nevadas, dejando una **estela dorada de polvo mágico** con destellos.
  - **Montañas nevadas, árboles y cabañas**: cordillera de montañas con cumbres nevadas, árboles de Navidad con luces brillantes, nieve cayendo suavemente y **luces cálidas de cabañas a lo lejos** al pie de las colinas, además de una guirnalda luminosa sutil en el encabezado. Se respetan las preferencias de movimiento reducido (`prefers-reduced-motion`).
- **Tipografía elegante y festiva**: tipografía serif elegante y festiva (`.font-serif-postal`) para títulos, tipografía manuscrita (`.font-manuscrita`) para el mensaje y la firma `"Santa Claus, Polo Norte"` dentro de la postal, combinada con sans-serif legible para campos de formulario y controles. Texto principal en tono carbón (`#1f2421`) sobre tarjetas blanco nieve (`#ffffff`) para mantener contraste accesible.
- **Efectos visuales y animaciones**:
  - **Nieve cayendo suavemente**: capa decorativa (`pointer-events-none`) con copos de nieve (`❄` / `✻`) en distintas velocidades, tamaños y opacidades (`@keyframes caidaNieve` / `.copo-nieve`).
  - **Estrellas, luces navideñas y copos**: estrellas animadas con destello y giro sutil (`.estrella-animada`), luces navideñas parpadeantes en la guirnalda superior, en el cielo y en los árboles de Navidad (`.luz-brillante`, `.luz-brillante-lenta`).
  - **Animación en todos los botones al pasar el puntero (`hover`)**: todos los botones interactivos (chips de sugerencias, botón de envío, pestañas del buzón y botón `"Ver postal de Santa →"`) incluyen una micro-animación suave al pasar el puntero (`.btn-animado`: elevación sutil, ligera escala y realce de sombra, con respuesta táctil al presionar).
  - **Transiciones suaves entre secciones**: cambio fluido con desvanecimiento y desplazamiento sutil (`.transicion-seccion` / `@keyframes aparecerSeccion`) al alternar entre **"Postal de Santa"** y **"Cartas recientes"** y al mostrar la respuesta de Santa.
  - **Accesibilidad**: todas las animaciones se desactivan automáticamente cuando el usuario tiene activo `prefers-reduced-motion: reduce`.
- **Diseño adaptable (responsive)**:
  - **Teléfonos móviles**: diseño en una columna apilada, tipografía y espaciados cómodos para lectura táctil y botones de ancho completo.
  - **Tabletas (`sm:` / `md:`)**: distribución equilibrada de campos en dos columnas, encabezado horizontal y pestañas alineadas.
  - **Computadoras (`lg:`)**: vista en dos paneles paralelos (`lg:grid-cols-12`, 6 columnas por panel) centrada en un contenedor `max-w-6xl`.
- **Componentes visuales**: postal de Santa con borde exterior perforado tipo sello postal (`.borde-sello-postal`), marco interior estilo correo aéreo navideño (`.borde-correo-navidad`) alternando rojo navideño, blanco nieve y verde pino, matasellos circular y estampilla del Polo Norte.

---

## 4. Funcionalidades

### Formulario (`src/app/page.tsx`)
- Diseño responsivo en dos paneles (`grid-cols-1 lg:grid-cols-12`): en el panel izquierdo se encuentra el formulario de envío.
- Tres campos obligatorios:
  - **Tu nombre** (`nombre`)
  - **Tu ciudad** (`ciudad`)
  - **Tu carta para Santa** (`carta`), con contador en tiempo real y límite máximo de **500 caracteres**.
- **Chips de sugerencias rápidas**: botones que agregan frases predefinidas al texto de la carta sin exceder el límite de 500 caracteres.
- Botón **"Enviar carta al Polo Norte"** con validación en cliente y servidor (`POST /api/carta`).

### Postal (`src/app/page.tsx`, `src/lib/santa.ts`)
- En el panel derecho ("Correo del Polo Norte"), la pestaña **"Postal de Santa"** muestra:
  - Estado inicial invitando a enviar la primera carta.
  - Estado de carga durante el envío: `"Los elfos están entregando tu carta..."`.
  - Postal navideña realista con borde perforado tipo sello postal, matasellos, estampilla del Polo Norte, saludo y cuerpo en tipografía manuscrita, posdata, fecha y la firma `"Santa Claus, Polo Norte"`.
- La respuesta se genera con `generarRespuesta({ nombre, ciudad, carta })` en `src/lib/santa.ts`, eligiendo aleatoriamente entre 4 plantillas en español que incluyen el nombre y la ciudad del remitente, mencionan a los elfos, a Rodolfo o al trineo, y agradecen la carta.

### Cartas recientes (`src/app/page.tsx`, `src/app/api/carta/route.ts`, `src/lib/store.ts`)
- La pestaña **"Cartas recientes"** consulta `GET /api/carta` al cargar la página y al enviar una nueva carta.
- Muestra el listado de las cartas guardadas en memoria (hasta un máximo de 50 entradas recientes, ordenadas de la más reciente a la más antigua) con nombre, ciudad, fecha, extracto del mensaje y un enlace **"Ver postal de Santa →"** para abrir su postal en la primera pestaña.

---

## 5. Estructura de archivos

```text
correspondencia-santa/
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   └── carta/
│   │   │       └── route.ts    # Endpoints POST (crear y responder) y GET (listar recientes)
│   │   ├── globals.css         # Variables de color navideñas y borde de correo aéreo
│   │   ├── layout.tsx          # Metadatos y estructura HTML base (lang="es")
│   │   └── page.tsx            # Interfaz principal en dos paneles (formulario + buzón)
│   └── lib/
│       ├── santa.ts            # Función generarRespuesta({ nombre, ciudad, carta }) y plantillas
│       └── store.ts            # Almacenamiento en memoria (guardarCarta, obtenerCartasRecientes)
├── .dockerignore               # Excluye node_modules, .next, .git, .env*
├── .gcloudignore               # Excluye node_modules, .next, .git, .env*
├── .gitignore                  # Ignora dependencias, builds de Next.js y .env*
├── Dockerfile                  # Build multi-etapa para producción (0.0.0.0:8080)
├── next.config.ts              # Configuración Next.js con output: "standalone"
├── package.json                # Dependencias y scripts (dev, build, start, lint)
├── postcss.config.mjs          # Plugin @tailwindcss/postcss
├── SPEC.md                     # Especificación técnica del proyecto
└── tsconfig.json               # Configuración TypeScript con alias @/*
```

---

## 6. Cómo correr en local

1. **Instalar dependencias**:
   ```bash
   npm install
   ```
2. **Modo desarrollo**:
   ```bash
   npm run dev
   ```
   Abrir `http://localhost:3000` en el navegador.

3. **Build de producción y ejecución standalone**:
   ```bash
   npm run build
   PORT=8080 HOSTNAME=0.0.0.0 node .next/standalone/server.js
   ```
   (En PowerShell: `$env:PORT='8080'; $env:HOSTNAME='0.0.0.0'; node .next/standalone/server.js`).

---

## 7. Cómo desplegar en Cloud Run

El proyecto incluye `output: "standalone"` en `next.config.ts`, un `Dockerfile` multi-etapa configurado para escuchar en `0.0.0.0:8080` y `.gcloudignore` / `.dockerignore` listos para despliegue desde código fuente.

1. Verificar la sintaxis actual de la CLI en el entorno local:
   ```bash
   gcloud help run deploy
   ```
2. Desplegar el servicio desde la raíz del proyecto indicando proyecto y región explícitos (ajustar `<PROJECT_ID>` y `<REGION>`):
   ```bash
   gcloud run deploy correspondencia-santa \
     --project=<PROJECT_ID> \
     --region=<REGION> \
     --source=. \
     --port=8080
   ```
   *(Agregar `--allow-unauthenticated` solo si se desea acceso público sin autenticación, o `--no-allow-unauthenticated` para acceso restringido).*

---

## 8. Decisiones tomadas

- **Respuestas prediseñadas sin IA por ahora**: `generarRespuesta` en `src/lib/santa.ts` utiliza plantillas locales en español y ya es una función `async` que devuelve `Promise<RespuestaSanta>`. Esto permite sustituirla en el futuro por una llamada a un modelo de lenguaje sin modificar el contrato con `src/app/api/carta/route.ts` ni con el frontend.
- **Almacenamiento en memoria del servidor**: `src/lib/store.ts` guarda las cartas en un arreglo en `globalThis` con un tope de 50 registros (`MAX_CARTAS_EN_MEMORIA`). Es ideal para prototipado rápido y pruebas sin base de datos externa, aunque los datos se reinician si el contenedor se recicla o escala a múltiples instancias en Cloud Run.
- **Fuentes del sistema en lugar de Google Fonts en build**: `src/app/layout.tsx` y `src/app/globals.css` usan pilas tipográficas del sistema (`system-ui` y `Georgia` / serif clásica) para garantizar compilaciones reproducibles y sin dependencias de red en entornos aislados o contenedores.
- **Validación estricta en API**: `POST /api/carta` valida tipos, recorta espacios (`.trim()`), exige los 3 campos y rechaza cartas mayores a 500 caracteres con HTTP `400`.

---

## 9. Pendientes

- **Conectar un modelo de IA para las respuestas de Santa**: reemplazar la selección de plantillas dentro de `generarRespuesta` (`src/lib/santa.ts`) por una llamada a un modelo generativo (por ejemplo, Gemini API o Vertex AI) usando `nombre`, `ciudad` y el contenido real de `carta` para generar respuestas únicas y contextualizadas, manteniendo el mismo formato `RespuestaSanta` (y contemplando manejo de secretos mediante variables de entorno/Secret Manager).
- **Persistencia permanente de las cartas**: reemplazar `src/lib/store.ts` por una base de datos persistente (por ejemplo, Firestore o Cloud SQL) para conservar el historial entre reinicios e instancias de Cloud Run.
- **Pruebas automatizadas**: agregar pruebas unitarias para `generarRespuesta` y pruebas de integración para `/api/carta`.
