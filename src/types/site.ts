import type {
  AssistantTopic,
  BuilderOption,
  ContactConfig,
  Language,
  NavItem,
  ProcessStep,
  Project,
  Service,
} from "../types/site";

export const contactConfig: ContactConfig = {
  email: "aiwebstudio@hotmail.com",
  whatsapp: "5511961608885",
  instagram: null,
  linkedin: null,
  youtube: null,
};

export const navItems: NavItem[] = [
  { id: "hero", label: { pt: "Início", en: "Home" } },
  { id: "studio", label: { pt: "Sobre", en: "About" } },
  { id: "solutions", label: { pt: "Serviços", en: "Services" } },
  { id: "projects", label: { pt: "Portfólio", en: "Portfolio" } },
];

export const editorialKeywords = {
  pt: ["Estratégia", "Design", "Desenvolvimento", "Inteligência", "Experiência"],
  en: ["Strategy", "Design", "Development", "Intelligence", "Experience"],
};

export const services: Service[] = [
  {
    id: "websites",
    number: "01",
    title: { pt: "Websites & Experiências", en: "Websites & Experiences" },
    description: {
      pt: "Criamos websites institucionais, landing pages, portfólios e experiências digitais personalizadas, unindo identidade visual, performance e desenvolvimento criativo.",
      en: "We create institutional websites, landing pages, portfolios and custom digital experiences combining identity, performance and creative development.",
    },
    specialties: {
      pt: ["Websites institucionais", "Landing pages", "Portfólios", "Redesign", "Experiências interativas", "SEO técnico", "Desenvolvimento responsivo"],
      en: ["Institutional websites", "Landing pages", "Portfolios", "Redesign", "Interactive experiences", "Technical SEO", "Responsive development"],
    },
    accent: "#763AFF",
  },
  {
    id: "ai-automation",
    number: "02",
    title: { pt: "IA & Automação", en: "AI & Automation" },
    description: {
      pt: "Integramos inteligência artificial e automações para simplificar processos, melhorar experiências e criar novas possibilidades para empresas.",
      en: "We integrate artificial intelligence and automations to simplify processes, improve experiences and unlock new business possibilities.",
    },
    specialties: {
      pt: ["Assistentes inteligentes", "Chatbots", "Integrações", "Automação de processos", "Fluxos de trabalho", "APIs", "IA generativa"],
      en: ["Intelligent assistants", "Chatbots", "Integrations", "Process automation", "Workflows", "APIs", "Generative AI"],
    },
    accent: "#A83DE0",
  },
  {
    id: "creative-media",
    number: "03",
    title: { pt: "Creative Media", en: "Creative Media" },
    description: {
      pt: "Desenvolvemos conteúdos visuais e experiências criativas que fortalecem a identidade das marcas e ampliam seu impacto digital.",
      en: "We develop visual content and creative experiences that strengthen brand identity and expand digital impact.",
    },
    specialties: {
      pt: ["Direção artística", "Motion design", "Vídeos", "Assets digitais", "Personagens virtuais", "Conteúdo visual", "Produção com IA"],
      en: ["Art direction", "Motion design", "Videos", "Digital assets", "Virtual characters", "Visual content", "AI-assisted production"],
    },
    accent: "#D900EC",
  },
  {
    id: "custom-dev",
    number: "04",
    title: { pt: "Desenvolvimento Sob Medida", en: "Custom Development" },
    description: {
      pt: "Criamos soluções digitais personalizadas para desafios que exigem mais do que ferramentas convencionais.",
      en: "We build custom digital solutions for challenges that require more than conventional tools.",
    },
    specialties: {
      pt: ["Aplicações web", "Interfaces interativas", "Integrações personalizadas", "Ferramentas digitais", "Prototipagem", "Desenvolvimento criativo"],
      en: ["Web applications", "Interactive interfaces", "Custom integrations", "Digital tools", "Prototyping", "Creative development"],
    },
    accent: "#D7C0EF",
  },
];

