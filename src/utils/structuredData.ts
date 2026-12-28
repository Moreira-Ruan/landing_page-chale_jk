import { SITE_CONFIG } from '../config/site';
import { EFFECTIVE_FEATURES } from '../config/features';
import { PRICING_CONFIG } from '../config/pricing';
import { getAllBlockedPeriods } from '../config/availability';
import { ACCOMMODATION } from '../data/accommodation';
import { AMENITIES } from '../data/amenities';
import { GALLERY_ITEMS } from '../data/gallery';
import type { AvailabilityBlock } from '../types/pricing';
import type { PromotionCampaign } from '../types/promotion';
import { resolveEffectivePromotionStatus } from './promotions';

const FEATURED_SCHEMA_PHOTO_IDS = [
  'acc-hidromassagem',
  'acc-fachada-ampla-horizontal',
  'acc-quarto-horizontal',
  'acc-sala-horizontal',
  'acc-cozinha-horizontal',
  'acc-visao-fundo-horizontal',
  'acc-banheiro',
] as const;

function toAbsoluteUrl(assetPath: string): string {
  if (/^https?:\/\//i.test(assetPath)) {
    return assetPath;
  }
  const normalizedPath = assetPath.startsWith('/') ? assetPath : `/${assetPath}`;
  return `${SITE_CONFIG.domain}${normalizedPath}`;
}

function formatIsoDateBR(isoDate: string): string {
  const [year, month, day] = isoDate.split('-');
  if (!year || !month || !day) return isoDate;
  return `${day}/${month}/${year}`;
}

function buildSharedLodgingContext() {
  const domain = SITE_CONFIG.domain;

  const photoUrls = FEATURED_SCHEMA_PHOTO_IDS.map((id) =>
    GALLERY_ITEMS.find((item) => item.id === id),
  )
    .filter((item): item is NonNullable<typeof item> => Boolean(item))
    .map((item) => toAbsoluteUrl(item.sources.medium));

  const images =
    photoUrls.length > 0 ? photoUrls : [toAbsoluteUrl('/og/chale-jk.jpg')];

  const confirmedAmenities = AMENITIES.filter(
    (item) => item.status === 'confirmed',
  ).map((item) => ({
    '@type': 'LocationFeatureSpecification',
    name: item.name,
    value: true,
  }));

  const telephone = SITE_CONFIG.contact.whatsappDirectNumber
    ? `+${SITE_CONFIG.contact.whatsappDirectNumber}`
    : undefined;

  const website = {
    '@type': 'WebSite',
    '@id': `${domain}/#website`,
    url: `${domain}/`,
    name: ACCOMMODATION.name,
    alternateName: [SITE_CONFIG.name, 'Chalé JK Piri'],
    inLanguage: 'pt-BR',
    publisher: {
      '@id': `${domain}/#lodging`,
    },
  };

  const logoObject = {
    '@type': 'ImageObject',
    '@id': `${domain}/#logo`,
    url: toAbsoluteUrl('/logo.webp'),
    contentUrl: toAbsoluteUrl('/logo.webp'),
    caption: ACCOMMODATION.name,
  };

  const lodgingBusiness: Record<string, unknown> = {
    '@type': 'LodgingBusiness',
    '@id': `${domain}/#lodging`,
    name: ACCOMMODATION.name,
    alternateName: [SITE_CONFIG.name, 'Chalé JK Piri'],
    url: `${domain}/`,
    ...(telephone ? { telephone } : {}),
    logo: logoObject,
    image: images,
    description: SITE_CONFIG.description,
    checkinTime: ACCOMMODATION.checkInTime.value ?? '14:00',
    checkoutTime: ACCOMMODATION.checkOutTime.value ?? '11:00',
    petsAllowed: false,
    currenciesAccepted: PRICING_CONFIG.currency,
    paymentAccepted: 'Pix, Dinheiro, Cartão de Crédito',
    knowsLanguage: 'pt-BR',
    address: {
      '@type': 'PostalAddress',
      addressLocality: SITE_CONFIG.location.city,
      addressRegion: SITE_CONFIG.location.stateCode,
      addressCountry: 'BR',
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: SITE_CONFIG.location.coordinates.latitude,
      longitude: SITE_CONFIG.location.coordinates.longitude,
    },
    ...(SITE_CONFIG.location.googleMapsUrl
      ? { hasMap: SITE_CONFIG.location.googleMapsUrl }
      : {}),
    sameAs: [
      SITE_CONFIG.contact.instagramUrl,
      SITE_CONFIG.bookingChannels.airbnbUrl,
    ],
    amenityFeature: confirmedAmenities,
    containsPlace: {
      '@id': `${domain}/#accommodation`,
    },
  };

  const accommodation = {
    '@type': 'Accommodation',
    '@id': `${domain}/#accommodation`,
    name: `${SITE_CONFIG.name} — Acomodação para Casal`,
    accommodationCategory: ACCOMMODATION.propertyType,
    description: ACCOMMODATION.fullDescription,
    image: images,
    petsAllowed: false,
    floorSize: {
      '@type': 'QuantitativeValue',
      value: ACCOMMODATION.areaSqm.value ?? 100,
      unitCode: 'MTK',
    },
    numberOfRooms: ACCOMMODATION.bedrooms.value ?? 1,
    numberOfBedrooms: ACCOMMODATION.bedrooms.value ?? 1,
    numberOfBathroomsTotal: ACCOMMODATION.bathrooms.value ?? 1,
    occupancy: {
      '@type': 'QuantitativeValue',
      maxValue: ACCOMMODATION.maxGuests.value ?? 2,
      unitText: 'adultos',
    },
    bed: {
      '@type': 'BedDetails',
      numberOfBeds: ACCOMMODATION.beds.value ?? 1,
      typeOfBed: ACCOMMODATION.bedType.value ?? 'Queen size',
    },
    amenityFeature: confirmedAmenities,
  };

  return { domain, images, website, lodgingBusiness, accommodation };
}

