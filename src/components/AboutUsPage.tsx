import React, {useEffect, useState} from 'react';
import {Check} from 'lucide-react';
import {
  defaultContactAdapter,
  normalizeContactAdminConfig,
  type ContactAdminConfig,
  type ContactBackendAdapter,
} from '../utils/contact';
import {
  AboutGiftStoryIllustration,
  AboutMissionTargetIllustration,
  AboutOfferPhoneCakeIllustration,
  AboutRibbonHeartBannerIllustration,
  AboutTeamHeaderIllustration,
  AboutWhyShieldIllustration,
  MyMomentsSubtitleHeartIcon,
} from './CelebrationIllustrations';
import {NeumorphicPressable} from './NeumorphicPressable';
import {PageHeader} from './PageHeader';
import {SocialLinksSection} from './SocialLinksSection';

interface AboutUsPageProps {
  onBack: () => void;
  onExplore: () => void;
  backendAdapter?: ContactBackendAdapter;
}

const WHY_CHOOSE_US_ITEMS = [
  {id: 'templates', label: 'Beautiful & customizable templates', hasHeart: false},
  {id: 'easy-share', label: 'Easy to use and share', hasHeart: false},
  {id: 'every-occasion', label: 'Perfect for every occasion', hasHeart: false},
  {id: 'love', label: 'Designed with love', hasHeart: true},
] as const;