export const projects: Project[] = [
  {
    "slug": "roger-miniaturas",
    "year": "2026",
    "name": "Rogers Miniaturas",
    "kind": "autoral",
    "category": {
      "pt": "Vitrine comercial interativa",
      "en": "Interactive commerce showcase"
    },
    "summary": {
      "pt": "Uma vitrine digital inspirada no automobilismo, que transforma a descoberta de miniaturas colecionáveis em uma experiência interativa. Seletor animado de veículos, catálogo com filtros, galerias e blog conectam o universo do colecionismo aos canais comerciais da marca.",
      "en": "An automotive-inspired digital showcase that turns collectible discovery into an interactive experience. An animated vehicle selector, filterable catalog, galleries and blog connect collectors with the brand and its sales channels."
    },
    "challenge": {
      "pt": "Valorizar os detalhes das miniaturas e tornar a exploração do catálogo envolvente, sem exigir checkout próprio.",
      "en": "Highlight miniature details and make catalog exploration engaging without requiring an integrated checkout."
    },
    "concept": {
      "pt": "Uma vitrine com seleção animada de veículos, filtros por escala, galerias e conteúdo editorial. O catálogo da prévia é demonstrativo, sem estoque confirmado.",
      "en": "A showcase with animated vehicle selection, scale filters, galleries and editorial content. The preview catalog is illustrative, with no confirmed inventory."
    },
    "direction": {
      "pt": "Vermelho intenso, grafite e linguagem visual automobilística, com animações GSAP e navegação responsiva.",
      "en": "Intense red, graphite and automotive visual language, with GSAP animations and responsive navigation."
    },
    "technologies": [
      "React",
      "TypeScript",
      "Vite",
      "Tailwind CSS",
      "GSAP"
    ],
    "hero": "/assets/projects/roger-miniatures.jpg",
    "palette": [
      "#B91C1C",
      "#141416",
      "#F4F3F0"
    ],
    "link": "https://lksolucoestec.github.io/rogersminiatura/",
    "badges": {
      "pt": [
        "Catálogo interativo",
        "Animações GSAP",
        "Creative Commerce"
      ],
      "en": [
        "Interactive catalog",
        "GSAP animations",
        "Creative Commerce"
      ]
    }
  },
  {
    "slug": "evangelho-da-paz",
    "year": "2026",
    "name": "Evangelho da Paz",
    "kind": "autoral",
    "category": {
      "pt": "Plataforma comunitária e administrativa",
      "en": "Community and administration platform"
    },
    "summary": {
      "pt": "Uma plataforma que aproxima a igreja de sua comunidade, reunindo estudos bíblicos, mensagens, agenda, galerias e contribuições via Pix. O projeto inclui uma central administrativa local com autenticação, gerenciamento de conteúdos e banco de dados SQLite.",
      "en": "A platform connecting the church with its community through Bible studies, messages, schedules, galleries and Pix contributions. The project includes a local administration hub with authentication, content management and a SQLite database."
    },
    "challenge": {
      "pt": "Centralizar a comunicação comunitária e simplificar a gestão de conteúdos pela liderança da igreja.",
      "en": "Centralize community communication and simplify content management for church leadership."
    },
    "concept": {
      "pt": "Site público e central administrativa local com usuários autorizados, publicações, eventos, álbuns, backup e exportação. A distribuição Windows e a sincronização automática com o site ainda requerem validação.",
      "en": "A public website and local administration hub with authorized users, publications, events, albums, backup and export. Windows distribution and automatic website synchronization still require validation."
    },
    "direction": {
      "pt": "Azul-marinho, dourado e branco, com foco em acolhimento, legibilidade e navegação para diferentes idades.",
      "en": "Navy, gold and white, emphasizing warmth, readability and navigation for different age groups."
    },
    "technologies": [
      "React",
      "TypeScript",
      "Vite",
      "Tailwind CSS",
      "Node.js",
      "Express",
      "SQLite"
    ],
    "hero": "/assets/projects/evangelho-da-paz.jpg",
    "palette": [
      "#102A49",
      "#D8B365",
      "#FFFFFF"
    ],
    "link": "https://www.evangelhodapaz.com.br/",
    "badges": {
      "pt": [
        "Full-stack",
        "Gestão de conteúdo",
        "Autenticação"
      ],
      "en": [
        "Full-stack",
        "Content management",
        "Authentication"
      ]
    }
  },
  {
    "slug": "ligaboi-advocacia",
    "year": "2026",
    "name": "Dr. Julio Ligaboi — Advocacia",
    "kind": "autoral",
    "category": {
      "pt": "Presença digital jurídica",
      "en": "Legal digital presence"
    },
    "summary": {
      "pt": "Uma landing page para o escritório especializado em Direito Tributário, Cível e Empresarial. Combina direção artística sofisticada, introdução cinematográfica, cards 3D e canais de atendimento integrados para comunicar autoridade e facilitar o contato.",
      "en": "A landing page for a law firm focused on tax, civil and business law. Sophisticated art direction, a cinematic introduction, 3D cards and integrated contact channels communicate authority and facilitate inquiries."
    },
    "challenge": {
      "pt": "Apresentar as áreas de atuação com clareza e criar uma jornada objetiva até os canais de atendimento.",
      "en": "Present practice areas clearly and create a focused journey toward contact channels."
    },
    "concept": {
      "pt": "Introdução Typewriter, cards com rotação 3D e parallax, navbar dinâmica, formulário FormSubmit e integração com WhatsApp.",
      "en": "Typewriter introduction, 3D flipping cards and parallax, dynamic navigation, FormSubmit form and WhatsApp integration."
    },
    "direction": {
      "pt": "Identidade Turquoise Tech Luxury, com grafite, azul profundo, acentos turquesa e glassmorphism.",
      "en": "Turquoise Tech Luxury identity with graphite, deep blue, turquoise accents and glassmorphism."
    },
    "technologies": [
      "HTML5",
      "CSS3",
      "JavaScript Vanilla",
      "FormSubmit"
    ],
    "hero": "/assets/projects/ligaboi-advocacia.jpg",
    "palette": [
      "#222830",
      "#00B4D8",
      "#FFFFFF"
    ],
    "link": "https://www.ligaboiadvocacia.com.br/",
    "badges": {
      "pt": [
        "Cards 3D",
        "Glassmorphism",
        "Contato integrado"
      ],
      "en": [
        "3D cards",
        "Glassmorphism",
        "Integrated contact"
      ]
    }
  },
  {
    "slug": "lks-developer-portfolio",
    "year": "2026",
    "name": "LKS — Soluções Tecnológicas",
    "kind": "autoral",
    "category": {
      "pt": "Identidade digital e desenvolvimento criativo",
      "en": "Digital identity and creative development"
    },
    "summary": {
      "pt": "Uma plataforma autoral que une engenharia digital, design brutalista e interações cinéticas. Desenvolvida sem templates, explora código nativo, animações GSAP e galerias magnéticas para apresentar competências, serviços e projetos com identidade própria.",
      "en": "An original platform combining digital engineering, brutalist design and kinetic interactions. Built without templates, it explores native code, GSAP animations and magnetic galleries to showcase skills, services and projects with a distinctive identity."
    },
    "challenge": {
      "pt": "Demonstrar competências técnicas e criativas por meio da própria experiência de navegação.",
      "en": "Demonstrate technical and creative skills through the browsing experience itself."
    },
    "concept": {
      "pt": "Uma landing page corporativa com animações reativas à rolagem, fitas contínuas, cards interativos e adaptação das interações para mobile.",
      "en": "A corporate landing page with scroll-reactive animations, endless marquees, interactive cards and mobile-adapted interactions."
    },
    "direction": {
      "pt": "Dark mode de alto contraste, tipografia expressiva e acentos tecnológicos em azul elétrico.",
      "en": "High-contrast dark mode, expressive typography and electric-blue technological accents."
    },
    "technologies": [
      "HTML5",
      "CSS3",
      "JavaScript Vanilla",
      "GSAP"
    ],
    "hero": "/assets/projects/lks-portfolio.jpg",
    "palette": [
      "#020817",
      "#00C8FF",
      "#F4F3F0"
    ],
    "link": "https://lkssoltech.com.br/",
    "badges": {
      "pt": [
        "Código criativo",
        "Motion design",
        "Projeto autoral"
      ],
      "en": [
        "Creative coding",
        "Motion design",
        "Original project"
      ]
    }
  }
];

