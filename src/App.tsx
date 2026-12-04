/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { UploadModal } from './components/UploadModal';
import { LumenProvider, useLumen } from './context/LumenContext';
import {
  ForgotPasswordPage,
  SignInPage,
  SignUpPage,
  ResetPasswordPage,
} from './pages/AuthPages';
import { ChannelPage } from './pages/ChannelPage';
import { CreatorStudioPage } from './pages/CreatorStudioPage';
import { DiscoverPage } from './pages/DiscoverPage';
import { ExplorePage } from './pages/ExplorePage';
import { LibraryPage } from './pages/LibraryPage';
import { ReelsPage } from './pages/ReelsPage';
import { SearchPage } from './pages/SearchPage';
import { SettingsPage } from './pages/SettingsPage';
import { WatchPage } from './pages/WatchPage';

const LumenShell: React.FC = () => {
  const { screen } = useLumen();

  if (screen === 'signin') return <SignInPage />;
  if (screen === 'signup') return <SignUpPage />;
  if (screen === 'forgot-password') return <ForgotPasswordPage />;
  if (screen === 'reset-password') return <ResetPasswordPage />;

  const renderPage = () => {
    switch (screen) {
      case 'discover':
        return <DiscoverPage />;
      case 'explore':
        return <ExplorePage />;
      case 'reels':
        return <ReelsPage />;
      case 'library':
        return <LibraryPage />;
      case 'watch':
        return <WatchPage />;
      case 'channel':
        return <ChannelPage />;
      case 'creator-studio':
        return <CreatorStudioPage />;
      case 'search':
        return <SearchPage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <DiscoverPage />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface text-on-surface font-body-md text-body-md">
      <Navbar />
      <main className="w-full flex-1 pt-16 bg-surface">{renderPage()}</main>
      <Footer />
      <UploadModal />
    </div>
  );
};

export default function App() {
  return (
    <LumenProvider>
      <LumenShell />
    </LumenProvider>
  );
}
