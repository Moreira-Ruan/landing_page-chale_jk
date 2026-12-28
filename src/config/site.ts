export interface SiteConfig {
  name: string;
  homeTitle: string;
  slogan: string;
  description: string;
  domain: string;
  location: {
    city: string;
    state: string;
    stateCode: string;
    country: string;
    summary: string;
    exactAddress: string | null;
    coordinates: {
      latitude: number;
      longitude: number;
    };
    /** URLs privadas de rota só são preenchidas quando showExactLocation for habilitado via env */
    googleMapsUrl: string | null;
    wazeUrl: string | null;
  };
  contact: {
    responsibleName: string;
    instagramUrl: string;
    instagramHandle: string;
    /** Link encurtado mantido apenas como fallback */
    whatsappShortUrl: string;
    /** Número direto em formato internacional sem sinais (5562992600095) */
    whatsappDirectNumber: string | null;
    email: string | null;
    businessHours: string | null;
  };
  bookingChannels: {
    airbnbUrl: string;
  };
  developer: {
    name: string;
    url: string;
  };
}

const ENV =
  typeof import.meta !== 'undefined'
    ? (import.meta as { env?: Record<string, string | undefined> }).env
    : undefined;

const OFFICIAL_COORDINATES = {
  latitude: -15.8627080,
  longitude: -48.9770890,
};

export const SITE_CONFIG: SiteConfig = {
  name: 'Chalé JK',
  homeTitle: 'Chalé em Pirenópolis com Hidromassagem | Chalé JK',
  slogan: 'A sua cabana dentro de Piri',
  description:
    'Chalé romântico em Pirenópolis para dois, com hidromassagem aquecida, vista panorâmica e deck privativo. A 5 minutos do Centro Histórico. Consulte as datas.',
  domain: 'https://www.chalejkpiri.com.br',
  location: {
    city: 'Pirenópolis',
    state: 'Goiás',
    stateCode: 'GO',
    country: 'Brasil',
    summary:
      'A cerca de 5 minutos de carro do Centro Histórico de Pirenópolis, em um ambiente cercado pela natureza. O trecho final tem cerca de 300 metros em estrada de terra, com acesso possível para carros baixos, além de atendimento por aplicativos de transporte e entregas locais.',
    exactAddress: null,
    coordinates: OFFICIAL_COORDINATES,
    googleMapsUrl:
      ENV?.VITE_EXACT_MAPS_URL ??
      'https://maps.app.goo.gl/BLtD1PRzBh3vPGpw7?g_st=iw',
    wazeUrl:
      ENV?.VITE_EXACT_WAZE_URL ??
      `https://www.waze.com/ul?ll=${OFFICIAL_COORDINATES.latitude.toFixed(7)},${OFFICIAL_COORDINATES.longitude.toFixed(7)}&navigate=yes`,
  },
  contact: {
    responsibleName: 'Joel Júnior',
    instagramUrl: 'https://www.instagram.com/chalejkpiri/',
    instagramHandle: '@chalejkpiri',
    whatsappShortUrl: 'https://wa.link/h1aq0t',
    whatsappDirectNumber: '5562992600095',
    email: null,
    businessHours: 'Atendimento 24 horas pelo WhatsApp',
  },
  bookingChannels: {
    airbnbUrl: 'https://www.airbnb.com.br/rooms/1838357965560157052',
  },
  developer: {
    name: 'GDR Tech',
    url: 'https://gdrtech.com.br/',
  },
};

export interface PageLastModifiedConfig {
  home: string | null;
  privacy: string | null;
  promotions: Record<string, string | null>;
}

/**
 * Datas explícitas da última atualização significativa de conteúdo por rota (YYYY-MM-DD).
 * Para atualizar no futuro: altere apenas a data da rota cujo conteúdo ou SEO foi
 * efetivamente modificado; defina como `null` (ou omita a campanha) quando não houver
 * data confiável, fazendo com que `<lastmod>` seja omitido no sitemap.xml.
 */
export const PAGE_LAST_MODIFIED: PageLastModifiedConfig = {
  home: '2026-12-27',
  privacy: '2026-12-19',
  promotions: {
    'reveillon-em-pirenopolis': '2026-12-27',
  },
};
