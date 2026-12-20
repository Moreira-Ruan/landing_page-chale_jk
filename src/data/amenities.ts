import type { AmenityCategory, AmenityItem } from '../types/accommodation';

export const AMENITY_CATEGORY_LABELS: Record<AmenityCategory, string> = {
  'bedroom-comfort': 'Quarto e conforto',
  bathroom: 'Banheiro e hidromassagem',
  kitchen: 'Cozinha',
  climate: 'Climatização',
  'internet-entertainment': 'Entretenimento e conectividade',
  outdoor: 'Área externa',
  parking: 'Acesso e estacionamento',
  security: 'Segurança e privacidade',
  services: 'Serviços',
  accessibility: 'Acessibilidade',
};

export const ACCESSIBILITY_INFO = {
  title: 'Informações importantes e acessibilidade',
  description:
    'O chalé possui escadas internas (incluindo o acesso ao mezanino) e o espaço da fogueira é acessado por uma escada a partir do deck, não dispondo de acessibilidade para pessoas com mobilidade reduzida que necessitam de acesso sem degraus. A residência do proprietário fica no mesmo terreno, com acomodação e área de lazer exclusivas dos hóspedes e câmeras externas apenas na entrada e no estacionamento.',
} as const;

/**
 * Catálogo centralizado de comodidades confirmadas do Chalé JK Pirenópolis.
 */
export const AMENITIES: AmenityItem[] = [
  // =========================================================================
  // 8 DESTAQUES PRINCIPAIS DA HOMEPAGE (ordem exata)
  // =========================================================================
  {
    id: 'cama-queen-size',
    name: 'Cama queen size',
    category: 'bedroom-comfort',
    icon: 'BedDouble',
    status: 'confirmed',
    highlight: true,
    order: 1,
  },
  {
    id: 'hidromassagem',
    name: 'Hidromassagem aquecida',
    highlightName: 'Hidromassagem aquecida',
    description:
      'Para duas pessoas, sem restrição de horário e com uma unidade de espuma para banho por diária.',
    category: 'bathroom',
    icon: 'Bath',
    status: 'confirmed',
    highlight: true,
    order: 2,
  },
  {
    id: 'ar-condicionado',
    name: 'Ar-condicionado',
    description: 'Função frio.',
    category: 'bedroom-comfort',
    icon: 'AirVent',
    status: 'confirmed',
    highlight: true,
    order: 3,
  },
  {
    id: 'wifi-alta-velocidade',
    name: 'Wi-Fi de alta velocidade',
    category: 'internet-entertainment',
    icon: 'Wifi',
    status: 'confirmed',
    highlight: true,
    order: 4,
  },
  {
    id: 'cooktop',
    name: 'Cooktop de indução',
    highlightName: 'Cozinha equipada',
    description: 'Duas bocas.',
    category: 'kitchen',
    icon: 'CookingPot',
    status: 'confirmed',
    highlight: true,
    order: 5,
  },
  {
    id: 'rede-suspensa',
    name: 'Rede suspensa',
    category: 'outdoor',
    icon: 'Hammock',
    status: 'confirmed',
    highlight: true,
    order: 6,
  },
  {
    id: 'espaco-fogueira',
    name: 'Espaço para fogueira',
    highlightName: 'Fogueira com lenha inclusa',
    description:
      'Acesso pela escada do deck, com varal de luzes, cadeiras, um kit de lenha por diária e material para acendimento.',
    category: 'outdoor',
    icon: 'FlameKindling',
    status: 'confirmed',
    highlight: true,
    order: 7,
  },
  {
    id: 'estacionamento-privativo',
    name: 'Estacionamento privativo',
    description: 'Descoberto, para até dois veículos.',
    category: 'parking',
    icon: 'CarFront',
    status: 'confirmed',
    highlight: true,
    order: 8,
  },

  // =========================================================================
  // QUARTO E CONFORTO (demais itens)
  // =========================================================================
  {
    id: 'enxoval-cama',
    name: 'Enxoval completo',
    description: 'Quatro travesseiros, cobre-leito e cobertores.',
    category: 'bedroom-comfort',
    icon: 'Sparkles',
    status: 'confirmed',
    highlight: false,
    order: 10,
  },
  {
    id: 'cortinas-blackout',
    name: 'Cortinas blackout',
    category: 'bedroom-comfort',
    icon: 'Sun',
    status: 'confirmed',
    highlight: false,
    order: 11,
  },
  {
    id: 'guarda-roupas',
    name: 'Guarda-roupas',
    category: 'bedroom-comfort',
    icon: 'Home',
    status: 'confirmed',
    highlight: false,
    order: 12,
  },
  {
    id: 'vista-panoramica',
    name: 'Vista panorâmica',
    description: 'Painéis de vidro voltados para a vegetação nativa.',
    category: 'bedroom-comfort',
    icon: 'Trees',
    status: 'confirmed',
    highlight: false,
    order: 13,
  },

  // =========================================================================
  // BANHEIRO E HIDROMASSAGEM (demais itens)
  // =========================================================================
  {
    id: 'chuveiro-eletrico',
    name: 'Chuveiro elétrico',
    category: 'bathroom',
    icon: 'Droplets',
    status: 'confirmed',
    highlight: false,
    order: 20,
  },
  {
    id: 'toalhas-roupoes',
    name: 'Toalhas e roupões',
    description: 'Toalhas de banho e rosto.',
    category: 'bathroom',
    icon: 'Sparkles',
    status: 'confirmed',
    highlight: false,
    order: 21,
  },
  {
    id: 'secador-cabelo',
    name: 'Secador de cabelo',
    category: 'bathroom',
    icon: 'Wind',
    status: 'confirmed',
    highlight: false,
    order: 22,
  },
  {
    id: 'itens-higiene',
    name: 'Itens de higiene',
    description: 'Sabonete, shampoo e condicionador.',
    category: 'bathroom',
    icon: 'Droplets',
    status: 'confirmed',
    highlight: false,
    order: 23,
  },

  // =========================================================================
  // COZINHA (demais itens)
  // =========================================================================
  {
    id: 'eletrodomesticos-cozinha',
    name: 'Eletrodomésticos',
    description: 'Geladeira, micro-ondas, air fryer e sanduicheira.',
    category: 'kitchen',
    icon: 'Refrigerator',
    status: 'confirmed',
    highlight: false,
    order: 30,
  },
  {
    id: 'utensilios-cozinha',
    name: 'Utensílios de cozinha',
    category: 'kitchen',
    icon: 'UtensilsCrossed',
    status: 'confirmed',
    highlight: false,
    order: 31,
  },
  {
    id: 'tacas-abridor',
    name: 'Taças e abridor',
    description: 'Taças de vinho, taças de espumante e abridor de vinho.',
    category: 'kitchen',
    icon: 'Wine',
    status: 'confirmed',
    highlight: false,
    order: 32,
  },
  {
    id: 'itens-basicos-cozinha',
    name: 'Itens básicos',
    description: 'Água mineral, café, açúcar, sal e óleo.',
    category: 'kitchen',
    icon: 'Coffee',
    status: 'confirmed',
    highlight: false,
    order: 33,
  },

  // =========================================================================
  // ENTRETENIMENTO E CONECTIVIDADE (demais itens)
  // =========================================================================
  {
    id: 'smart-tv-75',
    name: 'Smart TV de 75 polegadas',
    description: 'Aplicativos de streaming com uso das contas pessoais dos hóspedes.',
    category: 'internet-entertainment',
    icon: 'Tv',
    status: 'confirmed',
    highlight: false,
    order: 40,
  },
  {
    id: 'alexa',
    name: 'Alexa',
    description: 'Permitida para som ambiente.',
    category: 'internet-entertainment',
    icon: 'Mic',
    status: 'confirmed',
    highlight: false,
    order: 41,
  },
  {
    id: 'sinal-celular',
    name: 'Sinal de telefonia celular',
    category: 'internet-entertainment',
    icon: 'Smartphone',
    status: 'confirmed',
    highlight: false,
    order: 42,
  },

  // =========================================================================
  // ÁREA EXTERNA (demais itens)
  // =========================================================================
  {
    id: 'deck-madeira',
    name: 'Deck de madeira (2,20 × 8,50 m)',
    description: 'Com cadeiras e área de lazer exclusiva dos hóspedes.',
    category: 'outdoor',
    icon: 'Sun',
    status: 'confirmed',
    highlight: false,
    order: 50,
  },

  // =========================================================================
  // ACESSO E ESTACIONAMENTO (demais itens)
  // =========================================================================
  {
    id: 'estrada-terra',
    name: 'Acesso em estrada de terra',
    description: 'Trecho final de cerca de 300 m, possível para veículos baixos.',
    category: 'parking',
    icon: 'Route',
    status: 'confirmed',
    highlight: false,
    order: 60,
  },
  {
    id: 'app-entregas',
    name: 'Transporte por aplicativo e entregas locais',
    category: 'parking',
    icon: 'Car',
    status: 'confirmed',
    highlight: false,
    order: 61,
  },

  // =========================================================================
  // SEGURANÇA E PRIVACIDADE
  // =========================================================================
  {
    id: 'propriedade-cercada',
    name: 'Propriedade cercada',
    description:
      'Acomodação e área de lazer exclusivas dos hóspedes; residência do proprietário no mesmo terreno.',
    category: 'security',
    icon: 'ShieldCheck',
    status: 'confirmed',
    highlight: false,
    order: 70,
  },
  {
    id: 'cameras-externas',
    name: 'Câmeras externas',
    description:
      'Apenas na entrada e no estacionamento, sem visão do deck ou das áreas internas.',
    category: 'security',
    icon: 'Camera',
    status: 'confirmed',
    highlight: false,
    order: 71,
  },
];

