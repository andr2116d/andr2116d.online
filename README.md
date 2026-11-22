# andr2116d.online

Web personal de **Johel Andreé Vargas Villanueva**, estudiante de Ingeniería Química (UNT) y de Ingeniería de Sistemas e Inteligencia Artificial (UPAO) en Trujillo, Perú. Portafolio de proyectos, formación, stack y CV, en español e inglés.

Sitio estático hecho con [Astro 7](https://astro.build), sin frameworks de UI. La portada es un recorrido por un mundo isométrico: las ciudadelas de Chan Chan (un proyecto cada una), la mina y la planta concentradora, los reactores y los servidores. Al bajar, la cámara viaja por el mapa y cada capítulo muestra proyectos, stack, formación y contacto; también se puede explorar libremente. El contenido es verificable a partir de repositorios públicos.

## Requisitos

- Node.js ≥ 22.23.4 (el proyecto usa Node 24, ver `.nvmrc`)
- pnpm ≥ 10 (desarrollado con pnpm 12)
- Para pruebas y auditorías: Chromium de Playwright (`pnpm exec playwright install chromium`)

## Instalación

```sh
pnpm install
pnpm exec playwright install chromium   # solo para pruebas, OG y Lighthouse
pnpm dev                                # http://localhost:4321
```

## Comandos

| Comando                             | Qué hace                                                                                                                                          |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm dev`                          | Servidor de desarrollo con recarga.                                                                                                               |
| `pnpm build`                        | Genera el sitio estático en `dist/`.                                                                                                              |
| `pnpm preview`                      | Sirve `dist/` con Astro (en terminales sin TTY corre en segundo plano).                                                                           |
| `pnpm check`                        | Validación de tipos de Astro y TypeScript.                                                                                                        |
| `pnpm lint`                         | ESLint con reglas de Astro y accesibilidad (`jsx-a11y`).                                                                                          |
| `pnpm format` / `pnpm format:check` | Prettier.                                                                                                                                         |
| `pnpm contrast`                     | Verifica el contraste WCAG de todos los pares de color de `tokens.css`.                                                                           |
| `pnpm test`                         | Playwright sobre la build: axe (WCAG 2.2 AA, claro y oscuro), SEO, teclado, sin JS, móvil y escritorio.                                           |
| `pnpm lighthouse`                   | Lighthouse móvil (4G lenta simulada) y escritorio; informes en `reports/lighthouse/`. Requiere `pnpm build`.                                      |
| `pnpm cv:pdf`                       | Compila y genera los PDF del CV de una página (`public/cv/`); falla si el contenido no cabe en un A4. Ejecutar tras editar el CV o los proyectos. |
| `pnpm verify`                       | Formato, lint, tipos, contraste, build y pruebas en cadena.                                                                                       |

Scripts de mantenimiento (`scripts/`):

| Script                                 | Uso                                                                                                                                                                                    |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `node scripts/capture-projects.mjs`    | Vuelve a capturar las demos públicas en `src/assets/projects/`.                                                                                                                        |
| `node scripts/generate-og.mjs`         | Regenera las imágenes Open Graph (1200×630) en `public/og/`. Ejecutar tras cambiar proyectos.                                                                                          |
| `node scripts/generate-world.mjs`      | Genera el mapa de la portada en `public/mundo/` (SVG, capa de vida, CSS e imágenes) y su manifiesto. Ejecutar tras cambiar el generador o los proyectos, y antes de `generate-og.mjs`. |
| `node scripts/generate-icons.mjs`      | Genera `public/favicon.svg` desde el logotipo (`src/shared/brand/trefoil.ts`) y los iconos ICO/PNG.                                                                                    |
| `node scripts/serve-dist.mjs [puerto]` | Servidor estático mínimo de `dist/` (usado por pruebas y Lighthouse).                                                                                                                  |

## Estructura

Arquitectura por _features_: cada carpeta agrupa sus componentes, lógica, textos y estilos. Lo compartido vive en `shared/`.

```text
src/
├── content.config.ts        Esquema Zod de la colección de proyectos
├── content/projects/*.json  Un archivo por proyecto (ES y EN), basado en su repositorio
├── features/
│   ├── world/               Portada: mapa, recorrido por capítulos y modo explorar
│   │   ├── engine/          Generador del mundo isométrico (solo al crear recursos)
│   │   ├── runtime/         Cliente: lienzo, cámara, marcas, recorrido, explorar, sala
│   │   └── chapters/        Inicio, proyectos, stack, sala de control, quién soy, contacto
│   ├── projects/            Tarjetas, portadas, página de caso y diagrama de flujo
│   ├── education/           Datos de formación (ciclo, egreso, logotipos)
│   ├── stack/               Tabla periódica accesible (radios nativos, sin JS)
│   ├── contact/             Correo, copiar y perfiles
│   ├── cv/                  CV imprimible en A4
│   ├── home/                Composición de la portada
│   ├── navigation/          Cabecera, menú (Popover API) y pie
│   ├── theme/               Tema claro/oscuro sin parpadeo
│   └── seo/                 <head>, Open Graph, hreflang y JSON-LD (Schema.org)
├── shared/
│   ├── config/site.ts       Identidad, enlaces y fecha de revisión (fuente única)
│   ├── i18n/                Idiomas, rutas localizadas y textos de interfaz
│   └── ui/                  Icono, marca y encabezado de sección
├── layouts/BaseLayout.astro
├── pages/                   Rutas finas que solo eligen idioma y vista
├── styles/                  tokens.css (light-dark) y global.css
└── assets/                  Fuentes, logotipos y capturas
scripts/                     Generadores y auditorías
tests/                       Playwright + axe
docs/                        Decisiones técnicas y estrategia SEO
prototipos/                  Prototipo HTML original (referencia, no se publica)
```

### Rutas

| Español              | Inglés                 |
| -------------------- | ---------------------- |
| `/`                  | `/en/`                 |
| `/proyectos/<slug>/` | `/en/projects/<slug>/` |
| `/cv/`               | `/en/cv/`              |

Además: `/404.html`, `/robots.txt`, `/sitemap-index.xml`.

## Editar contenido

- **Datos personales y enlaces**: `src/shared/config/site.ts`. Actualiza `updated` al revisar contenido (se usa en el sitemap y en JSON-LD).
- **Proyectos**: añade o edita `src/content/projects/<slug>.json`. El esquema valida campos y longitudes al compilar. Luego ejecuta `node scripts/generate-og.mjs`. Las pruebas detectan el nuevo proyecto automáticamente.
- **Textos de secciones**: archivo `*.content.ts` de cada feature; textos de interfaz en `src/shared/i18n/ui.ts`.
- **Ciclo y egreso**: `src/features/education/education.content.ts` (`since`, `cycle`, `cycles`, `expected`). Es la fuente única para la web y el CV: **actualiza `cycle` cada semestre** y ejecuta `pnpm cv:pdf`.
- **CV**: datos opcionales que solo tú puedes confirmar (teléfono, fechas de estudio, ciclo, idiomas y certificaciones) en `src/features/cv/cv.content.ts`. Los bloques vacíos no se muestran. Las viñetas del CV están en el campo `highlights` de cada proyecto. Después ejecuta `pnpm cv:pdf`.
- **Stack**: `src/features/stack/stack.content.ts` (cada tecnología enlaza a los proyectos donde se usa).

Regla del proyecto: no se añade experiencia, métricas, roles ni características sin respaldo verificable (repositorio, perfil público o confirmación del autor).

## Despliegue

Producción en **Vercel**, desplegada automáticamente desde la rama `main` de GitHub (cada push publica; cada pull request genera una vista previa).

- `vercel.json` fija pnpm 12.4.1, el build (`pnpm run build` → `dist/`), las cabeceras de seguridad y caché, y las URL con barra final (coinciden con las canónicas).
- Si el dominio cambia, compila con `SITE_URL=https://otro-dominio` (variable de entorno en Vercel) y actualiza `SITE.domain`: canonical, sitemap, OG y `robots.txt` se ajustan solos.

### Primera vez

1. En [vercel.com/new](https://vercel.com/new), importar el repositorio `andr2116d/andr2116d.online`. Vercel detecta Astro y usa `vercel.json`; no hace falta cambiar nada.
2. En **Settings → Domains**, añadir `andr2116d.online` y `www.andr2116d.online`, y marcar la redirección de `www` al dominio raíz.
3. En el registrador del dominio, crear los registros DNS que indique Vercel (normalmente un registro `A` para `@` y un `CNAME` para `www`).
4. Cuando el dominio muestre «Valid Configuration», seguir la lista de `docs/SEO.md` (Search Console, sitemap, enlaces desde perfiles).

## Calidad verificada

En la build local (datos de laboratorio, no de usuarios reales):

- Lighthouse móvil: Rendimiento 99–100, Accesibilidad 100, Buenas prácticas 100, SEO 100; LCP 1,5–1,8 s, CLS 0, TBT 0 ms.
- Lighthouse escritorio: 100 en las cuatro categorías en todas las páginas medidas. Móvil: portada 95–96 (LCP ≈ 2,4 s, TBT 0 ms), casos y CV 99.
- 125 pruebas Playwright en escritorio y móvil, incluidas axe WCAG 2.2 AA en ambos temas, el recorrido con teclado, el modo explorar y la portada sin JavaScript.
- Mapa: imagen de 67 KB (móvil) o 144 KB (escritorio), capa de vida de 6 KB y SVG nítido de 84 KB solo en pantallas grandes, todo comprimido y con nombres con hash. Se carga después de la primera interacción o un momento después de la carga.

## Licencias y créditos

- Código y textos: © 2026 Johel Andreé Vargas Villanueva.
- Tipografías Figtree y DM Serif Display (sitio) y Manrope (CV en PDF): SIL Open Font License (`src/assets/fonts/*/OFL.txt`).
- Logotipos de la UNT y de la UPAO: propiedad de cada universidad, usados solo como identificación académica. Procedencia y avisos en `src/assets/logos/README.md`.
- Capturas de proyectos: interfaces públicas de los propios proyectos.
