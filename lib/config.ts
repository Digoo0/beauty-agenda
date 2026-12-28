const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || '';

/** Prefixa caminhos de /public com o basePath (necessário no GitHub Pages). */
export const asset = (path?: string) =>
  !path ? undefined : /^https?:\/\//.test(path) ? path : `${BASE_PATH}${path}`;

export const STUDIO = {
  name: process.env.NEXT_PUBLIC_STUDIO_NAME || 'Muza Beauty Studio',
  tagline: 'Sobrancelhas & Cílios',
  whatsapp: (process.env.NEXT_PUBLIC_STUDIO_WHATSAPP || '5521971231552').replace(/\D/g, ''),
  instagram: (process.env.NEXT_PUBLIC_STUDIO_INSTAGRAM || '').replace('@', ''),
  address: process.env.NEXT_PUBLIC_STUDIO_ADDRESS || '',
  email: process.env.NEXT_PUBLIC_STUDIO_EMAIL || '',
  hoursLabel: 'Todos os dias',
};

/**
 * Regras da agenda. Mantenha em sincronia com supabase/migrations/20261228022354_init.sql
 * (o banco é a fonte da verdade e rejeita qualquer agendamento inválido).
 */
export const SCHEDULE = {
  openMinutes: 10 * 60, // 10:00
  closeMinutes: 20 * 60, // 20:00
  bufferMinutes: 20, // intervalo obrigatório entre atendimentos
  stepMinutes: 30, // grade base de horários oferecidos
  maxDaysAhead: 60, // janela de agendamento
  timeZone: 'America/Sao_Paulo',
};

// ---------------------------------------------------------------------------
// Conteúdo da landing — edite à vontade.
// Imagens: coloque os arquivos em /public/images e informe o caminho
// (ex.: '/images/hero.jpg'). Sem imagem, a seção usa um fundo decorativo.
// ---------------------------------------------------------------------------

export const IMAGES = {
  hero: '/gallery/brow-lamination-1.jpg', // foto do topo (vertical fica melhor no arco)
  about: '/gallery/brow-lamination-2.jpg', // foto do espaço / da profissional / de um trabalho
  offer: '', // foto para a faixa de chamada (fundo transparente fica ótimo)
};

export const HERO = {
  script: 'Olhar marcante, beleza natural',
  titleLines: ['Beleza que', 'revela o seu'],
  titleAccent: 'olhar',
  text: 'Design de sobrancelhas, brow lamination e lash lifting com técnica, delicadeza e atenção a cada detalhe.',
};

export const HIGHLIGHTS: { icon: 'sparkle' | 'leaf' | 'shield' | 'heart'; title: string; text: string }[] = [
  { icon: 'sparkle', title: 'Técnicas atualizadas', text: 'Resultados naturais' },
  { icon: 'leaf', title: 'Produtos de qualidade', text: 'Seguros para a pele' },
  { icon: 'shield', title: 'Higiene em 1º lugar', text: 'Material esterilizado' },
  { icon: 'heart', title: 'Atendimento exclusivo', text: 'Pensado para você' },
];

/**
 * Descrição e foto de cada serviço, pelo nome cadastrado no Supabase.
 * `image` aceita um arquivo de /public (ex.: '/gallery/foto.jpg') ou uma URL completa.
 * `position` ajusta o enquadramento (CSS object-position, ex.: '50% 20%' = mostra mais o topo).
 */
export const SERVICE_INFO: Record<string, { description: string; image?: string; position?: string }> = {
  'Brow Lamination': {
    description: 'Fios alinhados, com volume e definição por semanas.',
    image: '/gallery/brow-lamination-3.jpg',
  },
  'Lash Lifting': {
    description: 'Curvatura e alongamento dos seus cílios naturais.',
    image: '/gallery/lash-lifting.jpg', // antes e depois
  },
  'Design de Sobrancelhas (sem henna)': {
    description: 'Desenho sob medida para a harmonia do seu rosto.',
    image: '/gallery/sem-henna.jpg',
    position: '50% 100%', // mostra a metade de baixo (depois)
  },
  'Design + Henna': {
    description: 'Design personalizado com henna para preencher falhas.',
    image: '/gallery/henna.jpg',
    position: '50% 85%', // foca na sobrancelha de baixo
  },
};

export const ABOUT = {
  title: ['Onde a beleza', 'encontra o cuidado'],
  text: `No ${STUDIO.name}, cada atendimento começa ouvindo você. Nosso objetivo é realçar seus traços com naturalidade, em um ambiente acolhedor e sem pressa.`,
  bullets: [
    'Atendimento individual e com hora marcada',
    'Técnicas modernas e resultado natural',
    'Intervalo entre clientes: zero espera',
    'Ambiente higienizado e confortável',
  ],
};

export const OFFER = {
  eyebrow: 'Agendamento online',
  title: 'Seu horário em menos de 1 minuto',
  subtitle: 'Escolha o serviço, o dia e pronto.',
};

/**
 * Depoimentos REAIS de clientes (com autorização). A seção só aparece quando
 * houver itens aqui. Ex.: { name: 'Ana P.', text: 'Amei o resultado!', rating: 5 }
 */
export const TESTIMONIALS: { name: string; text: string; rating: number }[] = [];

/**
 * Portfólio. Coloque as fotos em /public/gallery e preencha `src`
 * (ex.: '/gallery/brow-1.jpg'). Sem `src`, um placeholder elegante é exibido.
 */
export const GALLERY: { src?: string; title: string }[] = [
  { src: '/gallery/brow-lamination-2.jpg', title: 'Brow Lamination' },
];
