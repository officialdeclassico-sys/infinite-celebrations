import React, {useState} from 'react';
import {Download, X} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';
import {NeumorphicPressable} from './NeumorphicPressable';

export const PWAInstallButton: React.FC = () => {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <NeumorphicPressable
        onActivate={() => {
          void install();
        }}
        aria-label="Install Infinite Celebrations app"
        className="neu-cta-secondary type-btn-secondary inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-[#128DF0]"
      >
        <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
        <span className="whitespace-nowrap">Install App</span>
      </NeumorphicPressable>
    );
  }

  if (isIOS) {
    return (
      <>
        <NeumorphicPressable
          onActivate={() => setShowIOSGuide(true)}
          aria-label="Install Infinite Celebrations on iOS"
          className="neu-cta-secondary type-btn-secondary inline-flex min-h-[44px] shrink-0 items-center justify-center gap-1.5 rounded-full px-3.5 py-2 text-[#128DF0]"
        >
          <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="whitespace-nowrap">Install App</span>
        </NeumorphicPressable>

        {showIOSGuide && (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#102342]/30 p-4 backdrop-blur-[2px]"
          >
            <div className="neu-surface w-full max-w-sm rounded-[24px] p-6 text-[#102342]">
              <div className="flex items-start justify-between gap-3">
                <h2 id="ios-install-title" className="type-section-heading text-[#102342]">
                  Install Infinite Celebrations
                </h2>
                <NeumorphicPressable
                  onActivate={() => setShowIOSGuide(false)}
                  aria-label="Close install instructions"
                  className="neu-icon-tile neu-interactive flex h-9 w-9 items-center justify-center rounded-full text-[#4C6282]"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </NeumorphicPressable>
              </div>
              <p className="type-card-description mt-3 text-[#4C6282]">
                1. Tap the <strong className="font-bold text-[#102342]">Share</strong> button in
                your Safari toolbar.
                <br />
                2. Scroll down and tap{' '}
                <strong className="font-bold text-[#102342]">Add to Home Screen</strong>.
              </p>
              <NeumorphicPressable
                onActivate={() => setShowIOSGuide(false)}
                className="neu-cta-primary type-btn-primary mt-5 flex min-h-[44px] w-full items-center justify-center rounded-full px-4 py-2.5 text-white"
              >
                Got it
              </NeumorphicPressable>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
