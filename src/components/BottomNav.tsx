import React from 'react';
import {Heart, Home, LayoutGrid, User} from 'lucide-react';
import {BOTTOM_NAV_ITEMS, isNavTabActive, type NavTabId} from '../utils/celebrations';
import {NeumorphicPressable} from './NeumorphicPressable';

interface BottomNavProps {
  activeTab: NavTabId;
  onSelectTab: (tabId: NavTabId) => void;
}

const NavIcon: React.FC<{id: NavTabId; active: boolean}> = ({id, active}) => {
  const iconClass = `h-[22px] w-[22px] transition-colors duration-150 ${
    active ? 'text-[#128DF0]' : 'text-[#4C6282]'
  }`;

  switch (id) {
    case 'home':
      return (
        <Home
          className={iconClass}
          strokeWidth={active ? 2.2 : 1.85}
          fill={active ? '#128DF0' : 'none'}
          aria-hidden="true"
        />
      );
    case 'explore':
      return (
        <LayoutGrid
          className={iconClass}
          strokeWidth={active ? 2.2 : 1.85}
          aria-hidden="true"
        />
      );
    case 'moments':
      return (
        <Heart
          className={iconClass}
          strokeWidth={active ? 2.2 : 1.85}
          fill={active ? '#128DF0' : 'none'}
          aria-hidden="true"
        />
      );
    case 'profile':
      return (
        <User
          className={iconClass}
          strokeWidth={active ? 2.2 : 1.85}
          fill={active ? '#128DF0' : 'none'}
          aria-hidden="true"
        />
      );
  }
};

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onSelectTab,
}) => {
  return (
    <nav
      aria-label="Primary navigation"
      className="neu-bottom-nav fixed bottom-0 left-0 right-0 z-40 w-full pb-[env(safe-area-inset-bottom)]"
    >
      <div className="mx-auto grid h-[64px] max-w-5xl grid-cols-4 items-center">
        {BOTTOM_NAV_ITEMS.map((item) => {
          const isCurrent = isNavTabActive(activeTab, item.id);
          return (
            <NeumorphicPressable
              key={item.id}
              onActivate={() => onSelectTab(item.id)}
              aria-current={isCurrent ? 'page' : undefined}
              className={`neu-nav-item flex min-h-[48px] w-full flex-col items-center justify-center gap-1 px-1 py-1.5 ${
                isCurrent ? 'text-[#128DF0]' : 'text-[#4C6282]'
              }`}
            >
              <NavIcon id={item.id} active={isCurrent} />
              <span
                className={`type-nav-label whitespace-nowrap transition-colors duration-150 ${
                  isCurrent
                    ? 'type-nav-label-active text-[#128DF0]'
                    : 'type-nav-label-inactive text-[#4C6282]'
                }`}
              >
                {item.label}
              </span>
            </NeumorphicPressable>
          );
        })}
      </div>
    </nav>
  );
};
