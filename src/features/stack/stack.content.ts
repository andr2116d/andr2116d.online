import type { Localized } from "@/shared/i18n/config";

export type Group =
  "backend" | "frontend" | "data" | "bases" | "cloud" | "tools";

export interface Element {
  id: string;
  /** Two-letter symbol, like a chemical element. */
  symbol: string;
  name: string;
  /** Shorter label for narrow tiles; the accessible name stays `name`. */
  tileName?: string;
  group: Group;
  /** Key in ./icons.ts */
  icon: string;
  /** Column (1–10) and row (1–4) in the table: s block left, d block centre, p block right. */
  col: number;
  row: number;
  /** Project slugs (content collection ids) where the technology is documented. */
  usedIn: string[];
  description: Localized<string>;
}

export const groups: Record<Group, Localized<string>> = {
  backend: { es: "Backend", en: "Backend" },
  frontend: { es: "Frontend", en: "Frontend" },
  data: { es: "Datos e IA", en: "Data & AI" },
  bases: { es: "Bases de datos", en: "Databases" },
  cloud: { es: "Nube", en: "Cloud" },
  tools: { es: "Herramientas", en: "Tools" },
};

const ALL = [
  "quikko",
  "unitru-academic",
  "gemelo-socioeconomico",
  "deconsta",
  "serverless-image-processor",
  "la-previa",
];

