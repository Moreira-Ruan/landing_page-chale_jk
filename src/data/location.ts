import type { Attraction } from '../types/accommodation';

export const ATTRACTIONS: Attraction[] = [
  {
    name: 'Centro Histórico',
    distance: '5 min',
    description:
      'Ruas de pedra colonial, casarios coloridos, restaurantes tradicionais de comida goiana e ateliês locais.',
    type: 'historical',
  },
  {
    name: 'Rua do Lazer',
    distance: '6 min',
    description:
      'O coração noturno de Pirenópolis. Mesas ao ar livre, bares charmosos, música ao vivo e gastronomia variada.',
    type: 'historical',
  },
  {
    name: 'Supermercado e Conveniência',
    distance: '3 min',
    description:
      'Comércio local próximo para facilitar compras rápidas e abastecimento de insumos durante sua estadia.',
    type: 'practical',
  },
  {
    name: 'Cachoeira do Lázaro & Santa Maria',
    distance: '15 min',
    description:
      'Complexo de cachoeiras deslumbrantes com trilhas calçadas de fácil acesso, poços de banho e natureza preservada.',
    type: 'nature',
  },
  {
    name: 'Serra dos Pireneus',
    distance: '25 min',
    description:
      'O ponto mais alto da região. Rochas exóticas, pôr do sol inesquecível e uma capela histórica no topo do morro.',
    type: 'nature',
  },
];
