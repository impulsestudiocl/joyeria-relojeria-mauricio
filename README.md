# Joyería & Relojería Mauricio · Demostración web

Propuesta de modernización digital para **Joyería & Relojería Mauricio** (Av. Pedro de Valdivia 3403, Ñuñoa, Santiago), desarrollada por **Impulse Studio** (Alonso Romero y Cristóbal).

> **Estado: demostración privada.** No es el sitio oficial del negocio. Los productos y las imágenes son ilustrativos. La página lleva `noindex` hasta que el propietario apruebe su publicación. Revisa [`docs/VERIFICACION.md`](docs/VERIFICACION.md) antes de publicar.

![Portada en escritorio](capturas/escritorio-1440-portada.png)

## Qué incluye

| Sección | Qué hace |
|---|---|
| Portada | Reloj vectorial en esmalte y latón. Al cargar, las agujas viajan hasta la hora real de Santiago (`Intl.DateTimeFormat` con `America/Santiago`, cambia solo con el horario de verano) y luego siguen en tiempo real. Una órbita exterior marca los segundos y un destello recorre el bisel cada pocos segundos. Inclinación y reflejo del cristal según el cursor. |
| Encabezado | Integrado con la portada y sólido al desplazarse. Menús desplegables con fotos de categorías, buscador instantáneo (`Ctrl + K` o `/`) y menú móvil a pantalla completa. |
| Estado de apertura | «Abierto ahora / Cerrado · abre mañana a las 9:00», calculado con el horario publicado y la hora de Santiago. |
| Franja | Línea en movimiento continuo con lo que el local vende y repara (se detiene al pasar el cursor). |
| Categorías | Las 8 categorías vistas en las publicaciones del local, en círculos sobre esmalte; al pasar el cursor se dibuja un anillo de latón. |
| Para regalar | Banner dividido con tres momentos (compromiso, amantes de las mascotas, un reloj para siempre) que filtran el catálogo. |
| Catálogo | Filtros por categoría y material, buscador, ficha con galería, zoom, consulta por WhatsApp con mensaje preparado, relacionados y enlace directo a cada pieza (`#pieza-…`). Siempre «Consultar precio». |
| Relojería | Recorrido horizontal fijado con ScrollTrigger (escritorio) y paneles verticales (móvil): cambio de pila, correas, mantención y reparación. |
| Cotizador | Asistente de 5 pasos con botones grandes. Arma el mensaje y abre WhatsApp solo cuando la persona toca el botón. No pide datos obligatorios ni guarda nada. |
| Contacto | Dirección, referencia al Metro Ñuñoa, horario (marcado «por confirmar»), «Cómo llegar», WhatsApp, llamada, Instagram y catálogo de WhatsApp. Mapa de Google que se carga solo si la persona lo pide. |
| Móvil | Barra inferior fija con WhatsApp, Llamar y Cómo llegar. |

## Estructura

```
.
├── index.html               Página única, HTML semántico + JSON-LD (JewelryStore)
├── css/main.css             Estilos organizados por secciones (tokens al inicio)
├── js/
│   ├── main.js              Punto de entrada; cada módulo falla de forma aislada
│   ├── modules/             config · time · clock · catalog · quote · search · ui · motion
│   └── vendor/              GSAP 3 + ScrollTrigger (locales, sin CDN)
├── data/catalogo.js         CATÁLOGO EDITABLE (categorías, materiales, productos)
├── assets/
│   ├── images/              Renders ilustrativos .webp (480/800/900/1600 px), OG y favicon
│   ├── fonts/               Bodoni Moda y Work Sans autoalojadas (licencia OFL)
│   └── models/              Reservado para modelos 3D (ver README interno)
├── capturas/                Capturas de la auditoría (escritorio, tablet y móvil)
├── docs/VERIFICACION.md     Datos verificados, recursos ilustrativos y pendientes
└── tools/
    ├── audit.mjs            Auditoría Playwright (5 resoluciones + pruebas funcionales)
    ├── shots.mjs            Capturas por sección
    └── studio/              Estudio Three.js que genera las imágenes ilustrativas
```

