import { SITE_CONFIG } from '../config/site';
import { ACCOMMODATION } from '../data/accommodation';
import { AMENITIES } from '../data/amenities';
import { GALLERY_ITEMS } from '../data/gallery';

const FEATURED_SCHEMA_PHOTO_IDS = [
  'acc-hidromassagem',
  'acc-fachada',
  'acc-deck',
  'acc-sala',
  'acc-quarto',
  'acc-cozinha',
  'acc-banheiro',
] as const;

function toAbsoluteUrl(assetPath: string): string {
  if (/^https?:\/\//i.test(assetPath)) {
    return assetPath;
  }
  const normalizedPath = assetPath.startsWith('/') ? assetPath : `/${assetPath}`;
  return `${SITE_CONFIG.domain}${normalizedPath}`;
}

export function buildHomeStructuredData(
  pageTitle = `Chalé em Pirenópolis para Casal com Hidromassagem | ${SITE_CONFIG.name}`,
) {
  const domain = SITE_CONFIG.domain;

  const photoUrls = FEATURED_SCHEMA_PHOTO_IDS.map((id) =>
    GALLERY_ITEMS.find((item) => item.id === id),
  )
    .filter((item): item is NonNullable<typeof item> => Boolean(item))
    .map((item) => toAbsoluteUrl(item.sources.medium));

  const images =
    photoUrls.length > 0 ? photoUrls : [toAbsoluteUrl('/background.webp')];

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

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${domain}/#website`,
        url: `${domain}/`,
        name: SITE_CONFIG.name,
        inLanguage: 'pt-BR',
      },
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
      {
        '@type': 'LodgingBusiness',
        '@id': `${domain}/#lodging`,
        name: ACCOMMODATION.name,
        alternateName: SITE_CONFIG.name,
        url: `${domain}/`,
        ...(telephone ? { telephone } : {}),
        image: images,
        description: SITE_CONFIG.description,
        checkinTime: ACCOMMODATION.checkInTime.value ?? '14:00',
        checkoutTime: ACCOMMODATION.checkOutTime.value ?? '11:00',
        petsAllowed: false,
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
      },
      {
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
      },
    ],
  };
}

export function serializeHomeStructuredData(pageTitle?: string): string {
  return JSON.stringify(buildHomeStructuredData(pageTitle), null, 2);
}
