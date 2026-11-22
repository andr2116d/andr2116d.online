import type { Localized } from "@/shared/i18n/config";

/** Copy for the home tour. Project, stack and education copy live with their features. */
export const worldCopy = {
  es: {
    intro: {
      status: "Abierto a prácticas y proyectos",
      lead: "Desarrollo backend y frontend en Trujillo, Perú.",
      body: "Estudio Ingeniería Química en la UNT e Ingeniería de Sistemas e IA en la UPAO. Una me enseña cómo funcionan los procesos; la otra, a automatizarlos.",
      worksWith: "Trabajo con",
      projects: "Ver proyectos",
      cv: "Descargar CV",
      hint: "Esta ciudad es el mapa de lo que he construido. Toca un lugar o baja para recorrerla.",
      scroll: "Baja para recorrer la ciudad",
    },
    projects: {
      title: "Proyectos",
      intro: "Como en Chan Chan, cada proyecto levanta su propia ciudadela.",
      citadel: "Ciudadela",
      team: "en equipo",
      demo: "Abrir demo",
      code: "Ver código",
      caseStudy: "Leer el caso completo",
      screenshot: (name: string) => `Captura de ${name}`,
      underway: {
        tab: "En obra",
        kicker: "En obra, ahora mismo",
        subtitle: "Asistente personal self-hosted, en Go",
        body: "Un agente LLM con tareas asíncronas sobre NATS JetStream, herramientas MCP y una interfaz de terminal.",
        note: "Este recinto siempre muestra el repositorio en el que estoy trabajando: la grúa sigue levantando muros.",
      },
    },
    stack: {
      plantNote:
        "Cruzando la Panamericana está la planta concentradora: la mina, la chancadora, la zaranda, las celdas de flotación y el espesador, el proceso que estudio en Química.",
    },
    control: {
      title: "Sala de control",
      intro:
        "Aquí se juntan las dos carreras. La línea punteada lleva las señales de la planta hasta el barrio de servidores, donde un modelo decide cuánto reactivo echar.",
      panel: "Celdas de flotación",
      simulation: "Simulación",
      chartLabel:
        "Recuperación y ley del concentrado según la dosis de xantato",
      dose: "Dosis de xantato",
      recovery: "Recuperación",
      grade: "Ley del concentrado",
      best: "mejor punto",
      auto: "Que decida el modelo",
      note: "Más xantato recupera más mineral, pero ensucia el concentrado. Química para entender la curva, sistemas para medirla y un modelo para encontrar el mejor punto.",
      loop: [
        ["Medir", "sensores de nivel, densidad y ley"],
        ["Guardar", "un historiador de series de tiempo"],
        ["Predecir", "un modelo estima la ley antes del laboratorio"],
        ["Actuar", "el control ajusta la dosis de reactivo"],
      ],
    },
    about: {
      title: "Quién soy",
      me: {
        tab: "Sobre mí",
        kicker: "Nik An, la casa del centro",
        quote:
          "Paso de balances de materia a balanceadores de carga sin cambiar de cuaderno.",
      },
      chem: { tab: "Química", kicker: "Barrio de reactores" },
      systems: { tab: "Sistemas e IA", kicker: "Barrio de servidores" },
      chemBody:
        "De aquí viene mi forma de pensar: todo es un proceso, con lo que entra, lo que se transforma y lo que sale. Lo que sale de los reactores baja por el canal chimú hasta los servidores.",
      systemsBody:
        "De aquí salen las herramientas para automatizar esos procesos. Hoy estudio aprendizaje por refuerzo y redes neuronales sobre grafos.",
      languages: "Idiomas",
      cv: "CV en PDF",
    },
    contact: {
      title: "Hablemos",
      body: "Busco seguir aprendiendo en proyectos reales de backend, frontend, IA o software para la industria química. Si tienes uno, escríbeme.",
      cv: { label: "Currículum", note: "PDF de una página, A4" },
    },
    steps: {
      previous: "Anterior",
      next: "Siguiente",
      of: (n: number, total: number) => `${n} de ${total}`,
    },
    explore: {
      open: "Explorar el mapa",
      back: "Volver al recorrido",
      toolbar: "Controles del mapa",
      zoomIn: "Acercar",
      zoomOut: "Alejar",
      all: "Ver todo",
      goTo: "Ir a un lugar",
      help: "Arrastra para moverte, usa la rueda o pellizca para acercarte y haz doble clic para ampliar. También puedes usar las flechas, + y −.",
      minimap: "Minimapa: toca para ir a ese punto",
      close: "Cerrar ficha",
      inTour: "Verlo en el recorrido",
      places: "Lugares del mapa",
    },
  },
  en: {
    intro: {
      status: "Open to internships and projects",
      lead: "Backend and frontend developer in Trujillo, Peru.",
      body: "I study Chemical Engineering at UNT and Systems Engineering & AI at UPAO. One teaches me how processes work; the other, how to automate them.",
      worksWith: "I work with",
      projects: "See projects",
      cv: "Download résumé",
      hint: "This city is a map of what I have built. Tap a place or scroll to walk through it.",
      scroll: "Scroll to walk the city",
    },
    projects: {
      title: "Projects",
      intro: "As in Chan Chan, every project raises its own citadel.",
      citadel: "Citadel",
      team: "team project",
      demo: "Open demo",
      code: "View code",
      caseStudy: "Read the full case study",
      screenshot: (name: string) => `Screenshot of ${name}`,
      underway: {
        tab: "Underway",
        kicker: "Under construction right now",
        subtitle: "A self-hosted personal assistant, in Go",
        body: "An LLM agent with asynchronous tasks on NATS JetStream, MCP tools and a terminal interface.",
        note: "This compound always shows the repository I am working on: the crane keeps raising walls.",
      },
    },
    stack: {
      plantNote:
        "Across the Pan-American Highway stands the concentrator plant: the mine, the crusher, the screen, the flotation cells and the thickener, the process I study in Chemical Engineering.",
    },
    control: {
      title: "Control room",
      intro:
        "This is where both degrees meet. The dotted line carries the plant’s signals to the server quarter, where a model decides how much reagent to add.",
      panel: "Flotation cells",
      simulation: "Simulation",
      chartLabel: "Recovery and concentrate grade by xanthate dosage",
      dose: "Xanthate dosage",
      recovery: "Recovery",
      grade: "Concentrate grade",
      best: "best point",
      auto: "Let the model decide",
      note: "More xanthate recovers more mineral but dirties the concentrate. Chemistry to understand the curve, systems to measure it and a model to find the best point.",
      loop: [
        ["Measure", "level, density and grade sensors"],
        ["Store", "a time-series historian"],
        ["Predict", "a model estimates grade before the lab does"],
        ["Act", "the controller adjusts the reagent dosage"],
      ],
    },
    about: {
      title: "About me",
      me: {
        tab: "About me",
        kicker: "Nik An, the central house",
        quote:
          "I go from mass balances to load balancers without changing notebooks.",
      },
      chem: { tab: "Chemistry", kicker: "Reactor quarter" },
      systems: { tab: "Systems & AI", kicker: "Server quarter" },
      chemBody:
        "This is where my way of thinking comes from: everything is a process, with what goes in, what is transformed and what comes out. Whatever leaves the reactors flows down the Chimú canal to the servers.",
      systemsBody:
        "This is where the tools to automate those processes come from. I am currently studying reinforcement learning and graph neural networks.",
      languages: "Languages",
      cv: "Résumé (PDF)",
    },
    contact: {
      title: "Let’s talk",
      body: "I want to keep learning on real backend, frontend, AI or chemical-industry software projects. If you have one, write to me.",
      cv: { label: "Résumé", note: "One-page PDF, A4" },
    },
    steps: {
      previous: "Previous",
      next: "Next",
      of: (n: number, total: number) => `${n} of ${total}`,
    },
    explore: {
      open: "Explore the map",
      back: "Back to the tour",
      toolbar: "Map controls",
      zoomIn: "Zoom in",
      zoomOut: "Zoom out",
      all: "Show all",
      goTo: "Go to a place",
      help: "Drag to move, use the wheel or pinch to zoom and double-click to zoom in. Arrow keys, + and − work too.",
      minimap: "Minimap: tap to go to that point",
      close: "Close card",
      inTour: "See it in the tour",
      places: "Places on the map",
    },
  },
};

