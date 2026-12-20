import { EFFECTIVE_FEATURES } from '../config/features';
import type { FaqItem } from '../types/accommodation';

/**
 * Perguntas frequentes comerciais do Chalé JK Pirenópolis.
 * As 7 primeiras são exibidas inicialmente na página; as demais ficam acessíveis via "Ver todas as dúvidas".
 */
export function getFaqs(
  inquiryEnabled: boolean = EFFECTIVE_FEATURES.availabilityInquiryEnabled,
): FaqItem[] {
  return [
    {
      id: 'f1',
      question: 'Como faço para reservar o Chalé JK?',
      answer: inquiryEnabled
        ? 'Você pode selecionar as datas desejadas no site e consultar a disponibilidade diretamente pelo WhatsApp (com atendimento 24 horas) ou realizar sua reserva pelo anúncio oficial no Airbnb.'
        : 'Você pode consultar a disponibilidade diretamente pelo WhatsApp ou verificar o calendário do anúncio oficial no Airbnb.',
    },
    {
      id: 'f2',
      question: 'Quantas pessoas o chalé acomoda?',
      answer:
        'A hospedagem é exclusiva para um casal de adultos. Não são permitidos hóspedes adicionais, crianças, bebês ou visitas externas.',
    },
    {
      id: 'f3',
      question: 'Quais são os horários de check-in e check-out?',
      answer:
        'O check-in acontece a partir das 14h e o check-out até as 11h, com recepção presencial e entrega das chaves. A antecipação da entrada ou extensão da saída depende de disponibilidade e poderá gerar cobrança adicional.',
    },
    {
      id: 'f4',
      question: 'Como funciona o pagamento da reserva?',
      answer:
        'Nas reservas diretas pelo WhatsApp, é solicitado um sinal de 30% em até 24 horas para confirmação, com pagamento do restante no check-in e formalização mediante contrato. São aceitos Pix, dinheiro, cartão de débito e cartão de crédito por link (parcelamento em até 12 vezes, sujeito a acréscimos).',
    },
    {
      id: 'f5',
      question: 'Qual é a política de cancelamento e remarcação?',
      answer:
        'Na política comercial informada pelo proprietário para reservas diretas, o cancelamento com antecedência mínima de 7 dias da data de entrada permite reembolso integral; prazos inferiores são analisados individualmente quanto à possibilidade de reembolso parcial. Remarcações podem ser solicitadas com antecedência mínima de 7 dias, com crédito válido por 6 meses. Em caso de não comparecimento, não há reembolso ou crédito. Reservas pelo Airbnb seguem as condições da plataforma.',
    },
    {
      id: 'f6',
      question: 'A banheira de hidromassagem é aquecida?',
      answer:
        'Sim. A banheira de hidromassagem é aquecida, comporta duas pessoas e pode ser utilizada sem restrição de horário. Disponibilizamos também uma unidade de espuma para banho por diária.',
    },
    {
      id: 'f7',
      question: 'A cozinha é equipada? O café da manhã está incluso?',
      answer:
        'Sim. A cozinha conta com cooktop de indução de duas bocas, geladeira, micro-ondas, air fryer, sanduicheira, utensílios de cozinha, taças de vinho e espumante, abridor de vinho e itens básicos (água mineral, café, açúcar, sal e óleo). Refeições e café da manhã não estão inclusos na hospedagem.',
    },
    {
      id: 'f8',
      question: 'O chalé fornece roupas de cama e banho?',
      answer:
        'Sim. A hospedagem inclui enxoval de cama, quatro travesseiros, cobre-leito, cobertores, toalhas de banho e rosto, roupões e itens básicos de higiene (sabonete, shampoo e condicionador).',
    },
    {
      id: 'f9',
      question: 'Como funciona o espaço da fogueira?',
      answer:
        'O acesso acontece pela escada do deck. O espaço conta com cadeiras, iluminação em varal de luzes, um kit de lenha incluso por diária e material para acendimento.',
    },
    {
      id: 'f10',
      question: 'É permitido levar animais de estimação?',
      answer:
        'No momento, o chalé não recebe animais de estimação, para preservar os acabamentos e o conforto da acomodação.',
    },
    {
      id: 'f11',
      question: 'Como é o acesso ao chalé? Existe estacionamento?',
      answer:
        'O chalé fica a cerca de 5 minutos de carro do Centro Histórico, com trecho final de aproximadamente 300 metros em estrada de terra acessível para carros baixos. A propriedade oferece estacionamento privativo descoberto para dois veículos e recebe transporte por aplicativo e entregas locais.',
    },
    {
      id: 'f12',
      question: 'O chalé possui acessibilidade?',
      answer:
        'O chalé possui escadas internas, incluindo o acesso ao mezanino, além de escada a partir do deck para a área da fogueira. Por isso, não dispõe de acessibilidade para pessoas com mobilidade reduzida que necessitam de acesso sem degraus.',
    },
    {
      id: 'f13',
      question: 'Como funciona a privacidade durante a estadia?',
      answer:
        'A acomodação e a área de lazer são de uso exclusivo dos hóspedes. Existe uma residência do proprietário no mesmo terreno, e as câmeras externas monitoram exclusivamente a entrada e o estacionamento, sem visão do deck ou das áreas internas.',
    },
    {
      id: 'f14',
      question: 'A taxa de limpeza está inclusa?',
      answer:
        'Sim. A taxa de limpeza já está inclusa no valor da hospedagem. Pedimos apenas a gentileza de recolher o lixo e manter o espaço organizado antes da saída.',
    },
    {
      id: 'f15',
      question: 'É permitido utilizar caixas de som?',
      answer:
        'Para preservar a tranquilidade do ambiente, é permitido apenas som ambiente por meio da Alexa disponível no chalé.',
    },
  ];
}
