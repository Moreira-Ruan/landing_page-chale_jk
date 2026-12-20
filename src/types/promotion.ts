import type { AmenityIconName, FaqItem } from './accommodation';
import type { Cents, ISODateString } from './booking';

export type PromotionStatus =
  | 'draft'
  | 'scheduled'
  | 'active'
  | 'sold_out'
  | 'ended';

export interface PromotionSeo {
  title: string;
  description: string;
  canonicalPath: string;
  ogImage?: string;
}

export interface PromotionMoment {
  id: string;
  eyebrow: string;
  description: string;
  /** Slug da fotografia em gallery.ts (nunca usar foto de outro ambiente) */
  imageSlug?: string;
  /** Ícone Lucide para destaques sem fotografia */
  iconName?: AmenityIconName;
}

export interface PromotionThemeCopy {
  announcementDesktopText: string;
  announcementMobileText: string;
  bannerEyebrow: string;
  bannerTitle: string;
  bannerDescription: string;
  bannerCtaLabel: string;
  bannerImageSlug: string;
  heroEyebrow: string;
  heroTitlePrefix: string;
  heroTitleItalic: string;
  heroSubtitle: string;
  heroPrimaryCtaLabel: string;
  heroSecondaryCtaLabel: string;
  heroImageSlug: string;
  packageSectionTitle: string;
  momentsSectionTitle: string;
}

export interface PromotionCampaign {
  id: string;
  slug: string;
  name: string;
  title: string;
  subtitle: string;
  description: string;
  desktopImage: string | null;
  mobileImage: string | null;
  publishStartDate: ISODateString | null;
  publishEndDate: ISODateString | null;
  checkInDate: ISODateString | null;
  checkOutDate: ISODateString | null;
  /** Calculado dinamicamente quando checkInDate e checkOutDate estiverem definidos */
  calculatedNights: number | null;
  minimumNights: number | null;
  /** Configuração opcional para pacotes com janela flexível de entrada (ex.: Réveillon) */
  flexibleDates?: {
    firstEligibleCheckIn: ISODateString;
    mandatoryTurnNight: ISODateString;
    mainPackageNights: number;
    nightlyRateCents: Cents;
  };
  capacity: number;
  totalPriceCents: Cents | null;
  depositPercentage: number | null;
  checkInTime: string | null;
  checkOutTime: string | null;
  includedBenefits: string[];
  extraServiceIds: string[];
  specialRules: string[];
  paymentConditions: string | null;
  cancellationPolicy: string | null;
  airbnbAvailable: boolean;
  moments: PromotionMoment[];
  faqs: FaqItem[];
  whatsappMessage: string | null;
  theme: PromotionThemeCopy;
  seo: PromotionSeo;
  status: PromotionStatus;
}