export const processSteps: ProcessStep[] = [
  {
    number: "01",
    title: { pt: "Descoberta", en: "Discovery" },
    text: {
      pt: "Entendemos o negócio, o público, os objetivos e os desafios do projeto.",
      en: "We understand the business, audience, goals and challenges behind the project.",
    },
  },
  {
    number: "02",
    title: { pt: "Estratégia", en: "Strategy" },
    text: {
      pt: "Definimos direção criativa, arquitetura da experiência e plano de desenvolvimento.",
      en: "We define creative direction, experience architecture and the development roadmap.",
    },
  },
  {
    number: "03",
    title: { pt: "Criação", en: "Creation" },
    text: {
      pt: "Transformamos estratégia em design, conteúdo, código e interações.",
      en: "We turn strategy into design, content, code and interactions.",
    },
  },
  {
    number: "04",
    title: { pt: "Entrega & Evolução", en: "Delivery & Evolution" },
    text: {
      pt: "Validamos, otimizamos e preparamos a estrutura para evoluir com o negócio.",
      en: "We validate, optimize and prepare the structure to evolve with the business.",
    },
  },
];

export const builderTypes: BuilderOption[] = [
  { value: "website-institucional", label: { pt: "Website institucional", en: "Institutional website" } },
  { value: "landing-page", label: { pt: "Landing page", en: "Landing page" } },
  { value: "redesign", label: { pt: "Redesign", en: "Redesign" } },
  { value: "portfolio", label: { pt: "Portfólio", en: "Portfolio" } },
  { value: "ia-automacao", label: { pt: "IA e automação", en: "AI and automation" } },
  { value: "creative-media", label: { pt: "Creative Media", en: "Creative Media" } },
  { value: "projeto-personalizado", label: { pt: "Projeto personalizado", en: "Custom project" } },
  { value: "explorando", label: { pt: "Ainda estou explorando possibilidades", en: "I am still exploring possibilities" } },
];

