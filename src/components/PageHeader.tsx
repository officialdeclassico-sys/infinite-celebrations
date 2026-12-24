import React from 'react';
import {ChevronLeft} from 'lucide-react';
import {NeumorphicPressable} from './NeumorphicPressable';

export interface PageHeaderProps {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  onBack?: () => void;
  backAriaLabel?: string;
  action?: React.ReactNode;
  illustration?: React.ReactNode;
  titleId?: string;
  headingAs?: 'h1' | 'h2';
  className?: string;
  titleClassName?: string;
  subtitleClassName?: string;
}

/**
 * Reusable global page header implementing the Infinite Celebrations
 * master header design system (reference: Explore page).
 */
export const PageHeader: React.FC<PageHeaderProps> = ({
  title,
  subtitle,
  onBack,
  backAriaLabel = 'Go back',
  action,
  illustration,
  titleId,
  headingAs = 'h1',
  className = '',
  titleClassName = '',
  subtitleClassName = '',
}) => {
  const HeadingTag = headingAs;
  const hasSubtitle = subtitle !== undefined && subtitle !== null && subtitle !== '';
  const centerSingleLineWithBack = Boolean(onBack && !hasSubtitle);

  return (
    <header className={`page-header page-header--center-y relative !gap-2 sm:!gap-3 ${className}`}>
      <div className="page-header-leading relative z-10">
        {onBack && (
          <NeumorphicPressable
            onActivate={onBack}
            aria-label={backAriaLabel}
            className="page-header-back-btn neu-interactive"
          >
            <ChevronLeft
              className="page-header-back-icon"
              strokeWidth={2.5}
              aria-hidden="true"
            />
          </NeumorphicPressable>
        )}

        <div
          className={`page-header-text-group ${
            centerSingleLineWithBack
              ? 'page-header-text-group--centered'
              : onBack
                ? 'page-header-text-group--with-back'
                : ''
          }`}
        >
          <HeadingTag
            id={titleId}
            className={`page-header-title whitespace-nowrap !text-[clamp(15px,4.5vw,31px)] !leading-[1.12] ${titleClassName}`}
          >
            {title}
          </HeadingTag>

          {hasSubtitle && (
            <p className={`page-header-subtitle whitespace-nowrap !text-[clamp(8.5px,2.35vw,15px)] !leading-[1.25] !mt-1 sm:!mt-1.5 ${subtitleClassName}`}>
              {subtitle}
            </p>
          )}
        </div>
      </div>

      {(action || illustration) && (
        <div className="relative z-10 flex shrink-0 flex-col items-end gap-1.5">
          {action}
          {illustration && (
            <div className="pointer-events-none shrink-0">
              {illustration}
            </div>
          )}
        </div>
      )}
    </header>
  );
};