export function buildHomeStructuredData(
  pageTitle = SITE_CONFIG.homeTitle,
) {
  const { domain, images, website, lodgingBusiness, accommodation } =
    buildSharedLodgingContext();

  return {
    '@context': 'https://schema.org',
    '@graph': [
      website,
      {
        '@type': 'WebPage',
        '@id': `${domain}/#webpage`,
        url: `${domain}/`,
        name: pageTitle,
        description: SITE_CONFIG.description,
        inLanguage: 'pt-BR',
        isPartOf: {
          '@id': `${domain}/#website`,
        },
        about: {
          '@id': `${domain}/#lodging`,
        },
        primaryImageOfPage: {
          '@type': 'ImageObject',
          url: images[0],
        },
      },
      lodgingBusiness,
      accommodation,
    ],
  };
}

export function serializeHomeStructuredData(pageTitle?: string): string {
  return JSON.stringify(buildHomeStructuredData(pageTitle), null, 2);
}

export function buildPromotionStructuredData(
  campaign: PromotionCampaign,
  extraBlockedPeriods: AvailabilityBlock[] = [],
) {
  const { domain, images, website, lodgingBusiness, accommodation } =
    buildSharedLodgingContext();

  const canonicalPath = campaign.seo.canonicalPath.startsWith('/')
    ? campaign.seo.canonicalPath
    : `/${campaign.seo.canonicalPath}`;
  const pageUrl = `${domain}${canonicalPath}`;

  const heroGalleryItem = campaign.theme.heroImageSlug
    ? GALLERY_ITEMS.find((item) => item.slug === campaign.theme.heroImageSlug)
    : undefined;
  const primaryImageUrl = heroGalleryItem
    ? toAbsoluteUrl(heroGalleryItem.sources.medium)
    : images[0];

  const blockedPeriods = getAllBlockedPeriods(extraBlockedPeriods);
  const effectiveStatus = resolveEffectivePromotionStatus(
    campaign,
    undefined,
    blockedPeriods,
  );
  const isOfferActive =
    EFFECTIVE_FEATURES.promotionsEnabled &&
    effectiveStatus === 'active' &&
    typeof campaign.totalPriceCents === 'number' &&
    campaign.totalPriceCents > 0;

  const breadcrumbName =
    campaign.id === 'reveillon-2027' ? 'Réveillon em Pirenópolis' : campaign.name;

  const breadcrumbList = {
    '@type': 'BreadcrumbList',
    '@id': `${pageUrl}#breadcrumb`,
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Início',
        item: `${domain}/`,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: breadcrumbName,
        item: pageUrl,
      },
    ],
  };

  let offerEntity: Record<string, unknown> | null = null;
  if (isOfferActive && campaign.totalPriceCents) {
    const minNights =
      campaign.minimumNights ??
      campaign.flexibleDates?.mainPackageNights ??
      PRICING_CONFIG.reveillonPackage.minimumNights;
    const mainPackageNights =
      campaign.flexibleDates?.mainPackageNights ?? minNights;
    const nightlyRateCents =
      campaign.flexibleDates?.nightlyRateCents ??
      Math.round(campaign.totalPriceCents / mainPackageNights);
    const capacity = campaign.capacity ?? PRICING_CONFIG.capacityAdults;

    const flexibleDescription = campaign.flexibleDates
      ? `Estadia mínima de ${minNights} noites com entrada elegível a partir de ${formatIsoDateBR(campaign.flexibleDates.firstEligibleCheckIn)} e inclusão obrigatória da noite de ${formatIsoDateBR(campaign.flexibleDates.mandatoryTurnNight)}, para até ${capacity} adultos.`
      : `Estadia mínima de ${minNights} noites para até ${capacity} adultos.`;

    offerEntity = {
      '@type': 'Offer',
      '@id': `${pageUrl}#offer`,
      name: `${campaign.name} — Pacote mínimo de ${mainPackageNights} noites`,
      description: flexibleDescription,
      url: pageUrl,
      price: (campaign.totalPriceCents / 100).toFixed(2),
      priceCurrency: PRICING_CONFIG.currency,
      eligibleQuantity: {
        '@type': 'QuantitativeValue',
        value: mainPackageNights,
        unitCode: 'DAY',
        unitText: 'noites',
      },
      priceSpecification: {
        '@type': 'UnitPriceSpecification',
        price: (nightlyRateCents / 100).toFixed(2),
        priceCurrency: PRICING_CONFIG.currency,
        referenceQuantity: {
          '@type': 'QuantitativeValue',
          value: 1,
          unitCode: 'DAY',
          unitText: 'noite',
        },
      },
      offeredBy: {
        '@id': `${domain}/#lodging`,
      },
      itemOffered: {
        '@id': `${domain}/#accommodation`,
      },
    };

    lodgingBusiness.makesOffer = {
      '@id': `${pageUrl}#offer`,
    };
  }

  const webPage: Record<string, unknown> = {
    '@type': 'WebPage',
    '@id': `${pageUrl}#webpage`,
    url: pageUrl,
    name: campaign.seo.title,
    description: campaign.seo.description,
    inLanguage: 'pt-BR',
    isPartOf: {
      '@id': `${domain}/#website`,
    },
    about: {
      '@id': `${domain}/#lodging`,
    },
    breadcrumb: {
      '@id': `${pageUrl}#breadcrumb`,
    },
    primaryImageOfPage: {
      '@type': 'ImageObject',
      url: primaryImageUrl,
    },
    ...(offerEntity ? { mainEntity: { '@id': `${pageUrl}#offer` } } : {}),
  };

  return {
    '@context': 'https://schema.org',
    '@graph': [
      website,
      webPage,
      breadcrumbList,
      lodgingBusiness,
      accommodation,
      ...(offerEntity ? [offerEntity] : []),
    ],
  };
}

export function serializePromotionStructuredData(
  campaign: PromotionCampaign,
  extraBlockedPeriods: AvailabilityBlock[] = [],
): string {
  return JSON.stringify(
    buildPromotionStructuredData(campaign, extraBlockedPeriods),
    null,
    2,
  );
}

export function buildPrivacyStructuredData() {
  const domain = SITE_CONFIG.domain;
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Início',
        item: `${domain}/`,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Política de Privacidade',
        item: `${domain}/privacidade`,
      },
    ],
  };
}

export function serializePrivacyStructuredData(): string {
  return JSON.stringify(buildPrivacyStructuredData(), null, 2);
}
