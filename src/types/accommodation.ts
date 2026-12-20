export type ConfirmationStatus = 'confirmed' | 'pending' | 'unavailable';

export type ConfirmableValue<T> =
  | {
      status: 'confirmed';
      value: T;
      note?: string;
    }
  | {
      status: 'pending';
      value: null;
      note?: string;
    }
  | {
      status: 'unavailable';
      value: null;
      note?: string;
    };

export interface Accommodation {
  id: string;
  name: string;
  propertyType: string;
  shortDescription: string;
  fullDescription: string;
  maxGuests: ConfirmableValue<number>;
  maxAdults: ConfirmableValue<number>;
  allowsChildren: ConfirmableValue<boolean>;
  allowsInfants: ConfirmableValue<boolean>;
  bedrooms: ConfirmableValue<number>;
  beds: ConfirmableValue<number>;
  bedType: ConfirmableValue<string>;
  bathrooms: ConfirmableValue<number>;
  areaSqm: ConfirmableValue<number>;
  privacy: ConfirmableValue<string>;
  accessibility: ConfirmableValue<string>;
  parking: ConfirmableValue<string>;
  allowsPets: ConfirmableValue<boolean>;
  petPolicyNote?: string;
  checkInTime: ConfirmableValue<string>;
  checkOutTime: ConfirmableValue<string>;
  houseRules: ConfirmableValue<string[]>;
  cancellationPolicy: ConfirmableValue<string>;
  paymentPolicy: ConfirmableValue<string>;
}

export type AmenityCategory =
  | 'bedroom-comfort'
  | 'bathroom'
  | 'kitchen'
  | 'climate'
  | 'internet-entertainment'
  | 'outdoor'
  | 'parking'
  | 'security'
  | 'services'
  | 'accessibility';

export type AmenityIconName =
  | 'BedDouble'
  | 'Bath'
  | 'AirVent'
  | 'Sparkles'
  | 'UtensilsCrossed'
  | 'CookingPot'
  | 'FlameKindling'
  | 'Flame'
  | 'Snowflake'
  | 'Wifi'
  | 'Tv'
  | 'Trees'
  | 'Sun'
  | 'Hammock'
  | 'Car'
  | 'CarFront'
  | 'ShieldCheck'
  | 'KeyRound'
  | 'ConciergeBell'
  | 'Accessibility'
  | 'PawPrint'
  | 'Coffee'
  | 'Droplets'
  | 'Wind'
  | 'Wine'
  | 'Refrigerator'
  | 'Mic'
  | 'Route'
  | 'Camera'
  | 'Home'
  | 'Smartphone';

export interface AmenityItem {
  id: string;
  name: string;
  /** Rótulo resumido opcional para exibição na grade de destaques da página inicial */
  highlightName?: string;
  description?: string;
  category: AmenityCategory;
  icon: AmenityIconName;
  status: ConfirmationStatus;
  highlight: boolean;
  order: number;
}

export interface Attraction {
  name: string;
  distance: string;
  description: string;
  type: 'historical' | 'nature' | 'practical';
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}
