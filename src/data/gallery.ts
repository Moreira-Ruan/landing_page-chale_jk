import type { GalleryItem } from '../types/gallery';

import fachada600 from '../assets/images/accommodation/fachada-600.webp';
import fachada1080 from '../assets/images/accommodation/fachada-1080.webp';
import fachada1800 from '../assets/images/accommodation/fachada-1800.webp';

import deckMadeira600 from '../assets/images/accommodation/deck-madeira-600.webp';
import deckMadeira1080 from '../assets/images/accommodation/deck-madeira-1080.webp';
import deckMadeira1800 from '../assets/images/accommodation/deck-madeira-1800.webp';

import sala600 from '../assets/images/accommodation/sala-600.webp';
import sala1080 from '../assets/images/accommodation/sala-1080.webp';
import sala1800 from '../assets/images/accommodation/sala-1800.webp';

import espacoInterno600 from '../assets/images/accommodation/espaco-interno-600.webp';
import espacoInterno1080 from '../assets/images/accommodation/espaco-interno-1080.webp';
import espacoInterno1800 from '../assets/images/accommodation/espaco-interno-1800.webp';

import cozinha600 from '../assets/images/accommodation/cozinha-600.webp';
import cozinha1080 from '../assets/images/accommodation/cozinha-1080.webp';
import cozinha1800 from '../assets/images/accommodation/cozinha-1800.webp';

import escada600 from '../assets/images/accommodation/escada-600.webp';
import escada1080 from '../assets/images/accommodation/escada-1080.webp';
import escada1800 from '../assets/images/accommodation/escada-1800.webp';

import quarto600 from '../assets/images/accommodation/quarto-600.webp';
import quarto1080 from '../assets/images/accommodation/quarto-1080.webp';
import quarto1800 from '../assets/images/accommodation/quarto-1800.webp';

import vistaQuarto600 from '../assets/images/accommodation/vista-quarto-600.webp';
import vistaQuarto1080 from '../assets/images/accommodation/vista-quarto-1080.webp';
import vistaQuarto1800 from '../assets/images/accommodation/vista-quarto-1800.webp';

import banheiro600 from '../assets/images/accommodation/banheiro-600.webp';
import banheiro1080 from '../assets/images/accommodation/banheiro-1080.webp';
import banheiro1800 from '../assets/images/accommodation/banheiro-1800.webp';

import hidromassagem600 from '../assets/images/accommodation/hidromassagem-600.webp';
import hidromassagem1080 from '../assets/images/accommodation/hidromassagem-1080.webp';
import hidromassagem1800 from '../assets/images/accommodation/hidromassagem-1800.webp';

/**
 * Imagem diurna horizontal mantida em public/background.webp (1600x1200) para a hero
 * desktop e compartilhamento social nesta etapa.
 */
export const HERO_BACKGROUND_URL = '/background.webp';

/**
 * Variantes verticais da fachada centralizadas para art direction da hero mobile.
 */
export const HERO_MOBILE_SOURCES = {
  small: fachada600,
  medium: fachada1080,
  large: fachada1800,
} as const;

/**
 * Configuração declarativa das 5 fotografias exibidas no mosaico desktop:
 * [principal, superior esquerda, superior direita, inferior esquerda, inferior direita]
 */
export const MOSAIC_FEATURED_SLUGS = [
  'hidromassagem',
  'fachada',
  'deck-madeira',
  'cozinha',
  'vista-quarto',
] as const;

/**
 * Galeria da acomodação com 10 fotografias verticais (3:4) em três resoluções WebP
 * otimizadas (600x800, 1080x1440 e 1800x2400).
 */
