/**
 * ============================================================
 *  CONTEÚDO EDITÁVEL — edite apenas este arquivo para mudar
 *  as garagens (templos), as mensagens da AURA e o CTA final.
 * ============================================================
 */

export interface Station {
  id: string;
  title: string;
  text: string;
  /** Imagem do painel do templo. */
  imageUrl: string;
  cta?: { label: string; href: string };
  /** Posição [x, z] na ilha (ilha tem raio ~100, centro = templo). */
  position: [number, number];
  /** Frase que a AURA fala quando este templo abre. */
  aura: string;
  /** Cor de fallback caso a imagem não carregue. */
  gradient: string;
}

export interface AuraMessages {
  welcome: string;
  hints: string[];
  jumps: string[];
  bigJumps: string[];
  drifts: string[];
  crashes: string[];
  boost: string[];
  water: string[];
  parked: string;
  reset: string;
  allDone: string;
}

export interface GameContent {
  title: string;
  stations: Station[];
  start: { position: [number, number]; yaw: number };
  aura: AuraMessages;
  finalCta: { label: string; href: string };
}

export const stations: Station[] = [
  {
    "id": "servicos",
    "title": "Websites & Experiências",
    "text": "Criamos websites autorais, responsivos e interativos que traduzem a identidade da sua marca. De landing pages a experiências imersivas, unimos design, estratégia e código criativo.",
    "imageUrl": "./assets/temple-design.webp",
    "position": [
      55,
      40
    ],
    "aura": "Bem-vindo ao Templo do Design! Aqui, cada pixel tem um propósito.",
    "gradient": "linear-gradient(135deg,#171020,#763AFF)"
  },
  {
    "id": "sobre",
    "title": "IA & Automação",
    "text": "Assistentes digitais, integrações e automações para simplificar tarefas, conectar ferramentas e melhorar a experiência de atendimento.",
    "imageUrl": "./assets/temple-intelligence.webp",
    "position": [
      74,
      2
    ],
    "aura": "Este é o Templo da Inteligência. Aqui, tecnologia e criatividade trabalham juntas.",
    "gradient": "linear-gradient(135deg,#171020,#763AFF)"
  },
  {
    "id": "portfolio",
    "title": "Creative Media",
    "text": "Transformamos ideias em imagens, campanhas, vídeos e motion design. Produção visual com direção artística e identidade própria.",
    "imageUrl": "./assets/temple-creation.webp",
    "position": [
      18,
      -70
    ],
    "aura": "No Templo da Criação, a imaginação é o ponto de partida.",
    "gradient": "linear-gradient(135deg,#171020,#763AFF)"
  },
  {
    "id": "processo",
    "title": "Desenvolvimento sob medida",
    "text": "Construímos aplicações web, sistemas personalizados, interfaces interativas e experiências gamificadas para desafios específicos.",
    "imageUrl": "./assets/temple-engineering.webp",
    "position": [
      -56,
      -50
    ],
    "aura": "Você sabia? Este próprio jogo é uma demonstração do que podemos construir.",
    "gradient": "linear-gradient(135deg,#171020,#763AFF)"
  },
  {
    "id": "depoimentos",
    "title": "Beyond Human",
    "text": "Criamos humanos digitais, personagens originais e mascotes virtuais para campanhas, narrativas e novas experiências de marca.",
    "imageUrl": "./assets/temple-life.webp",
    "position": [
      -74,
      16
    ],
    "aura": "Eu também nasci da criatividade deste estúdio. Imagine quem podemos criar para sua marca!",
    "gradient": "linear-gradient(135deg,#171020,#763AFF)"
  },
  {
    "id": "contato",
    "title": "Seu próximo projeto",
    "text": "Sua ideia pode ser o começo de uma experiência extraordinária. Unimos estratégia, design e tecnologia para desenvolver soluções com identidade própria.",
    "imageUrl": "./assets/temple-possibilities.webp",
    "position": [
      -30,
      70
    ],
    "aura": "Você chegou ao Templo das Possibilidades. Que tal criarmos o seu universo?",
    "gradient": "linear-gradient(135deg,#171020,#763AFF)"
  }
];

export const auraMessages: AuraMessages = {
  welcome:
    'Olá, eu sou a AURA! Dirija com WASD ou as setas, derrape com Espaço e acelere com Shift. Estacione nos templos para explorar.',
  hints: [
    'Explore a ilha! A seta violeta aparece perto de um templo ainda não descoberto.',
    'Segure Espaço numa curva para derrapar e deixar marcas neon.',
    'As rampas da ilha lançam você bem alto. Experimente!',
    'Bateu? Sem estresse: aperte R para voltar ao início.',
    'Cones e colunas podem ser derrubados. Vá sem medo.',
    'O turbo (Shift) é ótimo nas retas… e antes das rampas.',
  ],
  jumps: ['Boa manobra!', 'Que salto limpo!', 'Pousou suave. Impressionante.', 'Isso foi olímpico!'],
  bigJumps: ['ISSO sim é voar!', 'Salto digno dos deuses!', 'Inacreditável! Você nem precisa de asas.'],
  drifts: ['Boa manobra!', 'Derrapagem elegante!', 'Que drift!', 'Marcas neon por todo lado.'],
  crashes: ['Ei, cuidado com a arquitetura!', 'Ufa, a carroceria aguenta.', 'Tente desviar das casas da próxima vez.', 'Ops! A ilha é resistente, o carro nem tanto.'],
  boost: ['Turbo ativado!', 'Sinta o vento!'],
  water: ['Ploft! Água é para os peixes.', 'Encharcado! Pise fundo para sair.'],
  parked: 'Estacione com calma dentro do círculo para abrir o templo.',
  reset: 'De volta ao ponto de partida.',
  allDone: 'Você conquistou o título simbólico Master of Olympus. Sua jornada criativa começa agora!' ,
};

export const defaultContent: GameContent = {
  title: 'Olympus Lab',
  stations,
  start: { position: [0, 62], yaw: Math.PI },
  aura: auraMessages,
  finalCta: { label: 'Vamos conversar', href: '#contato' },
};

/** Accepts either a bare station list or a full content object. */
export function resolveContent(c: Station[] | GameContent | undefined): GameContent {
  if (!c) return defaultContent;
  if (Array.isArray(c)) {
    return {
      ...defaultContent,
      stations: c,
      start: { ...defaultContent.start },
      aura: { ...auraMessages },
    };
  }
  return { ...defaultContent, ...c, aura: { ...auraMessages, ...(c.aura ?? {}) } };
}
