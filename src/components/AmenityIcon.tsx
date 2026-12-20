import React from 'react';
import {
  Accessibility,
  AirVent,
  Bath,
  BedDouble,
  Camera,
  Car,
  CarFront,
  Coffee,
  ConciergeBell,
  CookingPot,
  Droplets,
  Flame,
  FlameKindling,
  Home,
  KeyRound,
  Mic,
  PawPrint,
  Refrigerator,
  Route,
  ShieldCheck,
  Smartphone,
  Snowflake,
  Sparkles,
  Sun,
  Trees,
  Tv,
  UtensilsCrossed,
  Wifi,
  Wind,
  Wine,
} from 'lucide-react';
import type { AmenityIconName } from '../types/accommodation';

interface AmenityIconProps {
  name: AmenityIconName;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

/**
 * Ícone SVG de rede de descanso seguindo rigorosamente o grid 24x24 e traços do Lucide.
 */
const HammockIcon: React.FC<{
  size?: number;
  strokeWidth?: number;
  className?: string;
}> = ({ size = 24, strokeWidth = 1.65, className = '' }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    <path d="M3 5v14" />
    <path d="M21 5v14" />
    <path d="M3 8c4.5 7 13.5 7 18 0" />
    <path d="M4.5 9.8c4.2 3.2 10.8 3.2 15 0" />
  </svg>
);

export const AmenityIcon: React.FC<AmenityIconProps> = ({
  name,
  size = 24,
  strokeWidth = 1.65,
  className = '',
}) => {
  const props = {
    size,
    strokeWidth,
    className,
    'aria-hidden': true as const,
  };

  switch (name) {
    case 'BedDouble':
      return <BedDouble {...props} />;
    case 'Bath':
      return <Bath {...props} />;
    case 'AirVent':
      return <AirVent {...props} />;
    case 'Sparkles':
      return <Sparkles {...props} />;
    case 'UtensilsCrossed':
      return <UtensilsCrossed {...props} />;
    case 'CookingPot':
      return <CookingPot {...props} />;
    case 'FlameKindling':
      return <FlameKindling {...props} />;
    case 'Flame':
      return <Flame {...props} />;
    case 'Snowflake':
      return <Snowflake {...props} />;
    case 'Wifi':
      return <Wifi {...props} />;
    case 'Tv':
      return <Tv {...props} />;
    case 'Trees':
      return <Trees {...props} />;
    case 'Sun':
      return <Sun {...props} />;
    case 'Hammock':
      return (
        <HammockIcon
          size={size}
          strokeWidth={strokeWidth}
          className={className}
        />
      );
    case 'Car':
      return <Car {...props} />;
    case 'CarFront':
      return <CarFront {...props} />;
    case 'ShieldCheck':
      return <ShieldCheck {...props} />;
    case 'KeyRound':
      return <KeyRound {...props} />;
    case 'ConciergeBell':
      return <ConciergeBell {...props} />;
    case 'Accessibility':
      return <Accessibility {...props} />;
    case 'PawPrint':
      return <PawPrint {...props} />;
    case 'Coffee':
      return <Coffee {...props} />;
    case 'Droplets':
      return <Droplets {...props} />;
    case 'Wind':
      return <Wind {...props} />;
    case 'Wine':
      return <Wine {...props} />;
    case 'Refrigerator':
      return <Refrigerator {...props} />;
    case 'Mic':
      return <Mic {...props} />;
    case 'Route':
      return <Route {...props} />;
    case 'Camera':
      return <Camera {...props} />;
    case 'Home':
      return <Home {...props} />;
    case 'Smartphone':
      return <Smartphone {...props} />;
  }
};
