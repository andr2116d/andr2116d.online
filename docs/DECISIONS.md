# Decisiones técnicas

Registro breve de las decisiones importantes y su motivo. Fecha de referencia: 23-10-2026.

## Plataforma

| Decisión                                  | Motivo                                                                                                                                                                                                  |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Astro 7, salida 100 % estática**        | Contenido que cambia poco; HTML prerenderizado da el mejor LCP y SEO, y se puede alojar en cualquier CDN.                                                                                               |
| **Sin React/Vue ni Tailwind**             | La interactividad es mínima. Componentes `.astro` con CSS con alcance + tokens evitan runtime y dependencias.                                                                                           |
| **TypeScript 6.0, no 7**                  | `@astrojs/check` aún no es compatible con TypeScript 7 (peer `^5 \|\| ^6`) y `typescript-eslint` exige `<6.1`.                                                                                          |
| **`eslint-plugin-jsx-a11y-x`**            | El paquete original no admite ESLint 10; el fork sí y `eslint-plugin-astro` lo reconoce.                                                                                                                |
| **`prettier-plugin-astro` 1.1.1**         | La 1.1.2 se publicó el mismo día; se respetó la espera mínima de pnpm frente a ataques de cadena de suministro.                                                                                         |
| **Fonts API de Astro (local)**            | Figtree y DM Serif Display autoalojadas, `preload` solo de las variantes visibles al cargar y _fallback_ métrico generado: sin peticiones a terceros ni salto de diseño.                                |
| **Servidor estático propio para pruebas** | En entornos sin TTY, `astro preview` de Astro 7 se ejecuta como _daemon_; los _test runners_ no pueden supervisarlo. `scripts/serve-dist.mjs` además imita a un hosting real (404 con estado correcto). |

## Arquitectura

- **Features** (`src/features/*`): cada sección es autónoma (componentes, lógica, textos). Las páginas en `src/pages` solo eligen idioma y vista.
- **Fuente única de datos**: `shared/config/site.ts` (identidad), `content/projects` (proyectos). El CV, el JSON-LD, la portada y las imágenes OG reutilizan los mismos datos.
- **i18n con rutas estáticas**: español en la raíz y español peruano (`es-PE`), inglés en `/en/`. Cada página declara sus alternativas para `hreflang`. Los slugs de sección se traducen (`/proyectos/` ↔ `/en/projects/`), y el sitemap los empareja con `serialize`.

## Diseño

- **Concepto**: un mundo isométrico de la costa de Trujillo. Cada proyecto levanta su ciudadela como en Chan Chan; al otro lado de la Panamericana están la mina y la planta concentradora (química), los servidores (sistemas) y la sala de control que los une (IA aplicada a procesos). Paleta de adobe, arena y mar, con terracota de acento; títulos en DM Serif Display y texto en Figtree.
- **Portada como recorrido**: cada capítulo es una tarjeta fija mientras pasan sus pasos; el paso que cruza el centro de la pantalla elige la vista, la cámara y la marca activa. Pestañas, «Anterior / Siguiente» y flechas del teclado llevan al mismo sitio. Sin JavaScript, cada capítulo es una sección normal con todo su contenido.
- **Stack como tabla periódica**: 33 herramientas en bloques s, d y p, con radios nativos (funciona sin JavaScript y con flechas). Cada uso enlaza al proyecto donde está documentado; lo que no aparece en los proyectos lleva un rayado y lo dice.
- **CV integrado**: la portada ofrece el PDF directamente (cabecera, inicio, quién soy y contacto). La página `/cv/` se mantiene como fuente imprimible del PDF.
- **Tokens con `light-dark()`**: un único juego de variables para ambos temas; el tema elegido se guarda y se aplica antes del primer pintado. Sin elección, sigue al sistema operativo.
- **Proyectos ilustrados**: cada tarjeta es un panel con paleta propia y una composición HTML/CSS que evoca el producto (evolución del prototipo). Escalan con _container queries_, así la misma ilustración sirve en la tarjeta y en grande en la página del caso. Las capturas reales de las demos aparecen dentro de cada caso («Así se ve»), y el diagrama de flujo (notación PFD de ingeniería química) queda como detalle técnico.
- **Pantallas muy grandes**: todo está en `rem`; a partir de 1800 px se aumenta el tamaño raíz por tramos (hasta 187,5 % en 4K) para que la composición crezca en proporción en lugar de quedar como una columna estrecha.
- **Logotipos institucionales sobre placa blanca** en ambos temas: el manual de UPAO prohíbe su versión a color sobre fondo oscuro, y ambos manuales prohíben alterarlos.

## Marca

- El logotipo es un **nudo trébol**: una cinta con degradado menta → lila (química → sistemas e IA) y cruces reales por encima/por debajo.
- Se genera desde una sola fuente (`src/shared/brand/trefoil.ts`): la cabecera, el pie, el favicon, los iconos de app y las imágenes Open Graph usan la misma geometría.
- Los cortes de los cruces son una máscara SVG (transparencia real), así funciona sobre cualquier fondo; la curva se escribe como Béziers suaves (favicon de 5 KB).

## Preferencias del visitante

