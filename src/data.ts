import { GalleryItem, FaqItem, Milestone, Attraction } from './types';

const backgroundWebp = new URL('./assets/background.webp', import.meta.url).href;
const fachadaFrontalImg = new URL('./assets/chale-jk-2026-10-fachada-frontal.jpg', import.meta.url).href;
const fachadaAnguloImg = new URL('./assets/chale-jk-2026-10-fachada-angulo.jpg', import.meta.url).href;
const salaPedraImg = new URL('./assets/chale-jk-2026-10-sala-pedra.jpg', import.meta.url).href;
const mezaninoAmploImg = new URL('./assets/chale-jk-2026-10-mezanino-amplo.jpg', import.meta.url).href;
const mezaninoEscadaImg = new URL('./assets/chale-jk-2026-10-mezanino-escada.jpg', import.meta.url).href;
const cozinhaIlhaWebp = new URL('./assets/chale-jk-obra-2026-10-11-07.webp', import.meta.url).href;
const ilhaDetalheImg = new URL('./assets/chale-jk-2026-10-ilha-detalhe.jpg', import.meta.url).href;

const projetoSemMetragemWebp = new URL('./assets/projeto-sem-metragem.webp', import.meta.url).href;
const quartoWebp = new URL('./assets/quarto.webp', import.meta.url).href;
const estruturaWebp = new URL('./assets/estrutura.webp', import.meta.url).href;
const fundacaoWebp = new URL('./assets/fundacao.webp', import.meta.url).href;
const banheiroWebp = new URL('./assets/banheiro.webp', import.meta.url).href;
const cozinhaWebp = new URL('./assets/cozinha.webp', import.meta.url).href;
const salaWebp = new URL('./assets/sala.webp', import.meta.url).href;
const paisagemWebp = new URL('./assets/paisagem.webp', import.meta.url).href;
const paisagem2Webp = new URL('./assets/paisagem2.webp', import.meta.url).href;
const paisagem3Webp = new URL('./assets/paisagem3.webp', import.meta.url).href;
const fundacao2Webp = new URL('./assets/fundacao2.webp', import.meta.url).href;
const fundacao3Webp = new URL('./assets/fundacao3.webp', import.meta.url).href;
const fundacao4Webp = new URL('./assets/fundacao4.webp', import.meta.url).href;
const estrutura2Webp = new URL('./assets/estrutura2.webp', import.meta.url).href;
const estrutura3Webp = new URL('./assets/estrutura3.webp', import.meta.url).href;
const paisagem4Webp = new URL('./assets/paisagem4.webp', import.meta.url).href;
const thumbnailDroneWebp = new URL('./assets/thumbnail-drone.webp', import.meta.url).href;

export { backgroundWebp };

export const CHALE_INFO: {
  name: string;
  slogan: string;
  progress: number | null;
  statusLabel: string;
  instagram: string;
  whatsapp: string;
  location: string;
  usp: string;
} = {
  name: "Chalé JK",
  slogan: "A sua cabana dentro de Piri",
  progress: 90,
  statusLabel: "Obra na reta final",
  instagram: "https://www.instagram.com/chalejkpiri/",
  whatsapp: "https://wa.link/h1aq0t",
  location: "Pirenópolis, Goiás",
  usp: "Apenas 5 minutos de distância do centro histórico de Pirenópolis. Oferece o equilíbrio perfeito: privacidade, descanso e contato imersivo com a natureza, sem a necessidade de grandes deslocamentos.",
};