/** Markers on the map: caption and name, by place id (project slugs are added from content). */
export const placeCopy = {
  obra: {
    es: { cap: "En obra", name: "doggie-assistant" },
    en: { cap: "Underway", name: "doggie-assistant" },
  },
  "d-ciudad": {
    es: { cap: "Las ciudadelas", name: "Proyectos" },
    en: { cap: "The citadels", name: "Projects" },
  },
  "d-planta": {
    es: { cap: "La planta", name: "Stack" },
    en: { cap: "The plant", name: "Stack" },
  },
  "d-sala": {
    es: { cap: "Sala de control", name: "IA y procesos" },
    en: { cap: "Control room", name: "AI & processes" },
  },
  "d-quimica": {
    es: { cap: "Reactores", name: "Ingeniería Química" },
    en: { cap: "Reactors", name: "Chemical Engineering" },
  },
  "d-sistemas": {
    es: { cap: "Servidores", name: "Sistemas e IA" },
    en: { cap: "Servers", name: "Systems & AI" },
  },
  "d-nikan": {
    es: { cap: "Nik An", name: "Sobre mí" },
    en: { cap: "Nik An", name: "About me" },
  },
  "d-mina": {
    es: { cap: "La mina", name: "De dónde sale todo" },
    en: { cap: "The mine", name: "Where it all starts" },
  },
} satisfies Record<string, Localized<{ cap: string; name: string }>>;

/** The underway project, shown beside the six citadels. */
export const underway = {
  name: "doggie-assistant",
  repository: "https://github.com/andr2116d/doggie-assistant",
  stack: ["Go", "NATS JetStream", "MCP", "TUI"],
};