- **Idioma**: no se redirige nunca según el idioma del navegador (Google lo desaconseja, porque oculta versiones a buscadores y personas). Si `navigator.languages` no incluye español en una página en español (o empieza por español en una página en inglés), aparece un aviso discreto para cambiar. La elección o el descarte se recuerdan en `localStorage`. El país no se usa: un sitio estático no lo conoce sin servidor y no indica el idioma.
- **Tema**: sin elección guardada se sigue `prefers-color-scheme` en tiempo real. Si se elige manualmente el mismo tema que el sistema, se borra la preferencia y se vuelve a seguir al sistema.

## Navegación en los casos

- Sin migas de pan: las guías de diseño basadas en Nielsen Norman Group las reservan para jerarquías de tres o más niveles, y Google ya no las muestra en resultados móviles (enero de 2025). Cada caso tiene «← Todos los proyectos», su posición («04 / 06») con anterior y siguiente, y al final «Más proyectos».

## CV

- Basado en guías de reclutamiento y ATS (Harvard Office of Career Services, estudio de _eye tracking_ de Ladders 2018, guías de formato ATS): una página A4, una columna, títulos estándar, viñetas con verbo de acción, enlaces visibles como texto, sin foto, edad, iconos ni gráficos con información.
- La misma hoja se ve en pantalla, se imprime y se exporta a PDF (`@page` A4 sin márgenes del navegador).
- **Fuente estática para el PDF**: Chrome incrusta las fuentes variables como Type 3 y, además, el espacio estrecho de Manrope queda por debajo del umbral de los extractores de texto. Con instancias estáticas y `word-spacing: 0.1em`, `pdftotext` recupera el texto con todos sus espacios, que es lo que leen los ATS.
- `scripts/generate-cv-pdf.mjs` comprueba que el contenido cabe en una página y falla en lugar de recortar.

## Accesibilidad

- HTML semántico, un `h1` por página, `skip link`, foco visible, objetivos táctiles ≥ 44 px y textos alternativos descriptivos.
- **Menú móvil con Popover API**: funciona sin JavaScript, se cierra con Escape y al pulsar fuera.
- **Tabla periódica con radios nativos**: flechas del teclado, anuncio de su familia, descripción enlazada con `aria-describedby` y detalle revelado solo con CSS.
- **Movimiento**: con `prefers-reduced-motion` la cámara salta sin animación y la capa de vida del mapa queda quieta. Las animaciones son CSS y se detienen solas en pestañas ocultas.
- El color nunca es el único portador de información (grupos de la tabla y estado «En equipo» llevan texto).
- Contraste verificado en dos niveles: `pnpm contrast` (tokens) y axe en las páginas reales (ambos temas).

## Animación

- La primera tarjeta aparece sin animación, para no retrasar el LCP; las siguientes entran al cambiar de capítulo. La tabla periódica llega en una ola diagonal la primera vez que se ve.
- La cámara vuela entre lugares con una curva suave; en el modo explorar el arrastre tiene inercia y el zoom sigue al cursor.
- Lo que se mueve solo en el mapa (tráfico, olas, burbujas, señales, reactores) vive en una capa SVG pequeña y aparte: el mapa grande nunca se repinta por una animación.

## Rendimiento

- **El mapa se genera antes, no en el navegador**: `scripts/generate-world.mjs` produce el SVG, la capa de vida, el CSS y las imágenes, con nombres con hash para cachearlos para siempre.
- **La cámara mueve una imagen**: mientras se mueve, solo se traslada y escala un lienzo con el mapa pintado (trabajo de la GPU); al detenerse, en pantallas grandes aparece el SVG nítido. Un lienzo no es candidato a LCP, así que el texto de la portada sigue siendo el LCP.
- El mapa empieza a cargar tras la primera interacción o 1,2 s después del evento `load`, en un momento libre del hilo principal. El modo explorar y el panel de la sala de control son módulos aparte que se cargan al usarse.
- Los logos de tecnologías se definen una sola vez en un _sprite_ con trazos redondeados a un decimal y cada aparición usa `<use>`.
- Sin `backdrop-filter` ni mezclas de capas sobre el mapa: obligaban a recomponer la pantalla en cada fotograma.
- Imágenes con `<Picture>` (AVIF/WebP, `srcset`, `sizes`, `loading="lazy"`).
- _Prefetch_ de las páginas de proyecto al pasar el cursor.

## Seguridad

- **CSP** generada por Astro con hashes de scripts y estilos en línea. Por eso el código evita atributos `style` y CSS generado en tiempo de compilación. Los estilos del mapa llegan como hojas construidas (`adoptedStyleSheets`), que la CSP permite, y los atributos `style` del generador se convierten en clases al crear los recursos.
- Cabeceras extra en `public/_headers` (`X-Frame-Options`, `nosniff`, `Referrer-Policy`, `Permissions-Policy`, HSTS).
- Sin analítica ni rastreadores de terceros.

## Contenido y veracidad

- Los proyectos se describen solo con lo documentado en su repositorio público. Los proyectos en equipo indican la participación documentada (README, flujo de revisión o autoría de commits).
- No se publican edad, empleadores, fechas de graduación, nivel de idiomas ni métricas de impacto.
- El escudo de la UNT se usa como identificación con aviso de licencia (ver `src/assets/logos/README.md`).
