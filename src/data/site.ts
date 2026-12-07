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
    "slug": "evangelho-da-paz",
    "year": "2026",
    "name": "Evangelho da Paz",
    "kind": "autoral",
    "category": {
      "pt": "Plataforma web comunitária",
      "en": "Community web platform"
    },
    "summary": {
      "pt": "Central digital da igreja com conteúdo comunitário, banco de dados e área de login.",
      "en": "A church digital hub with community content, a database and a login area."
    },
    "challenge": {
      "pt": "Centralizar informações e facilitar o acesso da comunidade a conteúdos e atividades.",
      "en": "Centralize information and make community content and activities easier to access."
    },
    "concept": {
      "pt": "Uma plataforma acolhedora que reúne comunicação institucional e recursos de sistema.",
      "en": "A welcoming platform combining institutional communication and application features."
    },
    "direction": {
      "pt": "Legibilidade, acessibilidade e navegação responsiva.",
      "en": "Readability, accessibility and responsive navigation."
    },
    "technologies": [
      "React",
      "Database",
      "Authentication",
      "Responsive Design"
    ],
    "hero": "/assets/projects/evangelho-da-paz.jpg",
    "palette": [
      "#D7C0EF",
      "#08080B",
      "#F4F3F0"
    ],
    "link": null,
    "badges": {
      "pt": [
        "Full-stack",
        "Autenticação",
        "Comunidade"
      ],
      "en": [
        "Full-stack",
        "Authentication",
        "Community"
      ]
    }
  },
  {
    "slug": "ligaboi-advocacia",
    "year": "2026",
    "name": "Ligaboi Advocacia",
    "kind": "autoral",
    "category": {
      "pt": "Landing page jurídica",
      "en": "Legal landing page"
    },
    "summary": {
      "pt": "Landing page profissional para apresentar serviços jurídicos e facilitar o contato.",
      "en": "A professional landing page presenting legal services and facilitating contact."
    },
    "challenge": {
      "pt": "Comunicar credibilidade e especialidades com clareza.",
      "en": "Communicate credibility and areas of practice clearly."
    },
    "concept": {
      "pt": "Uma experiência objetiva, centrada na apresentação profissional e no contato.",
      "en": "A focused experience centered on professional presentation and contact."
    },
    "direction": {
      "pt": "Hierarquia editorial e comunicação institucional sóbria.",
      "en": "Editorial hierarchy and restrained institutional communication."
    },
    "technologies": [
      "UI/UX",
      "Landing Page",
      "Web Development"
    ],
    "hero": "/assets/projects/ligaboi-advocacia.jpg",
    "palette": [
      "#142033",
      "#C9A46B",
      "#F4F3F0"
    ],
    "link": null,
    "badges": {
      "pt": [
        "Landing page",
        "Advocacia",
        "Design"
      ],
      "en": [
        "Landing page",
        "Legal services",
        "Design"
      ]
    }
  },
  {
    "slug": "roger-miniaturas",
    "year": "2026",
    "name": "Roger Miniaturas",
    "kind": "autoral",
    "category": {
      "pt": "Vitrine comercial digital",
      "en": "Digital product showcase"
    },
    "summary": {
      "pt": "Vitrine digital de miniaturas colecionáveis com catálogo e direcionamento aos canais de venda.",
      "en": "A digital showcase for collectible miniature cars with a catalog and links to sales channels."
    },
    "challenge": {
      "pt": "Valorizar os detalhes dos produtos e facilitar a descoberta de miniaturas.",
      "en": "Highlight product details and make collectibles easier to discover."
    },
    "concept": {
      "pt": "Uma experiência de colecionismo que aproxima catálogo e narrativa visual.",
      "en": "A collecting experience combining catalog browsing and visual storytelling."
    },
    "direction": {
      "pt": "Foco no produto, interatividade e atmosfera automotiva.",
      "en": "Product focus, interactivity and an automotive atmosphere."
    },
    "technologies": [
      "Web Development",
      "Catalog UX",
      "Interactive UI"
    ],
    "hero": "/assets/projects/roger-miniatures.jpg",
    "palette": [
      "#D900EC",
      "#08080B",
      "#F4F3F0"
    ],
    "link": null,
    "badges": {
      "pt": [
        "Catálogo",
        "Vitrine digital",
        "Interatividade"
      ],
      "en": [
        "Catalog",
        "Digital showcase",
        "Interactivity"
      ]
    }
  },
  {
    "slug": "lks-developer-portfolio",
    "year": "2026",
    "name": "LKS — Developer Portfolio",
    "kind": "autoral",
    "category": {
      "pt": "Portfólio de desenvolvimento criativo",
      "en": "Creative development portfolio"
    },
    "summary": {
      "pt": "Portfólio autoral que combina código, vídeo e experiências visuais imersivas.",
      "en": "An original portfolio combining code, video and immersive visual experiences."
    },
    "challenge": {
      "pt": "Demonstrar competências técnicas e criativas por meio da própria experiência de navegação.",
      "en": "Demonstrate technical and creative skills through the browsing experience itself."
    },
    "concept": {
      "pt": "Uma apresentação audiovisual construída com tecnologias web nativas.",
      "en": "An audiovisual presentation built with native web technologies."
    },
    "direction": {
      "pt": "Narrativa cinematográfica, movimento e identidade tecnológica.",
      "en": "Cinematic storytelling, motion and technological identity."
    },
    "technologies": [
      "HTML",
      "CSS",
      "JavaScript",
      "Video Integration"
    ],
    "hero": "/assets/projects/lks-portfolio.jpg",
    "palette": [
      "#020817",
      "#2563EB",
      "#F4F3F0"
    ],
    "link": null,
    "badges": {
      "pt": [
        "Código criativo",
        "Motion",
        "Portfólio"
      ],
      "en": [
        "Creative coding",
        "Motion",
        "Portfolio"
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

