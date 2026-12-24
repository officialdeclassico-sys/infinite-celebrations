import React from 'react';
import {WifiOff} from 'lucide-react';
import {useOnlineStatus} from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className="neu-surface type-meta-supporting fixed bottom-20 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-full px-4 py-2 text-[#102342]"
    >
      <WifiOff className="h-3.5 w-3.5 text-[#128DF0]" aria-hidden="true" />
      <span className="whitespace-nowrap">Offline mode — Cached app shell active</span>
    </div>
  );
};