/**
 * Retorna até `limit` comodidades confirmadas marcadas como destaque para a página inicial.
 */
export function getHighlightedAmenities(limit = 8): AmenityItem[] {
  return AMENITIES.filter(
    (item) => item.status === 'confirmed' && item.highlight,
  )
    .sort((a, b) => a.order - b.order)
    .slice(0, limit);
}

/**
 * Ordem das categorias no modal de comodidades.
 */
export const MODAL_AMENITY_CATEGORY_ORDER: AmenityCategory[] = [
  'bedroom-comfort',
  'bathroom',
  'kitchen',
  'internet-entertainment',
  'outdoor',
  'parking',
  'security',
];

/**
 * Agrupa comodidades por categoria, retornando por padrão apenas as confirmadas.
 */
export function getAmenitiesByCategory(
  onlyConfirmed = true,
): Record<AmenityCategory, AmenityItem[]> {
  const grouped: Record<AmenityCategory, AmenityItem[]> = {
    'bedroom-comfort': [],
    bathroom: [],
    kitchen: [],
    climate: [],
    'internet-entertainment': [],
    outdoor: [],
    parking: [],
    security: [],
    services: [],
    accessibility: [],
  };

  const source = onlyConfirmed
    ? AMENITIES.filter((item) => item.status === 'confirmed')
    : AMENITIES;

  for (const item of [...source].sort((a, b) => a.order - b.order)) {
    grouped[item.category].push(item);
  }

  return grouped;
}