export const MILESTONES: Milestone[] = [
  {
    id: "m1",
    title: "Fundação e Terraplenagem",
    status: "completed",
    statusLabel: "Concluída",
    description: "Preparação do solo, baldrame em alvenaria e concretagem das bases estruturais."
  },
  {
    id: "m2",
    title: "Estrutura Principal (A-Frame)",
    status: "completed",
    statusLabel: "Concluída",
    description: "Montagem da estrutura metálica triangular (A-Frame) e fechamento do volume anexo."
  },
  {
    id: "m3",
    title: "Telhado e Cobertura",
    status: "completed",
    statusLabel: "Concluída",
    description: "Instalação das telhas metálicas externas e forro amadeirado interno."
  },
  {
    id: "m4",
    title: "Instalações de Infraestrutura",
    status: "completed",
    statusLabel: "Concluída",
    description: "Tubulação hidráulica, pontos elétricos e preparação de infraestrutura interna."
  },
  {
    id: "m5",
    title: "Estrutura da Cabana e Acabamentos",
    status: "completed",
    statusLabel: "Concluída",
    description: "Esquadrias envidraçadas, revestimentos e iluminação principal instalados; falta principalmente a mobília."
  },
  {
    id: "m6",
    title: "Deck de Madeira da Frente",
    status: "in-progress",
    statusLabel: "Em execução",
    description: "Construção do deck de madeira na área frontal do chalé."
  },
  {
    id: "m7",
    title: "Muro de Separação dos Acessos",
    status: "in-progress",
    statusLabel: "Em execução",
    description: "Execução do muro para separação dos acessos do terreno."
  },
  {
    id: "m8",
    title: "Mobília e Montagem Interna",
    status: "pending",
    statusLabel: "Pendente",
    description: "Etapa final de mobiliário e preparação interna antes da abertura das reservas."
  }
];

export const CHALE_HOJE_ITEMS: GalleryItem[] = [
  {
    id: "ch1",
    title: "Fachada A-frame iluminada à noite",
    mediaType: "Foto recente",
    subject: "Fachada",
    category: "fachada",
    imageUrl: fachadaFrontalImg,
    alt: "Vista frontal noturna da fachada triangular envidraçada do Chalé JK iluminada por dentro.",
    description: "Vista frontal noturna da fachada triangular envidraçada e do volume lateral iluminados.",
    date: "Outubro 2026"
  },
  {
    id: "ch2",
    title: "Fachada em ângulo com fita de LED",
    mediaType: "Foto recente",
    subject: "Fachada",
    category: "fachada",
    imageUrl: fachadaAnguloImg,
    alt: "Fachada noturna em ângulo mostrando a fita de LED na borda da cobertura, parede de pedra e vidros.",
    description: "Vista em ângulo com fita de LED na borda do telhado, parede de pedra e esquadrias de vidro.",
    date: "Outubro 2026"
  },
  {
    id: "ch3",
    title: "Sala com pé-direito duplo e parede em pedra",
    mediaType: "Foto recente",
    subject: "Sala",
    category: "sala",
    imageUrl: salaPedraImg,
    alt: "Interior da sala com pé-direito duplo, parede revestida em pedra, forro amadeirado e pendente em anéis.",
    description: "Sala com pé-direito duplo, parede revestida em pedra, forro amadeirado e luminária em anéis.",
    date: "Outubro 2026"
  },
  {
    id: "ch4",
    title: "Fechamento em vidro e mezanino",
    mediaType: "Foto recente",
    subject: "Mezanino",
    category: "mezanino",
    imageUrl: mezaninoAmploImg,
    alt: "Enquadramento interno da fachada envidraçada triangular, escada metálica e guarda-corpo do mezanino.",
    description: "Vista interna da fachada triangular em vidro, com escada metálica e guarda-corpo do mezanino.",
    date: "Outubro 2026"
  },
  {
    id: "ch5",
    title: "Escada metálica e cobertura A-frame",
    mediaType: "Foto recente",
    subject: "Mezanino",
    category: "mezanino",
    imageUrl: mezaninoEscadaImg,
    alt: "Escada metálica sob a cobertura inclinada em formato A-frame com forro amadeirado e luminária.",
    description: "Escada metálica de acesso ao mezanino sob a cobertura inclinada com forro amadeirado.",
    date: "Outubro 2026"
  },
  {
    id: "ch6",
    title: "Cozinha e ilha em pedra 3D",
    mediaType: "Foto recente",
    subject: "Cozinha",
    category: "cozinha",
    imageUrl: cozinhaIlhaWebp,
    alt: "Cozinha com ilha revestida em pedra 3D iluminada por fita de LED sob o tampo escuro e bancada ao fundo.",
    description: "Cozinha com ilha central em pedra 3D, fita de LED sob o tampo escuro e bancada ao fundo.",
    date: "Outubro 2026"
  },
  {
    id: "ch7",
    title: "Detalhe da ilha em pedra 3D",
    mediaType: "Foto recente",
    subject: "Cozinha",
    category: "cozinha",
    imageUrl: ilhaDetalheImg,
    alt: "Vista aproximada da ilha em pedra 3D com iluminação inferior, tampo escuro e parede amadeirada.",
    description: "Enquadramento aproximado da ilha revestida em pedra 3D com iluminação inferior e tampo escuro.",
    date: "Outubro 2026"
  }
];