## Ejecutar en local

No requiere compilación. Los módulos de JavaScript necesitan un servidor (no funcionan abriendo el archivo con doble clic).

```bash
# Opción 1: Node
npx http-server -p 8100 -c-1 .
# Opción 2: Python
python3 -m http.server 8100
```

Abre <http://localhost:8100>.

## Editar el catálogo

Todo está en [`data/catalogo.js`](data/catalogo.js). Cada producto tiene `id`, `nombre`, `categoria`, `material`, `imagen`, `precio` (`null` muestra «Consultar precio»), `ilustrativo`, `descripcion`, `detalles` y `etiquetas`.

Para usar fotos reales, guarda cada pieza como `assets/images/productos/<nombre>-a-800.webp` y `-a-480.webp` (vista principal) y `-b-…` (segunda vista), en proporción 4:5, y pon `ilustrativo: false`.

Los datos de contacto y el horario están en [`js/modules/config.js`](js/modules/config.js) y en el bloque JSON-LD de `index.html`.

## Auditoría con Playwright

```bash
npm install            # instala Playwright (devDependency)
npx playwright install chromium
npm run serve &        # servidor en :8100
npm run audit          # genera capturas/ y capturas/auditoria.json
```

Revisa: desbordamiento horizontal, errores de consola, recursos y anclas rotas, tamaños de texto y de botones, LCP y peso, reloj (precisión y tiempo real), buscador, menús, filtros, ficha, cotizador completo y enlaces de WhatsApp. Las navegaciones externas se bloquean durante la prueba.

## Regenerar las imágenes ilustrativas

```bash
npm install three
npx http-server -p 8099 . &   # desde la raíz, sirviendo tools/studio y node_modules
node tools/studio/render.mjs out "ring-solitaire|scene=ring-solitaire&w=1000&h=1250"
```

Escenas disponibles: `ring-solitaire`, `ring-pave`, `chain`, `earrings`, `bracelet`, `pendant`, `watch-classic`, `watch-steel`, `watch-sport`, `watch-lady`, `straps`, `wallclock`, `movement`, `dial-macro`, `tools`. Fondo con `bg=porcelain|enamel|ink`.

## Publicar con GitHub Pages (solo con autorización)

El sitio usa rutas relativas y no necesita compilación, así que funciona tal cual en Pages.

1. Antes: completa los pendientes de `docs/VERIFICACION.md`, quita `<meta name="robots" content="noindex, nofollow">`, cambia la URL `canonical` y la barra de «Propuesta de demostración».
2. En GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch**.
3. Rama `main`, carpeta `/ (root)`, **Save**.
4. En 1–2 minutos queda en `https://<usuario>.github.io/joyeria-relojeria-mauricio/`.
5. Con plan gratuito, Pages exige repositorio público; con plan pago puede ser privado. Cambiar la visibilidad requiere autorización del cliente.
6. Dominio propio: agrega el dominio en **Settings → Pages → Custom domain** y un registro `CNAME` en el DNS.

## Accesibilidad y rendimiento

- Texto base de 18 px, botones de al menos 44–64 px, contraste AA, foco visible, «Saltar al contenido».
- `prefers-reduced-motion`: sin animaciones; el reloj marca la hora y avanza segundo a segundo.
- Sin JavaScript: el contenido principal sigue visible y el reloj muestra 10:10 estático.
- Fuentes autoalojadas con `font-display: swap` y precarga; imágenes `webp` con `srcset` y carga diferida.
- El reloj se pausa cuando no está en pantalla o la pestaña está oculta.

## Créditos y licencias

- Tipografías: Bodoni Moda y Work Sans, SIL Open Font License 1.1 (`assets/fonts/OFL-*.txt`).
- GSAP 3 y ScrollTrigger: licencia estándar gratuita de GreenSock.
- Imágenes: renders originales de Impulse Studio con Three.js. No usan fotografías del local ni de terceros.
- Casio, Q&Q y C&O se mencionan como marcas que el local publicó vender; pertenecen a sus dueños.

---

Impulse Studio · Alonso Romero y Cristóbal
