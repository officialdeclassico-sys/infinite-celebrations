import React, {useState} from 'react';
import {SOCIAL_PLATFORM_ORDER, type SocialPlatformId} from '../utils/contact';
import {
  ContactFollowUsersIcon,
  FacebookBrandIcon,
  InstagramBrandIcon,
  LinkedInBrandIcon,
  XBrandIcon,
  YouTubeBrandIcon,
} from './CelebrationIllustrations';

export function renderSocialBrandIcon(platformId: SocialPlatformId) {
  const cls = 'h-7 w-7 sm:h-8 sm:w-8';
  switch (platformId) {
    case 'instagram':
      return <InstagramBrandIcon className={cls} />;
    case 'youtube':
      return <YouTubeBrandIcon className={cls} />;
    case 'facebook':
      return <FacebookBrandIcon className={cls} />;
    case 'x':
      return <XBrandIcon className={cls} />;
    case 'linkedin':
      return <LinkedInBrandIcon className={cls} />;
  }
}

interface SocialLinksSectionProps {
  heading?: string;
  subtitle?: string;
  headingId?: string;
  socialUrls: Record<SocialPlatformId, string | null>;
  className?: string;
  onUnconfiguredSelect?: (message: string) => void;
}

export const SocialLinksSection: React.FC<SocialLinksSectionProps> = ({
  heading = 'Follow Us',
  subtitle = 'Stay connected for more magical moments!',
  headingId = 'social-links-heading',
  socialUrls,
  className = '',
  onUnconfiguredSelect,
}) => {
  const [internalNotice, setInternalNotice] = useState<string | null>(null);

  const handleUnconfiguredClick = (platformLabel: string) => {
    const msg = `${platformLabel} profile link is not configured in admin settings yet.`;
    if (onUnconfiguredSelect) {
      onUnconfiguredSelect(msg);
    } else {
      setInternalNotice(msg);
    }
  };

  return (
    <section aria-labelledby={headingId} className={className}>
      <div className="flex items-center gap-3">
        <ContactFollowUsersIcon className="h-7 w-9 shrink-0 sm:h-8 sm:w-10" />
        <div className="min-w-0">
          <h2
            id={headingId}
            className="text-[16px] font-extrabold leading-tight text-[#102342] sm:text-[18px]"
          >
            {heading}
          </h2>
          {subtitle && (
            <p className="mt-0.5 text-[11.5px] font-medium leading-snug text-[#4C6282] sm:text-[13px]">
              {subtitle}
            </p>
          )}
        </div>
      </div>

      <div className="mt-3.5 grid grid-cols-5 gap-2.5 sm:mt-4 sm:gap-4">
        {SOCIAL_PLATFORM_ORDER.map((platform) => {
          const profileUrl = socialUrls[platform.id];
          if (profileUrl) {
            return (
              <a
                key={platform.id}
                href={profileUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Follow Infinite Celebrations on ${platform.label}`}
                className="neu-icon-tile neu-interactive flex aspect-square max-h-[64px] w-full items-center justify-center rounded-[15px] sm:rounded-[18px]"
              >
                {renderSocialBrandIcon(platform.id)}
              </a>
            );
          }

          return (
            <button
              key={platform.id}
              type="button"
              data-configured="false"
              aria-label={`${platform.label} profile (not configured)`}
              onClick={() => handleUnconfiguredClick(platform.label)}
              className="neu-icon-tile neu-interactive flex aspect-square max-h-[64px] w-full items-center justify-center rounded-[15px] opacity-90 transition-opacity hover:opacity-100 sm:rounded-[18px]"
            >
              {renderSocialBrandIcon(platform.id)}
            </button>
          );
        })}
      </div>

      {!onUnconfiguredSelect && internalNotice && (
        <div
          role="status"
          aria-live="polite"
          className="neu-card-compact mt-3 flex items-center justify-between gap-3 rounded-[14px] px-3.5 py-2.5 text-[12px] font-medium text-[#4C6282] sm:text-[12.5px]"
        >
          <span>{internalNotice}</span>
          <button
            type="button"
            onClick={() => setInternalNotice(null)}
            className="shrink-0 cursor-pointer font-bold text-[#128DF0] focus-visible:outline-2 focus-visible:outline-[#128DF0]"
          >
            Dismiss
          </button>
        </div>
      )}
    </section>
  );
};
