/* Contenido del sitio: proyectos, obra en curso, stack y etapas de la planta.
   Las líneas de código se estiman como bytes / 30 a partir de los lenguajes del repositorio. */
var DATOS = (function () {
  "use strict";

  const proyectos = [
    {
      id: "quikko", name: "Quikko", kind: "auto", year: 2026, team: false,
      repo: "andr2116d/Quikko", demo: "quikko.vercel.app",
      tagline: "Enlaces cortos con métricas en tiempo real.",
      es: "Acortador de URLs con API en Go, caché en Redis, métricas en tiempo real por WebSocket, GeoIP y dashboard en Next.js.",
      en: "URL shortener with a Go API, Redis caching, real-time WebSocket metrics, GeoIP and a Next.js dashboard.",
      loc: 16700, stack: ["Go", "Echo", "Next.js", "TypeScript", "MongoDB", "Redis", "InfluxDB", "Docker"],
      langs: [["TypeScript", 55.0], ["Go", 44.4], ["other", 0.6]],
      flujo: ["Next.js", "API Go", "Redis", "InfluxDB", "WebSocket"],
    },
    {
      id: "unitru", name: "UNITRU Academic", kind: "auto", year: 2026, team: false,
      repo: "andr2116d/UNITRU-ACADEMIC", demo: "unitru-academic.vercel.app",
      tagline: "La vida académica del SUV, más clara.",
      es: "Dashboard para estudiantes de la UNT que automatiza el SUV con Playwright y FastAPI, predice notas y optimiza horarios.",
      en: "Dashboard for UNT students that automates the university portal with Playwright and FastAPI, predicts grades and optimizes schedules.",
      loc: 7200, stack: ["Python", "FastAPI", "Playwright", "Tesseract", "Next.js", "React", "TypeScript", "Docker"],
      langs: [["Python", 62.3], ["TypeScript", 36.6], ["other", 1.1]],
      flujo: ["SUV UNT", "Playwright", "FastAPI", "WebSocket", "Dashboard"],
    },
    {
      id: "gemelo", name: "Gemelo Socioeconómico LL", short: "Gemelo LL", kind: "auto", year: 2026, team: false,
      repo: "andr2116d/gemelo-socioeconomico-ll", demo: "gemelo-socioeconomico-ll.vercel.app",
      tagline: "La Libertad como una red de 83 distritos.",
      es: "Grafo de los 83 distritos de La Libertad con GraphSAGE, detección de comunidades y simulador de escenarios.",
      en: "Graph of La Libertad's 83 districts with GraphSAGE, community detection and a scenario simulator.",
      loc: 3000, stack: ["Python", "PyTorch Geometric", "GraphSAGE", "FastAPI", "Next.js", "Leaflet"],
      langs: [["TypeScript", 84.6], ["Python", 12.9], ["other", 2.5]],
      flujo: ["83 distritos", "Grafo", "GraphSAGE", "FastAPI", "Mapa"],
    },
    {
      id: "deconsta", name: "Deconsta", kind: "auto", year: 2026, team: true,
      repo: "andr2116d/Deconsta", demo: "",
      tagline: "Pagos delegados, sin perder el control.",
      es: "Plataforma para delegar el pago de deudas a un equipo: revisión de documentos con OCR, reglas de autorización y auditoría de cada pago.",
      en: "Platform to delegate bill payments to a team: OCR document review, approval rules and an audit trail for every payment.",
      loc: 57000, stack: ["Vue", "TypeScript", "FastAPI", "PostgreSQL", "Redis", "Celery", "PaddleOCR", "Terraform"],
      langs: [["Python", 53.5], ["Vue", 28.4], ["TypeScript", 16.5], ["other", 1.6]],
      flujo: ["Documento", "OCR", "Revisión", "Reglas", "Pago"],
    },
    {
      id: "previa", name: "La Previa", kind: "auto", year: 2026, team: true,
      repo: "andr2116d/canchas-reservas", demo: "canchas-reservas.vercel.app",
      tagline: "Reservas de canchas, sin complicaciones.",
      es: "Sistema web de reservas y gestión de canchas de fútbol 5 y 7, hecho en equipo con Next.js, NestJS, Prisma y PostgreSQL.",
      en: "Team-built booking and management system for five- and seven-a-side pitches with Next.js, NestJS, Prisma and PostgreSQL.",
      loc: 41900, stack: ["Next.js", "TypeScript", "Tailwind", "NestJS", "Prisma", "PostgreSQL", "Docker"],
      langs: [["TypeScript", 97.7], ["PLpgSQL", 1.9], ["other", 0.4]],
      flujo: ["Reserva", "Next.js", "NestJS", "Prisma", "PostgreSQL"],
    },
    {
      id: "lambda", name: "Serverless Image Processor", short: "Image Processor", kind: "stele", year: 2026, team: true,
      repo: "andr2116d/ias-aws-lambda", demo: "",
      tagline: "Un pipeline de imágenes en AWS, descrito como código.",
      es: "Procesador de imágenes serverless en AWS (API Gateway, Lambda, S3 y SQS) con Terraform en tres entornos y GitHub Actions.",
      en: "Serverless image processor on AWS (API Gateway, Lambda, S3 and SQS) with Terraform across three environments and GitHub Actions.",
      loc: 1900, stack: ["AWS", "Terraform", "Node.js", "GitHub Actions"],
      langs: [["HCL", 79.0], ["JavaScript", 12.2], ["other", 8.8]],
      flujo: ["API Gateway", "S3", "SQS", "Lambda", "PNG"],
    },
  ];

  const obra = {
    name: "doggie-assistant", repo: "andr2116d/doggie-assistant", ago: "hace 2 días",
    es: "Asistente personal self-hosted en Go: un agente LLM con tareas asíncronas sobre NATS JetStream, herramientas MCP y una interfaz de terminal.",
    loc: 38600, stack: ["Go", "NATS JetStream", "MCP", "TUI"], langs: [["Go", 99.9], ["other", 0.1]],
  };

  /* Familias del stack. Cada una corresponde a una etapa de la planta. */
  const familias = {
    entrada: { nombre: "Herramientas", color: "var(--fam-entrada)" },
    backend: { nombre: "Backend", color: "var(--fam-backend)" },
    frontend: { nombre: "Frontend", color: "var(--fam-frontend)" },
    datos: { nombre: "Datos e IA", color: "var(--fam-datos)" },
    bases: { nombre: "Bases de datos", color: "var(--fam-bases)" },
    cloud: { nombre: "Cloud", color: "var(--fam-cloud)" },
  };

  /* sym: símbolo de dos letras, como en la tabla periódica. icon: clave en ICONS. */
  const stack = [
    { id: "go", sym: "Go", name: "Go", fam: "backend", icon: "go", usa: ["quikko"], txt: "APIs rápidas y tipadas. El backend de Quikko está escrito en Go con Echo y arquitectura limpia." },
    { id: "python", sym: "Py", name: "Python", fam: "backend", icon: "python", usa: ["unitru", "deconsta", "gemelo"], txt: "Automatización, datos y modelos: la base común de UNITRU Academic, Deconsta y el Gemelo." },
    { id: "fastapi", sym: "Fa", name: "FastAPI", fam: "backend", icon: "fastapi", usa: ["unitru", "deconsta", "gemelo"], txt: "APIs en Python que conectan interfaces, procesos e inferencia de modelos." },
    { id: "java", sym: "Ja", name: "Java", fam: "backend", icon: "java", usa: [], txt: "Programación orientada a objetos con tipos estrictos." },
    { id: "spring", sym: "Sb", name: "Spring Boot", fam: "backend", icon: "springboot", usa: [], txt: "Servicios REST en Java con inyección de dependencias y JPA." },
    { id: "node", sym: "No", name: "Node.js", fam: "backend", icon: "nodedotjs", usa: ["lambda", "previa"], txt: "Las funciones Lambda del procesador de imágenes y el backend NestJS de La Previa." },
    { id: "echo", sym: "Ec", name: "Echo", fam: "backend", icon: "echo", usa: ["quikko"], txt: "El framework HTTP de la API de Quikko." },
    { id: "celery", sym: "Ce", name: "Celery", fam: "backend", icon: "celery", usa: ["deconsta"], txt: "Tareas en segundo plano en Deconsta, fuera del ciclo de cada petición." },

    { id: "ts", sym: "Ts", name: "TypeScript", fam: "frontend", icon: "typescript", usa: ["quikko", "deconsta", "previa"], txt: "Tipos claros en los frontends y en el backend NestJS de La Previa." },
    { id: "js", sym: "Js", name: "JavaScript", fam: "frontend", icon: "javascript", usa: ["lambda"], txt: "El lenguaje de la web, sin compilar: scripts, Lambdas y prototipos." },
    { id: "react", sym: "Re", name: "React", fam: "frontend", icon: "react", usa: ["quikko", "unitru", "gemelo", "previa"], txt: "Componentes para dashboards con estado y datos en vivo." },
    { id: "next", sym: "Nx", name: "Next.js", fam: "frontend", icon: "nextdotjs", usa: ["quikko", "unitru", "gemelo", "previa"], txt: "Interfaces con React para dashboards y productos: Quikko, UNITRU Academic, el Gemelo y La Previa." },
    { id: "vue", sym: "Vu", name: "Vue", fam: "frontend", icon: "vuedotjs", usa: ["deconsta"], txt: "La interfaz de Deconsta, con Vue 3, TypeScript, Pinia y Tailwind CSS." },
    { id: "tailwind", sym: "Tw", name: "Tailwind CSS", fam: "frontend", icon: "tailwindcss", usa: ["deconsta", "previa"], txt: "Estilos con utilidades y tokens compartidos." },
    { id: "astro", sym: "As", name: "Astro", fam: "frontend", icon: "astro", usa: [], txt: "Este sitio: páginas estáticas, rápidas y bilingües." },

    { id: "pytorch", sym: "Pt", name: "PyTorch", fam: "datos", icon: "pytorch", usa: ["gemelo"], txt: "Redes neuronales sobre grafos: GraphSAGE con PyTorch Geometric en el Gemelo." },
    { id: "sklearn", sym: "Sk", name: "scikit-learn", fam: "datos", icon: "scikitlearn", usa: [], txt: "Modelos clásicos: regresión, clasificación y validación cruzada." },
    { id: "pandas", sym: "Pd", name: "pandas", fam: "datos", icon: "pandas", usa: [], txt: "Limpieza y unión de datos tabulares antes de modelar." },
    { id: "paddle", sym: "Oc", name: "PaddleOCR", fam: "datos", icon: "paddlepaddle", usa: ["deconsta"], txt: "Lee comprobantes y documentos en Deconsta." },

    { id: "postgres", sym: "Pg", name: "PostgreSQL", fam: "bases", icon: "postgresql", usa: ["deconsta", "previa"], txt: "Datos relacionales para las reglas y los flujos de Deconsta y La Previa." },
    { id: "mongo", sym: "Mo", name: "MongoDB", fam: "bases", icon: "mongodb", usa: ["quikko"], txt: "Documentos flexibles para los enlaces de Quikko." },
    { id: "redis", sym: "Rd", name: "Redis", fam: "bases", icon: "redis", usa: ["quikko", "deconsta"], txt: "Caché de redirecciones en Quikko; colas, pub/sub y límites en Deconsta." },
    { id: "influx", sym: "If", name: "InfluxDB", fam: "bases", icon: "influxdb", usa: ["quikko"], txt: "Series de tiempo para las métricas de Quikko." },
    { id: "supabase", sym: "Su", name: "Supabase", fam: "bases", icon: "supabase", usa: [], txt: "Postgres con autenticación y almacenamiento listos." },

    { id: "aws", sym: "Aw", name: "AWS", fam: "cloud", icon: "aws", usa: ["lambda"], txt: "Servicios conectados: API Gateway, Lambda, S3 y SQS en el procesador de imágenes." },
    { id: "docker", sym: "Dk", name: "Docker", fam: "cloud", icon: "docker", usa: ["quikko", "unitru", "previa"], txt: "Entornos reproducibles para aplicaciones, bases de datos y servicios." },
    { id: "terraform", sym: "Tf", name: "Terraform", fam: "cloud", icon: "terraform", usa: ["lambda", "deconsta"], txt: "Infraestructura como código para tres entornos en AWS, con estado remoto por entorno." },
    { id: "vercel", sym: "Vc", name: "Vercel", fam: "cloud", icon: "vercel", usa: ["quikko", "unitru", "gemelo", "previa"], txt: "Donde viven las demos de los frontends." },
    { id: "cloudflare", sym: "Cf", name: "Cloudflare", fam: "cloud", icon: "cloudflare", usa: [], txt: "DNS, caché y protección delante de los servicios." },
    { id: "railway", sym: "Rw", name: "Railway", fam: "cloud", icon: "railway", usa: [], txt: "Despliegue rápido de APIs y bases de datos." },

    { id: "git", sym: "Gt", name: "Git", fam: "entrada", icon: "git", usa: ["quikko", "unitru", "gemelo", "deconsta", "previa", "lambda"], txt: "Todo empieza con un commit. Ramas pequeñas y mensajes claros." },
    { id: "linux", sym: "Lx", name: "Linux", fam: "entrada", icon: "linux", usa: [], txt: "La terminal de todos los días y los servidores donde corre todo." },
    { id: "playwright", sym: "Pw", name: "Playwright", fam: "entrada", icon: "playwright", usa: ["unitru"], txt: "Navegador automático: scraping del SUV y pruebas de punta a punta." },
  ];

  /* Etapas reales de una planta concentradora de flotación y lo que representan. */
  const etapas = [
    { id: "tolva", tag: "TG-01", nombre: "Tolva de gruesos", fam: "entrada", rol: "Lo que entra",
      proceso: "Recibe el mineral tal como sale de la mina y lo dosifica hacia la chancadora.",
      lectura: "Aquí cae cada git push: commits, scripts y pruebas que alimentan todo lo demás." },
    { id: "chancado", tag: "CH-01", nombre: "Chancado", fam: "backend", rol: "Rompe el problema",
      proceso: "La chancadora de quijada reduce rocas de hasta un metro a unos 15 cm.",
      lectura: "El backend hace el trabajo pesado: recibe el problema entero y lo parte en piezas manejables." },
    { id: "cribado", tag: "ZV-01", nombre: "Cribado", fam: "frontend", rol: "Lo que pasa la malla",
      proceso: "La zaranda vibratoria separa por tamaño: lo fino sigue, lo grueso regresa a chancar.",
      lectura: "El frontend es la malla: solo pasa lo que la persona necesita ver." },
    { id: "molienda", tag: "MB-01", nombre: "Molienda", fam: "lenguajes", rol: "La carga moledora",
      proceso: "El molino de bolas gira con bolas de acero hasta liberar el mineral valioso de la roca.",
      lectura: "Las bolas son mis lenguajes, en la proporción en que los uso." },
    { id: "flotacion", tag: "FL-01", nombre: "Flotación", fam: "datos", rol: "Separa lo valioso",
      proceso: "El xantato vuelve hidrofóbicas a las partículas valiosas; se pegan a las burbujas y suben a la espuma.",
      lectura: "Datos e IA: de mucha pulpa sin forma, sacar lo que vale." },
    { id: "espesado", tag: "ES-01", nombre: "Espesado y filtrado", fam: "bases", rol: "Lo que se guarda",
      proceso: "El espesador decanta el concentrado, recupera el agua y el filtro deja una torta seca.",
      lectura: "Las bases de datos: lo que queda, ordenado y listo para usarse." },
    { id: "despacho", tag: "DS-01", nombre: "Despacho", fam: "cloud", rol: "Sale a producción",
      proceso: "El concentrado se pesa, se muestrea y sale en camiones hacia el puerto.",
      lectura: "Cloud: lo que construyo sale a producción y alguien lo usa." },
  ];

  /* Lazos de control de la planta. tipo sigue la notación ISA-5.1. */
  const lazos = [
    { id: "WIT-101", etapa: "tolva", tipo: "W", nombre: "Peso en faja", senal: "commits por día" },
    { id: "LIC-102", etapa: "tolva", tipo: "L", nombre: "Nivel de tolva", senal: "issues abiertos" },
    { id: "DIT-201", etapa: "molienda", tipo: "D", nombre: "Densidad de pulpa", senal: "líneas por commit" },
    { id: "AIC-301", etapa: "flotacion", tipo: "A", nombre: "Ley en espuma", senal: "pruebas que pasan" },
    { id: "FIC-302", etapa: "flotacion", tipo: "F", nombre: "Dosis de xantato", senal: "ajustada por el modelo" },
    { id: "LIC-401", etapa: "espesado", tipo: "L", nombre: "Nivel de cama", senal: "tamaño de la base" },
  ];

  const lenguajes = [["TypeScript", 36.4, "#3178C6"], ["Go", 20.4, "#00ADD8"], ["Python", 18.3, "#E3BF45"], ["Java", 9.7, "#B07219"], ["Vue", 7.3, "#41B883"], ["Otros", 7.9, "#A39A8C"]];

  const actividad = { total: 2406, racha: 14, activos: 76, dias: 367 };

  return { proyectos, obra, familias, stack, etapas, lazos, lenguajes, actividad };
})();