export const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: "g4",
    title: "Alvenaria de embasamento e vigas baldrame",
    mediaType: "Foto da obra",
    subject: "Fundação",
    category: "foundation",
    imageUrl: fundacaoWebp,
    alt: "Paredes de tijolo cerâmico com vigas de concreto e esperas de aço sobre o gramado, cercadas por gabarito de madeira.",
    description: "Paredes de embasamento em alvenaria com vigas de concreto e gabarito de madeira no terreno.",
    date: "Registro anterior"
  },
  {
    id: "g11",
    title: "Marcação do gabarito e escavação inicial",
    mediaType: "Foto da obra",
    subject: "Fundação",
    category: "foundation",
    imageUrl: fundacao2Webp,
    alt: "Terreno gramado com cavaletes de madeira do gabarito e valas escavadas antes da alvenaria.",
    description: "Demarcação da área da obra com gabarito de madeira e abertura inicial das valas no gramado.",
    date: "Registro anterior"
  },
  {
    id: "g12",
    title: "Levantamento da alvenaria e ferragens",
    mediaType: "Foto da obra",
    subject: "Fundação",
    category: "foundation",
    imageUrl: fundacao3Webp,
    alt: "Alvenaria de tijolo cerâmico sendo executada com armaduras metálicas verticais e trabalhador no canteiro.",
    description: "Execução das paredes de alvenaria da base com armaduras verticais posicionadas.",
    date: "Registro anterior"
  },
  {
    id: "g13",
    title: "Impermeabilização das vigas baldrame",
    mediaType: "Foto da obra",
    subject: "Fundação",
    category: "foundation",
    imageUrl: fundacao4Webp,
    alt: "Base de alvenaria com topo das vigas impermeabilizado em preto e aterro interno ao entardecer.",
    description: "Vigas da base impermeabilizadas em preto e preenchimento interno com terra no terreno.",
    date: "Registro anterior"
  },
  {
    id: "g3",
    title: "Montagem da estrutura metálica A-frame",
    mediaType: "Foto da obra",
    subject: "Estrutura",
    category: "structure",
    imageUrl: estruturaWebp,
    alt: "Armação metálica triangular escura erguida sobre a base de concreto, ao lado da alvenaria do volume anexo.",
    description: "Estrutura metálica triangular erguida sobre a base de concreto junto à alvenaria do anexo.",
    date: "Registro anterior"
  },
  {
    id: "g14",
    title: "Pórticos metálicos e anexo ao pôr do sol",
    mediaType: "Foto da obra",
    subject: "Estrutura",
    category: "structure",
    imageUrl: estrutura2Webp,
    alt: "Pórticos metálicos em A-frame e cobertura do anexo vistos ao pôr do sol.",
    description: "Vista lateral dos pórticos metálicos triangulares e da estrutura de cobertura do anexo.",
    date: "Registro anterior"
  },
  {
    id: "g15",
    title: "Estrutura interna com escada e mezanino",
    mediaType: "Foto da obra",
    subject: "Estrutura",
    category: "structure",
    imageUrl: estrutura3Webp,
    alt: "Armação metálica do A-frame ao anoitecer mostrando o guarda-corpo do mezanino e a escada já instalados.",
    description: "Registro noturno da armação metálica com a escada e o guarda-corpo do mezanino instalados.",
    date: "Registro anterior"
  },
  {
    id: "g2",
    title: "Mezanino em fase de acabamento",
    mediaType: "Foto da obra",
    subject: "Mezanino",
    category: "finishes",
    imageUrl: quartoWebp,
    alt: "Piso superior do mezanino protegido com papelão, guarda-corpo metálico, forro amadeirado e abertura triangular para as árvores.",
    description: "Mezanino com guarda-corpo metálico, forro amadeirado e abertura triangular voltada para a mata.",
    date: "Registro anterior"
  },
  {
    id: "g5",
    title: "Banheiro revestido em porcelanato",
    mediaType: "Foto da obra",
    subject: "Banheiro",
    category: "finishes",
    imageUrl: banheiroWebp,
    alt: "Banheiro em obra com porcelanato cinza nas paredes e no piso, nicho em tijolo aparente e teto amadeirado.",
    description: "Banheiro em obra com revestimento cinza assentado, vão do nicho e forro amadeirado.",
    date: "Registro anterior"
  },
  {
    id: "g6",
    title: "Base da ilha da cozinha em pedra",
    mediaType: "Foto da obra",
    subject: "Cozinha",
    category: "finishes",
    imageUrl: cozinhaWebp,
    alt: "Cozinha em obra mostrando a base da ilha em pedra 3D sem tampo, parede revestida e piso em concreto.",
    description: "Cozinha durante a obra com a base da ilha em pedra, parede revestida e janela instalada.",
    date: "Registro anterior"
  },
  {
    id: "g7",
    title: "Sala com parede de pedra em execução",
    mediaType: "Foto da obra",
    subject: "Sala",
    category: "finishes",
    imageUrl: salaWebp,
    alt: "Sala em obra com piso de concreto, parede em pedra, escada de alumínio apoiada no forro e geladeira branca.",
    description: "Interior em obra com a parede em pedra aplicada, piso em concreto e escada de acesso.",
    date: "Registro anterior"
  },
  {
    id: "g8",
    title: "Vista da área externa a partir do terraço",
    mediaType: "Foto da obra",
    subject: "Área externa",
    category: "landscape",
    imageUrl: paisagemWebp,
    alt: "Terraço lateral com piso claro abrindo vista para o gramado, área de areia cercada e morros ao fundo.",
    description: "Vista a partir do terraço lateral para o gramado, cerca do terreno e morros da região.",
    date: "Registro anterior"
  },
  {
    id: "g9",
    title: "Cobertura A-frame antes dos vidros",
    mediaType: "Foto da obra",
    subject: "Fachada",
    category: "landscape",
    imageUrl: paisagem2Webp,
    alt: "Frente da cabana com cobertura A-frame e forro amadeirado instalados antes da colocação das esquadrias de vidro.",
    description: "Frente da construção com cobertura e forro amadeirado instalados antes do fechamento em vidro.",
    date: "Registro anterior"
  },
  {
    id: "g10",
    title: "Vista frontal do terreno e gramado",
    mediaType: "Foto da obra",
    subject: "Área externa",
    category: "landscape",
    imageUrl: paisagem3Webp,
    alt: "Vista a partir da laje frontal mostrando o gramado, área de areia, árvore à direita e horizonte.",
    description: "Vista frontal a partir da base de concreto para o gramado e vegetação do entorno.",
    date: "Registro anterior"
  },
  {
    id: "g16",
    title: "Lateral e cobertura metálica do chalé",
    mediaType: "Foto da obra",
    subject: "Fachada",
    category: "landscape",
    imageUrl: paisagem4Webp,
    alt: "Vista externa em ângulo mostrando o telhado metálico escuro, paredes externas rebocadas e gramado ao redor.",
    description: "Vista externa da cobertura metálica e das paredes rebocadas antes dos vidros frontais.",
    date: "Registro anterior"
  },
  {
    id: "g17",
    title: "Filmagem aérea de drone ao pôr do sol",
    mediaType: "Vídeo",
    subject: "Drone",
    category: "drone",
    imageUrl: thumbnailDroneWebp,
    videoUrl: "/videos/drone.mp4",
    alt: "Vista aérea ao pôr do sol sobre a vegetação e os morros, com o telhado do chalé no canto inferior esquerdo.",
    description: "Registro aéreo da obra e da paisagem do entorno gravado por drone.",
    date: "Registro anterior"
  },
  {
    id: "g1",
    title: "Corte arquitetônico do projeto (Corte AA)",
    mediaType: "Imagem do projeto",
    subject: "Projeto",
    category: "render",
    imageUrl: projetoSemMetragemWebp,
    alt: "Desenho técnico em corte frontal do projeto A-frame em escala 1:50 indicando térreo e mezanino.",
    description: "Desenho técnico em corte frontal (escala 1:50) com a distribuição prevista entre térreo e mezanino.",
    date: "Projeto arquitetônico"
  }
];

