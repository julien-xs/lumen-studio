import React from 'react';
import { useLumen } from '../context/LumenContext';

export const Footer: React.FC = () => {
  const { navigate } = useLumen();

  return (
    <footer className="w-full bg-surface-container-low py-space-xl mt-space-xl">
      <div className="w-full px-margin flex flex-col sm:flex-row items-center justify-between gap-space-md text-on-surface-variant font-body-sm text-body-sm">
        <span>© 2027 Lumen. All rights reserved.</span>
        <div className="flex flex-wrap items-center gap-space-lg">
          <button
            type="button"
            onClick={() => navigate('settings')}
            className="hover:text-on-surface transition-colors"
          >
            Settings
          </button>
          <button
            type="button"
            onClick={() => navigate('explore')}
            className="hover:text-on-surface transition-colors"
          >
            Explore
          </button>
          <button
            type="button"
            onClick={() => navigate('creator-studio')}
            className="hover:text-on-surface transition-colors"
          >
            Creator Studio
          </button>
          <button
            type="button"
            onClick={() => navigate('channel', { channelId: 'kaelen-vance' })}
            className="hover:text-on-surface transition-colors"
          >
            Featured Channel
          </button>
          <button
            type="button"
            onClick={() => navigate('signin')}
            className="hover:text-on-surface transition-colors"
          >
            Sign In
          </button>
        </div>
      </div>
    </footer>
  );
};
