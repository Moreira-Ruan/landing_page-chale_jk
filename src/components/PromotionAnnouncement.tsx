import React from 'react';
import { ArrowRight, Sparkles } from 'lucide-react';
import type { PromotionCampaign } from '../types/promotion';

interface PromotionAnnouncementProps {
  campaign: PromotionCampaign;
  onNavigate: (path: string, hash?: string) => void;
}

export const PromotionAnnouncement: React.FC<PromotionAnnouncementProps> = ({
  campaign,
  onNavigate,
}) => {
  const targetPath = `/${campaign.slug}`;

  return (
    <div
      className="w-full bg-[#172416] text-brand-cream border-b border-[#D8BE8B]/20"
      id="promotion-announcement"
    >
      <a
        href={targetPath}
        onClick={(e) => {
          e.preventDefault();
          onNavigate(targetPath);
        }}
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 min-h-[40px] py-2 flex items-center justify-center gap-2 text-xs sm:text-[13px] font-sans font-medium tracking-wide group transition-colors hover:text-[#EFE0BD]"
        id="promotion-announcement-link"
      >
        <Sparkles
          size={14}
          strokeWidth={1.75}
          aria-hidden="true"
          className="text-[#D8BE8B] shrink-0"
        />
        <span className="hidden sm:inline">
          {campaign.theme.announcementDesktopText}
        </span>
        <span className="sm:hidden">
          {campaign.theme.announcementMobileText}
        </span>
        <ArrowRight
          size={14}
          strokeWidth={1.85}
          aria-hidden="true"
          className="text-[#D8BE8B] shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
        />
      </a>
    </div>
  );
};