export const ATTRACTIONS: Attraction[] = [
  {
    name: "Centro Histórico",
    distance: "5 min",
    description: "Ruas de pedra colonial, casarios coloridos, restaurantes tradicionais de comida goiana e ateliês locais.",
    type: "historical"
  },
  {
    name: "Rua do Lazer",
    distance: "6 min",
    description: "O coração noturno de Pirenópolis. Mesas ao ar livre, bares charmosos, música ao vivo e gastronomia variada.",
    type: "historical"
  },
  {
    name: "Supermercado e Conveniência",
    distance: "3 min",
    description: "Comércio local próximo para facilitar compras rápidas e abastecimento de insumos durante sua estadia.",
    type: "practical"
  },
  {
    name: "Cachoeira do Lázaro & Santa Maria",
    distance: "15 min",
    description: "Complexo de cachoeiras deslumbrantes com trilhas calçadas de fácil acesso, poços de banho e natureza preservada.",
    type: "nature"
  },
  {
    name: "Serra dos Pireneus",
    distance: "25 min",
    description: "O ponto mais alto da região. Rochas exóticas, pôr do sol inesquecível e uma capela histórica no topo do morro.",
    type: "nature"
  }
];

export const FAQS: FaqItem[] = [
  {
    id: "f1",
    question: "Em que estágio está a obra e quando abrem as reservas?",
    answer: "A obra do Chalé JK está na reta final. No momento, o deck de madeira da frente e o muro de separação dos acessos estão em execução, e na cabana falta principalmente a mobília. As reservas ainda não abriram e não há data de abertura confirmada."
  },
  {
    id: "f2",
    question: "Como posso acompanhar a evolução da construção em tempo real?",
    answer: "Documentamos os bastidores e os avanços da obra no nosso perfil do Instagram (@chalejkpiri). Por lá você acompanha as atualizações da reta final e novidades sobre a abertura."
  },
  {
    id: "f3",
    question: "Posso visitar as obras do chalé antes de inaugurar?",
    answer: "Por questões de segurança e regulamentações de construção civil, a entrada de visitantes no canteiro de obras não é permitida. Mas você pode conferir os registros na seção 'Por dentro do projeto da cabana' acima ou acompanhar pelo Instagram."
  },
  {
    id: "f4",
    question: "Onde exatamente fica localizado o Chalé JK?",
    answer: "Estamos localizados em uma área de preservação de chácaras residenciais extremamente reservada e cercada de mata nativa, a apenas 5 minutos de carro (menos de 2.5 km) do Centro Histórico de Pirenópolis."
  },
  {
    id: "f5",
    question: "O chalé oferece privacidade e isolamento dos vizinhos?",
    answer: "Sim! O posicionamento do Chalé JK foi planejado milimetricamente para que a grande fachada de vidro aponte para um vale de mata virgem privativo. O terreno é amplo e preserva a privacidade dos hóspedes."
  },
  {
    id: "f6",
    question: "Qual será a capacidade de hóspedes do Chalé JK?",
    answer: "O Chalé JK foi projetado sob medida para casais que buscam uma escapada romântica ou um momento de descanso, acomodando confortavelmente até 2 adultos em uma cama king size de padrão hoteleiro."
  },
  {
    id: "f7",
    question: "Quais serão as principais comodidades planejadas?",
    answer: "O chalé contará com banheira aquecida com hidromassagem dentro do banheiro, cozinha compacta planejada, ar-condicionado quente/frio, TV com serviços de streaming, enxoval completo e Wi-Fi por fibra óptica."
  },
  {
    id: "f8",
    question: "Como saberei quando as reservas abrirem?",
    answer: "As reservas ainda não estão abertas e ainda não temos data confirmada para a abertura. Acompanhe o andamento da reta final no nosso Instagram (@chalejkpiri) ou fale conosco pelo WhatsApp para perguntar sobre a abertura."
  },
  {
    id: "f9",
    question: "Será aceito pet no chalé?",
    answer: "Sim! Entendemos que seu pet faz parte da família. O Chalé JK será pet-friendly para animais de pequeno porte, mediante aviso prévio na reserva e seguindo algumas regrinhas de convivência para manter o espaço impecável."
  }
];