/** Every usage below is backed by the stack listed in each project file. */
export const elements: Element[] = [
  // s block: backend
  {
    id: "go",
    symbol: "Go",
    name: "Go",
    group: "backend",
    icon: "go",
    col: 1,
    row: 1,
    usedIn: ["quikko"],
    description: {
      es: "APIs rápidas y tipadas. El backend de Quikko está escrito en Go con Echo y Clean Architecture.",
      en: "Fast, typed APIs. Quikko’s backend is written in Go with Echo and Clean Architecture.",
    },
  },
  {
    id: "python",
    symbol: "Py",
    name: "Python",
    group: "backend",
    icon: "python",
    col: 2,
    row: 1,
    usedIn: ["unitru-academic", "gemelo-socioeconomico", "deconsta"],
    description: {
      es: "Automatización, datos y modelos. La base común de UNITRU Academic, Deconsta y el Gemelo Socioeconómico.",
      en: "Automation, data and models. The shared foundation of UNITRU Academic, Deconsta and the Socioeconomic Twin.",
    },
  },
  {
    id: "fastapi",
    symbol: "Fa",
    name: "FastAPI",
    group: "backend",
    icon: "fastapi",
    col: 1,
    row: 2,
    usedIn: ["unitru-academic", "gemelo-socioeconomico", "deconsta"],
    description: {
      es: "APIs en Python que conectan interfaces, procesos e inferencia de modelos.",
      en: "Python APIs that connect interfaces, processes and model inference.",
    },
  },
  {
    id: "nodejs",
    symbol: "Nd",
    name: "Node.js",
    group: "backend",
    icon: "nodedotjs",
    col: 2,
    row: 2,
    usedIn: ["serverless-image-processor", "la-previa"],
    description: {
      es: "Las funciones Lambda del procesador de imágenes y el backend NestJS de La Previa.",
      en: "The image processor’s Lambda functions and La Previa’s NestJS backend.",
    },
  },
  {
    id: "echo",
    symbol: "Ec",
    name: "Echo",
    group: "backend",
    icon: "echo",
    col: 1,
    row: 3,
    usedIn: ["quikko"],
    description: {
      es: "El framework HTTP de la API de Quikko: rutas, middleware y validación.",
      en: "The HTTP framework behind Quikko’s API: routes, middleware and validation.",
    },
  },
  {
    id: "celery",
    symbol: "Ce",
    name: "Celery",
    group: "backend",
    icon: "celery",
    col: 2,
    row: 3,
    usedIn: ["deconsta"],
    description: {
      es: "Tareas en segundo plano en Deconsta, fuera del ciclo de cada petición.",
      en: "Background jobs in Deconsta, outside each request’s cycle.",
    },
  },
  {
    id: "java",
    symbol: "Jv",
    name: "Java",
    group: "backend",
    icon: "java",
    col: 1,
    row: 4,
    usedIn: [],
    description: {
      es: "Programación orientada a objetos con tipos estrictos, de la universidad a mis prácticas.",
      en: "Object-oriented programming with strict types, from university to my own practice.",
    },
  },
  {
    id: "springboot",
    symbol: "Sb",
    name: "Spring Boot",
    group: "backend",
    icon: "springboot",
    col: 2,
    row: 4,
    usedIn: [],
    description: {
      es: "Servicios REST en Java con inyección de dependencias y JPA.",
      en: "REST services in Java with dependency injection and JPA.",
    },
  },
  // d block: tools, data & AI, databases
  {
    id: "git",
    symbol: "Gt",
    name: "Git",
    group: "tools",
    icon: "git",
    col: 3,
    row: 2,
    usedIn: ALL,
    description: {
      es: "Todo empieza con un commit: ramas pequeñas y mensajes claros en cada repositorio.",
      en: "Everything starts with a commit: small branches and clear messages in every repository.",
    },
  },
  {
    id: "playwright",
    symbol: "Pw",
    name: "Playwright",
    group: "tools",
    icon: "playwright",
    col: 4,
    row: 2,
    usedIn: ["unitru-academic"],
    description: {
      es: "Navegador automático: el scraping del SUV en UNITRU Academic y las pruebas de este sitio.",
      en: "Browser automation: UNITRU Academic’s SUV scraping and this site’s tests.",
    },
  },
  {
    id: "linux",
    symbol: "Lx",
    name: "Linux",
    group: "tools",
    icon: "linux",
    col: 5,
    row: 2,
    usedIn: [],
    description: {
      es: "La terminal de todos los días y los servidores donde corre todo.",
      en: "The everyday terminal and the servers where everything runs.",
    },
  },
  {
    id: "pytorch",
    symbol: "Pt",
    name: "PyTorch",
    group: "data",
    icon: "pytorch",
    col: 6,
    row: 2,
    usedIn: ["gemelo-socioeconomico"],
    description: {
      es: "Redes neuronales sobre grafos: GraphSAGE con PyTorch Geometric en el Gemelo Socioeconómico.",
      en: "Graph neural networks: GraphSAGE with PyTorch Geometric in the Socioeconomic Twin.",
    },
  },
  {
    id: "paddleocr",
    symbol: "Po",
    name: "PaddleOCR",
    group: "data",
    icon: "paddlepaddle",
    col: 3,
    row: 3,
    usedIn: ["deconsta"],
    description: {
      es: "Lee comprobantes y documentos en Deconsta, como una de sus tres capas de revisión.",
      en: "Reads receipts and documents in Deconsta, as one of its three review layers.",
    },
  },
  {
    id: "scikitlearn",
    symbol: "Sk",
    name: "scikit-learn",
    group: "data",
    icon: "scikitlearn",
    col: 4,
    row: 3,
    usedIn: [],
    description: {
      es: "Modelos clásicos: regresión, clasificación y validación cruzada.",
      en: "Classic models: regression, classification and cross-validation.",
    },
  },
  {
    id: "pandas",
    symbol: "Pd",
    name: "pandas",
    group: "data",
    icon: "pandas",
    col: 5,
    row: 3,
    usedIn: [],
    description: {
      es: "Limpieza y unión de datos tabulares antes de modelar.",
      en: "Cleaning and joining tabular data before modelling.",
    },
  },
  {
    id: "postgresql",
    symbol: "Pg",
    name: "PostgreSQL",
    group: "bases",
    icon: "postgresql",
    col: 6,
    row: 3,
    usedIn: ["deconsta", "la-previa"],
    description: {
      es: "Datos relacionales para las reglas y los flujos de Deconsta y La Previa.",
      en: "Relational data for the rules and workflows of Deconsta and La Previa.",
    },
  },
  {
    id: "mongodb",
    symbol: "Mg",
    name: "MongoDB",
    group: "bases",
    icon: "mongodb",
    col: 3,
    row: 4,
    usedIn: ["quikko"],
    description: {
      es: "Documentos flexibles para los enlaces y usuarios de Quikko.",
      en: "Flexible documents for Quikko’s links and users.",
    },
  },
  {
    id: "redis",
    symbol: "Rd",
    name: "Redis",
    group: "bases",
    icon: "redis",
    col: 4,
    row: 4,
    usedIn: ["quikko", "deconsta"],
    description: {
      es: "Caché de redirecciones en Quikko; colas, pub/sub y límites en Deconsta.",
      en: "Redirect caching in Quikko; queues, pub/sub and rate limits in Deconsta.",
    },
  },
  {
    id: "influxdb",
    symbol: "If",
    name: "InfluxDB",
    group: "bases",
    icon: "influxdb",
    col: 5,
    row: 4,
    usedIn: ["quikko"],
    description: {
      es: "Series de tiempo para las métricas de clics de Quikko.",
      en: "Time series for Quikko’s click analytics.",
    },
  },
  {
    id: "supabase",
    symbol: "Su",
    name: "Supabase",
    group: "bases",
    icon: "supabase",
    col: 6,
    row: 4,
    usedIn: [],
    description: {
      es: "Postgres con autenticación y almacenamiento listos para prototipar rápido.",
      en: "Postgres with authentication and storage ready for fast prototypes.",
    },
  },
  // p block: frontend and cloud
  {
    id: "typescript",
    symbol: "Ts",
    name: "TypeScript",
    group: "frontend",
    icon: "typescript",
    col: 10,
    row: 1,
    usedIn: [
      "quikko",
      "unitru-academic",
      "gemelo-socioeconomico",
      "deconsta",
      "la-previa",
    ],
    description: {
      es: "Tipos claros en los frontends de mis proyectos y en el backend NestJS de La Previa.",
      en: "Clear types across my project frontends and La Previa’s NestJS backend.",
    },
  },
  {
    id: "nestjs",
    symbol: "Ns",
    name: "NestJS",
    group: "backend",
    icon: "nestjs",
    col: 7,
    row: 2,
    usedIn: ["la-previa"],
    description: {
      es: "El backend de La Previa: módulos, guardas por rol y Prisma sobre PostgreSQL.",
      en: "La Previa’s backend: modules, role guards and Prisma on PostgreSQL.",
    },
  },
  {
    id: "javascript",
    symbol: "Js",
    name: "JavaScript",
    group: "frontend",
    icon: "javascript",
    col: 8,
    row: 2,
    usedIn: ["serverless-image-processor"],
    description: {
      es: "El lenguaje de la web, sin compilar: las Lambdas del procesador de imágenes y scripts.",
      en: "The web’s language, uncompiled: the image processor’s Lambdas and scripts.",
    },
  },
  {
    id: "react",
    symbol: "Re",
    name: "React",
    group: "frontend",
    icon: "react",
    col: 9,
    row: 2,
    usedIn: ["quikko", "unitru-academic", "gemelo-socioeconomico", "la-previa"],
    description: {
      es: "Componentes para dashboards con estado y datos en vivo.",
      en: "Components for dashboards with state and live data.",
    },
  },
  {
    id: "nextjs",
    symbol: "Nx",
    name: "Next.js",
    group: "frontend",
    icon: "nextdotjs",
    col: 10,
    row: 2,
    usedIn: ["quikko", "unitru-academic", "gemelo-socioeconomico", "la-previa"],
    description: {
      es: "Interfaces con React para dashboards y productos: Quikko, UNITRU Academic, el Gemelo y La Previa.",
      en: "React interfaces for dashboards and products: Quikko, UNITRU Academic, the Twin and La Previa.",
    },
  },
  {
    id: "vue",
    symbol: "Vu",
    name: "Vue",
    group: "frontend",
    icon: "vuedotjs",
    col: 7,
    row: 3,
    usedIn: ["deconsta"],
    description: {
      es: "La interfaz de Deconsta, con Vue 3, TypeScript, Pinia y Tailwind CSS.",
      en: "Deconsta’s interface, built with Vue 3, TypeScript, Pinia and Tailwind CSS.",
    },
  },
  {
    id: "tailwind",
    symbol: "Tw",
    name: "Tailwind CSS",
    tileName: "Tailwind",
    group: "frontend",
    icon: "tailwindcss",
    col: 8,
    row: 3,
    usedIn: ["unitru-academic", "deconsta", "la-previa"],
    description: {
      es: "Estilos con utilidades y tokens compartidos entre componentes.",
      en: "Utility styles and design tokens shared across components.",
    },
  },
  {
    id: "astro",
    symbol: "As",
    name: "Astro",
    group: "frontend",
    icon: "astro",
    col: 9,
    row: 3,
    usedIn: [],
    description: {
      es: "Este sitio: páginas estáticas, rápidas y bilingües, con el JavaScript justo.",
      en: "This site: fast, static, bilingual pages with just enough JavaScript.",
    },
  },
  {
    id: "docker",
    symbol: "Dk",
    name: "Docker",
    group: "cloud",
    icon: "docker",
    col: 10,
    row: 3,
    usedIn: ["quikko", "unitru-academic", "la-previa"],
    description: {
      es: "Entornos reproducibles para aplicaciones, bases de datos y servicios.",
      en: "Reproducible environments for applications, databases and services.",
    },
  },
  {
    id: "aws",
    symbol: "Aw",
    name: "AWS",
    group: "cloud",
    icon: "aws",
    col: 7,
    row: 4,
    usedIn: ["serverless-image-processor"],
    description: {
      es: "Servicios conectados: API Gateway, Lambda, S3 y SQS en el procesador de imágenes.",
      en: "Connected services: API Gateway, Lambda, S3 and SQS in the image processor.",
    },
  },
  {
    id: "terraform",
    symbol: "Tf",
    name: "Terraform",
    group: "cloud",
    icon: "terraform",
    col: 8,
    row: 4,
    usedIn: ["serverless-image-processor"],
    description: {
      es: "Infraestructura como código para tres entornos en AWS, con estado remoto por entorno.",
      en: "Infrastructure as code for three AWS environments, each with its own remote state.",
    },
  },
  {
    id: "vercel",
    symbol: "Vc",
    name: "Vercel",
    group: "cloud",
    icon: "vercel",
    col: 9,
    row: 4,
    usedIn: ["quikko", "unitru-academic", "gemelo-socioeconomico", "la-previa"],
    description: {
      es: "Donde viven las demos de mis frontends y este mismo sitio.",
      en: "Home of my frontend demos and of this very site.",
    },
  },
  {
    id: "cloudflare",
    symbol: "Cf",
    name: "Cloudflare",
    group: "cloud",
    icon: "cloudflare",
    col: 10,
    row: 4,
    usedIn: [],
    description: {
      es: "DNS, caché y protección delante de los servicios.",
      en: "DNS, caching and protection in front of services.",
    },
  },
];

/** Libraries and services documented in the projects that are not elements of the table. */
export const alsoUsed = [
  "Pinia",
  "TanStack Query",
  "Prisma",
  "Leaflet",
  "GraphSAGE",
  "Tesseract",
  "GitHub Actions",
  "Claude API",
  "Railway",
];

export const stackCopy = {
  es: {
    title: "Tabla periódica del stack",
    intro:
      "Cada herramienta es un elemento y cada color, una familia. Elige uno para ver para qué lo uso y en qué proyecto.",
    legend: "Elementos del stack",
    families: "Familias",
    usedIn: "Lo usé en",
    projects: (n: number) => (n === 1 ? "1 proyecto" : `${n} proyectos`),
    outside: "Fuera de estos proyectos",
    also: "También en la caja de herramientas",
  },
  en: {
    title: "The periodic table of my stack",
    intro:
      "Every tool is an element and every color, a family. Pick one to see what I use it for and in which project.",
    legend: "Stack elements",
    families: "Families",
    usedIn: "Used in",
    projects: (n: number) => (n === 1 ? "1 project" : `${n} projects`),
    outside: "Outside these projects",
    also: "Also in the toolbox",
  },
};