export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'acc-hidromassagem',
    slug: 'hidromassagem',
    title: 'Banheira de hidromassagem com vista externa',
    mediaType: 'Foto da acomodação',
    subject: 'Banheiro',
    category: 'banheiro',
    alt: 'Banheira de hidromassagem branca posicionada ao lado de portas de vidro com vista para o deck de madeira, gramado e morros.',
    description:
      'Banheira de hidromassagem junto às portas de vidro voltadas para o deck e a vegetação externa.',
    width: 1080,
    height: 1440,
    sources: {
      small: hidromassagem600,
      medium: hidromassagem1080,
      large: hidromassagem1800,
    },
    objectPosition: '50% 78%',
    featured: true,
    order: 1,
    date: 'Registro atual',
  },
  {
    id: 'acc-fachada',
    slug: 'fachada',
    title: 'Fachada A-frame envidraçada e deck frontal',
    mediaType: 'Foto da acomodação',
    subject: 'Fachada',
    category: 'fachada',
    alt: 'Vista externa diurna da fachada triangular envidraçada do Chalé JK com cobertura metálica, deck de madeira e reflexo das árvores.',
    description:
      'Fachada triangular envidraçada do Chalé JK integrada ao deck frontal de madeira e cercada pela vegetação.',
    width: 1080,
    height: 1440,
    sources: {
      small: fachada600,
      medium: fachada1080,
      large: fachada1800,
    },
    objectPosition: '50% 42%',
    featured: true,
    order: 2,
    date: 'Registro atual',
  },
  {
    id: 'acc-deck',
    slug: 'deck-madeira',
    title: 'Deck de madeira frente ao gramado',
    mediaType: 'Foto da acomodação',
    subject: 'Área externa',
    category: 'area-externa',
    alt: 'Deck de madeira em frente à fachada envidraçada do Chalé JK, com gramado e árvores ao fundo sob luz natural.',
    description:
      'Deck de madeira na área frontal da cabana, voltado para o gramado e a vegetação do entorno.',
    width: 1080,
    height: 1440,
    sources: {
      small: deckMadeira600,
      medium: deckMadeira1080,
      large: deckMadeira1800,
    },
    objectPosition: '50% 58%',
    featured: true,
    order: 3,
    date: 'Registro atual',
  },
  {
    id: 'acc-cozinha',
    slug: 'cozinha',
    title: 'Cozinha com ilha em pedra e cooktop',
    mediaType: 'Foto da acomodação',
    subject: 'Cozinha',
    category: 'cozinha',
    alt: 'Cozinha com ilha revestida em pedra 3D, tampo escuro com cooktop instalado, bancada de pia ao fundo e janela para a mata.',
    description:
      'Cozinha equipada com ilha em pedra 3D, tampo escuro com cooktop instalado, bancada de apoio e janela voltada para o verde.',
    width: 1080,
    height: 1440,
    sources: {
      small: cozinha600,
      medium: cozinha1080,
      large: cozinha1800,
    },
    objectPosition: '50% 55%',
    featured: true,
    order: 4,
    date: 'Registro atual',
  },
  {
    id: 'acc-vista-quarto',
    slug: 'vista-quarto',
    title: 'Vista a partir do mezanino',
    mediaType: 'Foto da acomodação',
    subject: 'Quarto',
    category: 'quarto',
    alt: 'Vista do mezanino sobre o guarda-corpo preto através da fachada triangular de vidro em direção ao deck, gramado e morros.',
    description:
      'Perspectiva a partir do mezanino através da fachada envidraçada para o deck e a paisagem ao redor.',
    width: 1080,
    height: 1440,
    sources: {
      small: vistaQuarto600,
      medium: vistaQuarto1080,
      large: vistaQuarto1800,
    },
    objectPosition: '50% 45%',
    featured: true,
    order: 5,
    date: 'Registro atual',
  },
  {
    id: 'acc-quarto',
    slug: 'quarto',
    title: 'Mezanino com forro amadeirado',
    mediaType: 'Foto da acomodação',
    subject: 'Quarto',
    category: 'quarto',
    alt: 'Mezanino superior com piso de madeira, teto inclinado amadeirado, pendente iluminado e janela triangular com vista para as árvores.',
    description:
      'Espaço do mezanino superior com piso e forro amadeirados, iluminação pendente e abertura triangular para a copa das árvores.',
    width: 1080,
    height: 1440,
    sources: {
      small: quarto600,
      medium: quarto1080,
      large: quarto1800,
    },
    objectPosition: '50% 50%',
    featured: false,
    order: 6,
    date: 'Registro atual',
  },
  {
    id: 'acc-sala',
    slug: 'sala',
    title: 'Sala com pé-direito duplo e fachada de vidro',
    mediaType: 'Foto da acomodação',
    subject: 'Sala',
    category: 'sala',
    alt: 'Sala iluminada com pé-direito duplo, piso claro, parede revestida em pedra, luminária em anéis e portas de vidro para o deck.',
    description:
      'Ambiente da sala com pé-direito duplo, parede em pedra, forro amadeirado e abertura frontal para o deck e o verde.',
    width: 1080,
    height: 1440,
    sources: {
      small: sala600,
      medium: sala1080,
      large: sala1800,
    },
    objectPosition: '50% 50%',
    featured: false,
    order: 7,
    date: 'Registro atual',
  },
  {
    id: 'acc-espaco-interno',
    slug: 'espaco-interno',
    title: 'Integração entre sala, escada e cozinha',
    mediaType: 'Foto da acomodação',
    subject: 'Interior',
    category: 'interior',
    alt: 'Vista ampla do térreo mostrando a escada metálica com degraus de madeira, parede de pedra, forro amadeirado e ilha da cozinha.',
    description:
      'Vista ampla do térreo integrando a sala, a escada de acesso ao mezanino e a área da cozinha.',
    width: 1080,
    height: 1440,
    sources: {
      small: espacoInterno600,
      medium: espacoInterno1080,
      large: espacoInterno1800,
    },
    objectPosition: '50% 50%',
    featured: false,
    order: 8,
    date: 'Registro atual',
  },
  {
    id: 'acc-banheiro',
    slug: 'banheiro',
    title: 'Banheiro com bancada dupla em madeira',
    mediaType: 'Foto da acomodação',
    subject: 'Banheiro',
    category: 'banheiro',
    alt: 'Banheiro com parede de pedra, bancada dupla em madeira com duas cubas brancas, revestimento cinza, teto amadeirado e banheira ao fundo.',
    description:
      'Banheiro acabado com parede em pedra, bancada dupla de madeira com duas cubas e área de banho integrada à banheira.',
    width: 1080,
    height: 1440,
    sources: {
      small: banheiro600,
      medium: banheiro1080,
      large: banheiro1800,
    },
    objectPosition: '50% 50%',
    featured: false,
    order: 9,
    date: 'Registro atual',
  },
  {
    id: 'acc-escada',
    slug: 'escada',
    title: 'Escada de acesso ao mezanino',
    mediaType: 'Foto da acomodação',
    subject: 'Interior',
    category: 'interior',
    alt: 'Detalhe da escada em estrutura metálica preta com degraus de madeira e guarda-corpo levando ao mezanino.',
    description:
      'Escada em estrutura metálica preta com degraus de madeira conduzindo ao piso superior do mezanino.',
    width: 1080,
    height: 1440,
    sources: {
      small: escada600,
      medium: escada1080,
      large: escada1800,
    },
    objectPosition: '50% 50%',
    featured: false,
    order: 10,
    date: 'Registro atual',
  },
];

export function getOrderedGalleryItems(): GalleryItem[] {
  return [...GALLERY_ITEMS].sort((a, b) => a.order - b.order);
}

export function getMosaicGalleryItems(): GalleryItem[] {
  const bySlug = new Map(GALLERY_ITEMS.map((item) => [item.slug, item]));
  const selected = MOSAIC_FEATURED_SLUGS.map((slug) => bySlug.get(slug)).filter(
    (item): item is GalleryItem => Boolean(item),
  );
  if (selected.length === 5) return selected;
  return getOrderedGalleryItems().slice(0, 5);
}
