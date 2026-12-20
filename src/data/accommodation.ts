import type { Accommodation } from '../types/accommodation';

/**
 * Modelagem comercial da acomodação única do Chalé JK Pirenópolis.
 */
export const ACCOMMODATION: Accommodation = {
  id: 'chale-jk-pirenopolis',
  name: 'Chalé JK Pirenópolis',
  propertyType: 'Espaço inteiro',
  shortDescription:
    'Chalé para casais em Pirenópolis, com hidromassagem aquecida, deck de madeira e uma vista privilegiada para a natureza.',
  fullDescription:
    'O Chalé JK é uma cabana exclusiva para casais com cerca de 100 m² de área total (85 m² internos e deck de 2,20 × 8,50 m), fachada envidraçada, sala com Smart TV de 75 polegadas e Alexa, cozinha equipada com cooktop de indução, mezanino com cama king size, banheira de hidromassagem aquecida e área externa exclusiva com rede suspensa e fogueira.',
  maxGuests: {
    status: 'confirmed',
    value: 2,
    note: 'Acomodação exclusiva para um casal de adultos.',
  },
  maxAdults: {
    status: 'confirmed',
    value: 2,
    note: 'Capacidade máxima confirmada: 2 adultos.',
  },
  allowsChildren: {
    status: 'unavailable',
    value: null,
    note: 'Hospedagem exclusiva para um casal de adultos. Não são permitidos crianças, bebês ou hóspedes adicionais.',
  },
  allowsInfants: {
    status: 'unavailable',
    value: null,
    note: 'Não são permitidos bebês ou crianças.',
  },
  bedrooms: {
    status: 'confirmed',
    value: 1,
    note: 'Dormitório no mezanino superior com cama king size.',
  },
  beds: {
    status: 'confirmed',
    value: 1,
    note: 'Uma cama king size com quatro travesseiros, enxoval, cobre-leito e cobertores.',
  },
  bedType: {
    status: 'confirmed',
    value: 'King size',
  },
  bathrooms: {
    status: 'confirmed',
    value: 1,
    note: 'Banheiro completo com chuveiro elétrico e banheira de hidromassagem aquecida para duas pessoas.',
  },
  areaSqm: {
    status: 'confirmed',
    value: 100,
    note: 'Área total aproximada de 100 m² (85 m² internos e deck de 2,20 × 8,50 m).',
  },
  privacy: {
    status: 'confirmed',
    value:
      'Acomodação e área de lazer de uso exclusivo dos hóspedes. A residência do proprietário fica no mesmo terreno, e as câmeras externas monitoram exclusivamente a entrada e o estacionamento, sem visão do deck ou das áreas internas.',
  },
  accessibility: {
    status: 'unavailable',
    value: null,
    note: 'O chalé possui escadas internas (inclusive para o mezanino) e acesso à área da fogueira pela escada do deck, não dispondo de acessibilidade para pessoas com mobilidade reduzida que necessitam de acesso sem degraus.',
  },
  parking: {
    status: 'confirmed',
    value: 'Estacionamento privativo descoberto para dois veículos.',
  },
  allowsPets: {
    status: 'unavailable',
    value: null,
    note: 'Não são permitidos animais de estimação.',
  },
  checkInTime: {
    status: 'confirmed',
    value: '14:00',
    note: 'Recepção presencial com entrega das chaves. Antecipação sujeita à disponibilidade e eventual cobrança adicional.',
  },
  checkOutTime: {
    status: 'confirmed',
    value: '11:00',
    note: 'Extensão de saída sujeita à disponibilidade e eventual cobrança adicional.',
  },
  houseRules: {
    status: 'confirmed',
    value: [
      'Hospedagem exclusiva para um casal de adultos; não são permitidos hóspedes adicionais, crianças, bebês, visitas externas ou animais de estimação.',
      'Para preservar a tranquilidade do ambiente, é permitido apenas som ambiente por meio da Alexa disponível no chalé, sem uso de caixas de som.',
      'Taxa de limpeza inclusa; solicita-se recolher o lixo e manter o espaço organizado antes da saída.',
    ],
  },
  cancellationPolicy: {
    status: 'confirmed',
    value:
      'Cancelamento com antecedência mínima de 7 dias da entrada permite reembolso integral; prazos inferiores são analisados individualmente quanto a eventual reembolso parcial. Remarcações com mínimo de 7 dias geram crédito válido por 6 meses. Não comparecimento não gera reembolso ou crédito. Reservas via Airbnb seguem as condições da plataforma.',
  },
  paymentPolicy: {
    status: 'confirmed',
    value:
      'Sinal de 30% em até 24 horas para confirmação mediante contrato, com saldo restante no check-in. Aceita Pix, dinheiro, cartão de débito e cartão de crédito por link (até 12x, sujeito a acréscimos). Não exige caução.',
  },
};