export const AboutUsPage: React.FC<AboutUsPageProps> = ({
  onBack,
  onExplore,
  backendAdapter = defaultContactAdapter,
}) => {
  const [adminConfig, setAdminConfig] = useState<ContactAdminConfig>(() =>
    normalizeContactAdminConfig(null),
  );

  useEffect(() => {
    let active = true;
    void backendAdapter
      .fetchAdminConfig()
      .then((config) => {
        if (!active) return;
        setAdminConfig(normalizeContactAdminConfig(config));
      })
      .catch(() => {
        // Retain safe unconfigured defaults if admin settings lookup fails
      });
    return () => {
      active = false;
    };
  }, [backendAdapter]);

  return (
    <div
      data-screen="about"
      className="min-h-[100dvh] w-full pb-[calc(94px+env(safe-area-inset-bottom))]"
    >
      <div className="mx-auto w-full max-w-[780px] px-3 pt-3.5 min-[375px]:px-3.5 sm:px-8 sm:pt-6">
        {/* Top Header: single-line heading & subtitle alongside team illustration */}
        <PageHeader
          onBack={onBack}
          className="page-header--center-y !gap-2 sm:!gap-3"
          title="About Our Journey"
          titleClassName="whitespace-nowrap !text-[clamp(15px,4.5vw,31px)] !leading-[1.12]"
          subtitle={
            <>
              <span>Together, we create unforgettable memories</span>
              <MyMomentsSubtitleHeartIcon className="ml-0.5 inline-block h-[10.5px] w-[11.5px] align-[-1.5px] sm:ml-1 sm:h-[15px] sm:w-[16px] sm:align-[-2px]" />
              <span className="sr-only"> 💙</span>
            </>
          }
          subtitleClassName="whitespace-nowrap !text-[clamp(8.5px,2.35vw,15px)] !leading-[1.25] !mt-1 sm:!mt-1.5"
          illustration={
            <AboutTeamHeaderIllustration className="-mr-1.5 h-[54px] w-[60px] min-[390px]:-mr-1 min-[390px]:h-[64px] min-[390px]:w-[74px] sm:mr-0 sm:h-[108px] sm:w-[122px] md:h-[120px] md:w-[136px]" />
          }
        />

        <main className="space-y-4 sm:space-y-5">
          {/* Card 1: Our Story */}
          <section aria-labelledby="about-our-story-heading">
            <div className="neu-surface rounded-[24px] px-4 py-4 sm:rounded-[28px] sm:px-7 sm:py-5.5">
              <div className="flex items-center gap-3.5 sm:gap-7">
                <AboutGiftStoryIllustration className="h-[92px] w-[110px] shrink-0 sm:h-[132px] sm:w-[156px]" />
                <div className="min-w-0 flex-1">
                  <h2
                    id="about-our-story-heading"
                    className="text-[18px] font-extrabold leading-tight tracking-[-0.02em] text-[#102342] sm:text-[22px]"
                  >
                    Our Story
                  </h2>
                  <p className="mt-1.5 text-[12.5px] font-medium leading-[1.48] text-[#4C6282] sm:mt-2 sm:text-[14.5px]">
                    <span className="font-bold text-[#253E63]">Infinite Celebrations</span> was
                    born from a simple idea — to turn life&apos;s special moments into{' '}
                    <span className="font-bold text-[#253E63]">unforgettable memories</span>, no
                    matter where you are.
                  </p>
                  <div
                    className="mt-2.5 h-[3.5px] w-14 rounded-full bg-gradient-to-r from-[#128DF0] to-[#68C4FF] sm:mt-3.5 sm:w-16"
                    aria-hidden="true"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Card 2: What We Offer */}
          <section aria-labelledby="about-what-we-offer-heading">
            <div className="neu-surface rounded-[24px] px-4 py-4 sm:rounded-[28px] sm:px-7 sm:py-5.5">
              <div className="flex items-center gap-3.5 sm:gap-7">
                <div className="min-w-0 flex-1">
                  <h2
                    id="about-what-we-offer-heading"
                    className="text-[18px] font-extrabold leading-tight tracking-[-0.02em] text-[#102342] sm:text-[22px]"
                  >
                    What We Offer
                  </h2>
                  <p className="mt-1.5 text-[12.5px] font-medium leading-[1.48] text-[#4C6282] sm:mt-2 sm:text-[14.5px]">
                    From birthday templates to heartfelt love notes,{' '}
                    <span className="font-bold text-[#253E63]">Infinite Celebrations</span> helps
                    you <span className="font-bold text-[#253E63]">create, customize and share</span>{' '}
                    beautiful digital celebrations.
                  </p>
                  <div
                    className="mt-2.5 h-[3.5px] w-14 rounded-full bg-gradient-to-r from-[#128DF0] to-[#68C4FF] sm:mt-3.5 sm:w-16"
                    aria-hidden="true"
                  />
                </div>
                <AboutOfferPhoneCakeIllustration className="h-[100px] w-[114px] shrink-0 sm:h-[138px] sm:w-[158px]" />
              </div>
            </div>
          </section>

          {/* Card 3: Our Mission */}
          <section aria-labelledby="about-our-mission-heading">
            <div className="neu-surface rounded-[24px] px-4 py-4 sm:rounded-[28px] sm:px-7 sm:py-5.5">
              <div className="flex items-center gap-3.5 sm:gap-7">
                <AboutMissionTargetIllustration className="h-[92px] w-[106px] shrink-0 sm:h-[132px] sm:w-[152px]" />
                <div className="min-w-0 flex-1">
                  <h2
                    id="about-our-mission-heading"
                    className="text-[18px] font-extrabold leading-tight tracking-[-0.02em] text-[#102342] sm:text-[22px]"
                  >
                    Our Mission
                  </h2>
                  <p className="mt-1.5 text-[12.5px] font-medium leading-[1.48] text-[#4C6282] sm:mt-2 sm:text-[14.5px]">
                    Our <span className="font-bold text-[#253E63]">mission</span> is to spread
                    happiness, one celebration at a time. We aim to bring people{' '}
                    <span className="font-bold text-[#253E63]">closer</span>, create{' '}
                    <span className="font-bold text-[#253E63]">lasting</span> memories and make
                    every <span className="font-bold text-[#253E63]">occasion</span> extraordinary.
                  </p>
                  <div
                    className="mt-2.5 h-[3.5px] w-14 rounded-full bg-gradient-to-r from-[#128DF0] to-[#68C4FF] sm:mt-3.5 sm:w-16"
                    aria-hidden="true"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Card 4: Why Choose Us */}
          <section aria-labelledby="about-why-choose-us-heading">
            <div className="neu-surface rounded-[24px] px-4 py-4 sm:rounded-[28px] sm:px-7 sm:py-5.5">
              <div className="flex items-center gap-3 sm:gap-7">
                <div className="min-w-0 flex-1">
                  <h2
                    id="about-why-choose-us-heading"
                    className="text-[18px] font-extrabold leading-tight tracking-[-0.02em] text-[#102342] sm:text-[22px]"
                  >
                    Why Choose Us
                  </h2>
                  <ul className="mt-2 space-y-1.5 sm:mt-2.5 sm:space-y-2">
                    {WHY_CHOOSE_US_ITEMS.map((item) => (
                      <li
                        key={item.id}
                        className="flex items-center gap-2 text-[12.5px] font-medium leading-snug text-[#4C6282] sm:text-[14.5px]"
                      >
                        <span
                          className="flex h-[17px] w-[17px] shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-[#2CA6FB] to-[#0D82E6] text-white shadow-[0_2px_6px_rgba(14,130,230,0.35)] sm:h-[19px] sm:w-[19px]"
                          aria-hidden="true"
                        >
                          <Check className="h-[11px] w-[11px] sm:h-3 sm:w-3" strokeWidth={3} />
                        </span>
                        <span className="min-w-0">
                          {item.label}
                          {item.hasHeart && (
                            <>
                              <MyMomentsSubtitleHeartIcon className="ml-1 inline-block h-[13px] w-[14px] align-[-2px] sm:h-[15px] sm:w-[16px]" />
                              <span className="sr-only"> 💙</span>
                            </>
                          )}
                        </span>
                      </li>
                    ))}
                  </ul>
                  <div
                    className="mt-3 h-[3.5px] w-14 rounded-full bg-gradient-to-r from-[#128DF0] to-[#68C4FF] sm:mt-3.5 sm:w-16"
                    aria-hidden="true"
                  />
                </div>
                <AboutWhyShieldIllustration className="h-[100px] w-[108px] shrink-0 sm:h-[138px] sm:w-[152px]" />
              </div>
            </div>
          </section>

          {/* Card 5: Celebrate More, Worry Less! */}
          <section aria-labelledby="about-celebrate-more-heading">
            <div className="neu-surface rounded-[24px] px-3.5 py-3.5 sm:rounded-[28px] sm:px-6 sm:py-4.5">
              <div className="flex items-center gap-3.5 sm:gap-6">
                <div className="flex shrink-0 items-center justify-center rounded-[18px] bg-gradient-to-br from-[#E2EEFC] to-[#D4E6FA] px-2 py-1.5 shadow-[inset_2px_2px_6px_rgba(166,192,224,0.38),inset_-2px_-2px_6px_rgba(255,255,255,0.8)] sm:rounded-[22px] sm:px-3 sm:py-2">
                  <AboutRibbonHeartBannerIllustration className="h-[72px] w-[112px] sm:h-[96px] sm:w-[152px]" />
                </div>
                <div className="min-w-0 flex-1">
                  <h2
                    id="about-celebrate-more-heading"
                    className="text-[16.5px] font-extrabold leading-tight tracking-[-0.02em] text-[#102342] sm:text-[20px]"
                  >
                    Celebrate More, Worry Less!
                  </h2>
                  <p className="mt-1 text-[12px] font-medium leading-[1.45] text-[#4C6282] sm:mt-1.5 sm:text-[14px]">
                    Join <span className="font-bold text-[#253E63]">our growing community</span> and
                    make every moment special with{' '}
                    <span className="font-bold text-[#253E63]">Infinite Celebrations</span>.
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* Primary CTA: Explore Now */}
          <div className="pt-0.5 sm:pt-1">
            <NeumorphicPressable
              onActivate={onExplore}
              className="neu-cta-primary type-btn-primary flex min-h-[48px] w-full items-center justify-center rounded-full px-6 py-3 text-[16px] font-extrabold text-white sm:min-h-[54px] sm:text-[18px]"
            >
              Explore Now
            </NeumorphicPressable>
          </div>

          {/* Reusable Social Media Section below Explore Now */}
          <div className="pt-1 sm:pt-2">
            <SocialLinksSection
              heading="Connect With Us"
              subtitle="Stay connected for more magical moments!"
              headingId="connect-with-us-heading"
              socialUrls={adminConfig.socialUrls}
            />
          </div>
        </main>
      </div>
    </div>
  );
};