export const builderGoals: BuilderOption[] = [
  { value: "marca", label: { pt: "Fortalecer minha marca", en: "Strengthen my brand" } },
  { value: "clientes", label: { pt: "Atrair novos clientes", en: "Attract new clients" } },
  { value: "servicos", label: { pt: "Apresentar produtos ou serviços", en: "Present products or services" } },
  { value: "modernizar", label: { pt: "Modernizar minha presença digital", en: "Modernize my digital presence" } },
  { value: "automatizar", label: { pt: "Automatizar processos", en: "Automate processes" } },
  { value: "diferenciada", label: { pt: "Criar uma experiência diferenciada", en: "Create a differentiated experience" } },
];

export const assistantTopics: AssistantTopic[] = [
  {
    id: "website",
    title: { pt: "Criação de websites", en: "Website creation" },
    prompts: {
      pt: ["Quero apresentar melhor minha empresa", "Preciso de um site mais premium", "Quero melhorar conversão e presença digital"],
      en: ["I want to present my company better", "I need a more premium site", "I want to improve conversion and digital presence"],
    },
  },
  {
    id: "redesign",
    title: { pt: "Redesign", en: "Redesign" },
    prompts: {
      pt: ["Meu site atual parece desatualizado", "Quero reposicionar a marca", "Preciso organizar melhor conteúdo e navegação"],
      en: ["My current site feels outdated", "I want to reposition the brand", "I need to improve content and navigation"],
    },
  },
  {
    id: "automation",
    title: { pt: "Automação e IA", en: "Automation and AI" },
    prompts: {
      pt: ["Quero automatizar atendimento", "Preciso integrar ferramentas", "Busco ganho de eficiência operacional"],
      en: ["I want to automate support", "I need to integrate tools", "I am looking for operational efficiency"],
    },
  },
  {
    id: "media",
    title: { pt: "Creative Media", en: "Creative Media" },
    prompts: {
      pt: ["Quero elevar a direção visual da marca", "Preciso de motion e assets", "Busco uma campanha com linguagem autoral"],
      en: ["I want to elevate the brand art direction", "I need motion and assets", "I am looking for an authorial campaign language"],
    },
  },
  {
    id: "support",
    title: { pt: "Suporte e evolução", en: "Support and evolution" },
    prompts: {
      pt: ["Preciso de manutenção contínua", "Quero evoluir um projeto existente", "Busco acompanhamento técnico confiável"],
      en: ["I need ongoing maintenance", "I want to evolve an existing project", "I need reliable technical follow-up"],
    },
  },
];

export const homeSeo = {
  pt: {
    title: "AIWebStudio — Beyond Ordinary | Creative Technology Studio",
    description:
      "AIWebStudio é um estúdio independente de tecnologia criativa que une design autoral, código criativo e inteligência artificial para criar experiências digitais memoráveis.",
  },
  en: {
    title: "AIWebStudio — Beyond Ordinary | Creative Technology Studio",
    description:
      "AIWebStudio is an independent creative technology studio combining authorial design, creative code and artificial intelligence to craft memorable digital experiences.",
  },
};

export const getProjectBySlug = (slug?: string) => projects.find((project) => project.slug === slug);

export const getLocalizedKind = (kind: Project["kind"], language: Language) => {
  const map = {
    contratado: { pt: "Projeto contratado", en: "Commissioned project" },
    conceito: { pt: "Conceito independente", en: "Independent concept" },
    autoral: { pt: "Projeto autoral", en: "Authorial project" },
  };

  return map[kind][language];
};
