/* Proyectos del sitio, con los mismos textos que src/content/projects. */
var PROYECTOS = [
  {
    "id": "quikko",
    "name": "Quikko",
    "team": false,
    "repo": "https://github.com/andr2116d/Quikko",
    "demo": "https://quikko.vercel.app/",
    "stack": [
      "Go",
      "Echo",
      "Next.js",
      "TypeScript",
      "MongoDB",
      "Redis",
      "InfluxDB",
      "Docker"
    ],
    "img": "../../src/assets/projects/quikko.png",
    "kind": "Producto · Full stack",
    "tagline": "Enlaces cortos con métricas en tiempo real.",
    "summary": "Acortador de URLs con API en Go, métricas en tiempo real por WebSocket, GeoIP y un dashboard en Next.js.",
    "problem": "Un enlace corto puede ser más que una redirección: debe resolverse con baja latencia, registrar cada clic y mostrar esas métricas sin esperar a un reporte.",
    "approach": [
      "API REST en Go con Echo y Clean Architecture; Redis como caché para resolver las redirecciones.",
      "Analíticas en InfluxDB con país de origen por GeoIP y actualizaciones en vivo por WebSocket.",
      "Dashboard responsive en Next.js con autenticación JWT (access y refresh tokens) y documentación OpenAPI."
    ],
    "role": "",
    "highlights": [
      "Desarrollé una API REST en Go (Echo, Clean Architecture) con caché de redirecciones en Redis y autenticación JWT.",
      "Implementé analíticas en tiempo real con InfluxDB, GeoIP y WebSocket, visibles en un dashboard en Next.js."
    ]
  },
  {
    "id": "unitru-academic",
    "name": "UNITRU Academic",
    "team": false,
    "repo": "https://github.com/andr2116d/UNITRU-ACADEMIC",
    "demo": "https://unitru-academic.vercel.app/",
    "stack": [
      "Python",
      "FastAPI",
      "Playwright",
      "Tesseract",
      "Next.js",
      "React",
      "TypeScript",
      "Tailwind CSS",
      "Docker"
    ],
    "img": "../../src/assets/projects/unitru-academic.png",
    "kind": "Producto · Educación",
    "tagline": "La vida académica del SUV, más clara.",
    "summary": "Dashboard académico para estudiantes de la UNT que automatiza el acceso al SUV, predice notas y optimiza horarios.",
    "problem": "La información del Sistema Universitario Virtual (SUV) de la UNT está repartida en varias pantallas, lo que dificulta decidir sobre notas, asistencia y horarios.",
    "approach": [
      "Backend en FastAPI que, con Playwright (Chromium headless), extrae la información académica en una sola sesión; el captcha se resuelve con OCR local (Tesseract).",
      "Frontend en Next.js con notas por unidad, asistencia, récord académico y analíticas por periodo.",
      "Predictor de las combinaciones de notas que permiten aprobar y optimizador de horarios sin conflictos.",
      "Las credenciales nunca se guardan: solo existen durante la sesión WebSocket activa."
    ],
    "role": "",
    "highlights": [
      "Automaticé la extracción de datos del SUV de la UNT con Playwright y FastAPI, con captcha resuelto por OCR local (Tesseract).",
      "Construí un predictor de notas y un optimizador de horarios en Next.js; las credenciales nunca se almacenan."
    ]
  },
  {
    "id": "gemelo-socioeconomico",
    "name": "Gemelo Socioeconómico LL",
    "team": false,
    "repo": "https://github.com/andr2116d/gemelo-socioeconomico-ll",
    "demo": "https://gemelo-socioeconomico-ll.vercel.app/",
    "stack": [
      "Python",
      "PyTorch Geometric",
      "GraphSAGE",
      "FastAPI",
      "Next.js",
      "TypeScript",
      "Leaflet"
    ],
    "img": "../../src/assets/projects/gemelo-socioeconomico.png",
    "kind": "Datos · Inteligencia artificial",
    "tagline": "La Libertad como una red de 83 distritos.",
    "summary": "Grafo de los 83 distritos de La Libertad con GraphSAGE, detección de comunidades y un simulador de escenarios en vivo.",
    "problem": "Los indicadores socioeconómicos de los distritos suelen analizarse por separado, aunque los distritos se relacionan entre sí. Modelarlos como una red permite explorar esas relaciones.",
    "approach": [
      "Modelado de los 83 distritos como un grafo y aprendizaje de un embedding por distrito con GraphSAGE (PyTorch Geometric).",
      "Comparación de comunidades detectadas con Louvain y con GraphSAGE + KMeans, con el índice de Rand ajustado calculado en el navegador.",
      "Mapa en Leaflet, explorador de embeddings (t-SNE) y simulador «¿Qué pasaría si…?» que consulta el modelo a través de FastAPI."
    ],
    "role": "",
    "highlights": [
      "Modelé los 83 distritos de La Libertad como un grafo y obtuve embeddings por distrito con GraphSAGE (PyTorch Geometric).",
      "Comparé comunidades de Louvain y GraphSAGE + KMeans en un mapa Leaflet con simulador de escenarios servido por FastAPI."
    ]
  },
  {
    "id": "deconsta",
    "name": "Deconsta",
    "team": true,
    "repo": "https://github.com/andr2116d/Deconsta",
    "demo": "",
    "stack": [
      "Vue 3",
      "TypeScript",
      "Pinia",
      "Tailwind CSS",
      "FastAPI",
      "PostgreSQL",
      "Redis",
      "Celery",
      "PaddleOCR",
      "Claude API"
    ],
    "img": "../../src/assets/projects/deconsta.webp",
    "kind": "Producto · Automatización con IA",
    "tagline": "Pagos delegados, sin perder el control.",
    "summary": "Plataforma para delegar el pago de deudas a un equipo sin perder el control: cada deuda con su documento, cada pago con su voucher y cada decisión registrada.",
    "problem": "En una familia, un consultorio o una empresa pequeña, los pagos del día a día se delegan, y el control termina repartido entre mensajes, capturas de vouchers y hojas de cálculo.",
    "approach": [
      "Roles de gerencia y asistencia con reglas de autorización (límite en soles y titulares autorizados), calendario de vencimientos e historial auditable.",
      "Análisis de documentos en tres capas independientes: inspección del archivo, lectura con PaddleOCR y revisión estructurada con Claude. Ninguna decide sola.",
      "Backend en FastAPI con arquitectura hexagonal, workers de Celery sobre Redis y notificaciones en tiempo real por SSE."
    ],
    "role": "Proyecto de tres integrantes. Soy autor de la mayoría de los commits del repositorio.",
    "highlights": [
      "Desarrollé en un equipo de tres una plataforma de pagos delegados con roles, reglas de autorización e historial auditable; autor de la mayoría de los commits.",
      "Análisis de documentos en tres capas (inspección, OCR con PaddleOCR y revisión estructurada con Claude) sobre FastAPI, Celery y Redis."
    ]
  },
  {
    "id": "serverless-image-processor",
    "name": "Serverless Image Processor",
    "team": true,
    "repo": "https://github.com/andr2116d/ias-aws-lambda",
    "demo": "",
    "stack": [
      "AWS Lambda",
      "API Gateway",
      "S3",
      "SQS",
      "CloudWatch",
      "Terraform",
      "GitHub Actions",
      "Node.js"
    ],
    "img": "",
    "kind": "Cloud · Proyecto en equipo",
    "tagline": "Un pipeline de imágenes en AWS, descrito como código.",
    "summary": "Procesador de imágenes serverless en AWS con Terraform en tres entornos y despliegue con GitHub Actions.",
    "problem": "Procesar imágenes de forma asíncrona exige coordinar almacenamiento, colas y cómputo, con despliegues reproducibles y seguros en varios entornos.",
    "approach": [
      "Carga mediante API Gateway, almacenamiento en S3 y recorte circular en una Lambda disparada por SQS, con cola de mensajes fallidos y alarma en CloudWatch.",
      "Infraestructura en módulos de Terraform para dev, qa y prod, con estado remoto por entorno.",
      "Pipeline en GitHub Actions con autenticación OIDC, sin access keys guardadas en el repositorio."
    ],
    "role": "Mi responsabilidad documentada: bootstrap (estado remoto, OIDC y roles de despliegue), pipeline, módulo de red y entornos de QA y producción.",
    "highlights": [
      "Responsable del bootstrap (estado remoto, OIDC), el pipeline de GitHub Actions, la red y los entornos de QA y producción de un procesador serverless (API Gateway, Lambda, S3, SQS) en un equipo de cinco."
    ]
  },
  {
    "id": "la-previa",
    "name": "La Previa",
    "team": true,
    "repo": "https://github.com/andr2116d/canchas-reservas",
    "demo": "https://canchas-reservas.vercel.app/",
    "stack": [
      "Next.js",
      "TypeScript",
      "Tailwind CSS",
      "TanStack Query",
      "NestJS",
      "Prisma",
      "PostgreSQL",
      "Docker"
    ],
    "img": "../../src/assets/projects/la-previa.png",
    "kind": "Producto · Proyecto en equipo",
    "tagline": "Reservas de canchas, sin complicaciones.",
    "summary": "Sistema web de reservas y gestión de canchas de fútbol 5 y 7, desarrollado en equipo con Next.js, NestJS, Prisma y PostgreSQL.",
    "problem": "Reservar una cancha conecta a jugadores, recepción y administración, y cada rol necesita ver y gestionar los turnos de una forma distinta.",
    "approach": [
      "Frontend en Next.js con Tailwind CSS y TanStack Query; backend en NestJS con Prisma y PostgreSQL.",
      "Roles de administrador, recepcionista y jugador, con datos de demostración para probar cada flujo.",
      "Trabajo por sprints, con una rama por integrante, CI y pull requests hacia la rama dev."
    ],
    "role": "Según el flujo de trabajo documentado, apruebo los pull requests del equipo hacia dev. También soy autor de la mayoría de los commits del repositorio.",
    "highlights": [
      "Aprobé los pull requests del equipo y fui autor de la mayoría de los commits de un sistema de reservas con roles de administrador, recepción y jugador."
    ]
  }
];
