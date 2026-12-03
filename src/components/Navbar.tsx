import React, { useEffect, useRef, useState } from 'react';
import { useLumen } from '../context/LumenContext';
import { LUMEN_ASSETS } from '../data/lumenData';
import { ScreenId } from '../types/lumen';
import { SmartImage } from './SmartImage';

export const Navbar: React.FC = () => {
  const {
    screen,
    navigate,
    searchQuery,
    setSearchQuery,
    settings,
    toggleTheme,
    user,
    signOut,
    notifications,
    markAllNotificationsRead,
    markNotificationRead,
    setUploadModalOpen,
  } = useLumen();

  const [localSearch, setLocalSearch] = useState(searchQuery);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setLocalSearch(searchQuery);
  }, [searchQuery]);

  // Global Cmd+K / Ctrl+K shortcut to focus search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        if (searchInputRef.current) {
          searchInputRef.current.focus();
        } else {
          navigate('search');
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [navigate]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navItems: { id: ScreenId; label: string }[] = [
    { id: 'discover', label: 'Discover' },
    { id: 'explore', label: 'Explore' },
    { id: 'reels', label: 'Reels' },
    { id: 'library', label: 'Library' },
  ];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('search', { query: localSearch });
  };

  const unreadCount = notifications.filter((n) => n.unread).length;

  return (
    <header className="fixed top-0 w-full z-50 bg-surface/80 backdrop-blur-xl shadow-[0_1px_8px_rgba(0,0,0,0.06)]">
      <div className="h-16 w-full px-space-md sm:px-margin flex items-center justify-between gap-gutter">
        {/* Left: Brand & Primary Nav */}
        <div className="flex items-center gap-space-lg shrink-0">
          <button
            type="button"
            onClick={() => navigate('discover')}
            className="flex items-center gap-space-sm shrink-0 cursor-pointer"
          >
            <SmartImage
              src={LUMEN_ASSETS.logo}
              alt="Lumen Logo"
              className="h-8 w-8 rounded-lg object-contain"
              fallbackIcon="movie_filter"
            />
            <span className="font-headline-sm text-headline-sm text-on-surface tracking-tight whitespace-nowrap">
              Lumen
            </span>
          </button>

          <nav className="hidden lg:flex items-center gap-space-xs">
            {navItems.map((item) => {
              const active = screen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  aria-current={active ? 'page' : undefined}
                  onClick={() => navigate(item.id)}
                  className={
                    active
                      ? 'px-space-md py-space-xs transition-colors bg-primary-container text-on-primary-container font-bold rounded-lg whitespace-nowrap shrink-0'
                      : 'px-space-md py-space-xs rounded-lg font-label-lg text-label-lg text-on-surface-variant hover:text-on-surface transition-colors whitespace-nowrap shrink-0'
                  }
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Center: Search */}
        <form
          onSubmit={handleSearchSubmit}
          className="hidden md:flex items-center flex-1 max-w-md mx-auto bg-surface-container-low rounded-lg px-space-md py-space-sm gap-space-sm focus-within:bg-surface-container transition-colors"
        >
          <span className="material-symbols-outlined text-on-surface-variant text-body-lg">
            search
          </span>
          <input
            ref={searchInputRef}
            type="text"
            value={localSearch}
            onChange={(e) => {
              setLocalSearch(e.target.value);
              setSearchQuery(e.target.value);
            }}
            onFocus={() => {
              if (screen !== 'search') {
                // Keep typing smooth; pressing Enter goes to search
              }
            }}
            placeholder="Search films, creators, reels..."
            className="bg-transparent border-none outline-none w-full font-body-md text-body-md text-on-surface placeholder:text-on-surface-variant"
          />
          <button
            type="button"
            onClick={() => navigate('search', { query: localSearch })}
            className="font-label-sm text-label-sm text-on-surface-variant bg-surface-container-high px-space-sm py-space-xs rounded hover:text-on-surface transition-colors shrink-0"
            title="Open Search"
          >
            ⌘K
          </button>
        </form>

        {/* Right: Actions */}
        <div className="flex items-center gap-space-sm shrink-0">
          <button
            type="button"
            onClick={() => {
              navigate('creator-studio');
              setUploadModalOpen(true);
            }}
            className="flex items-center gap-space-xs bg-primary-container text-on-primary-container hover:bg-primary hover:text-on-primary px-space-md py-space-sm rounded-lg font-label-lg text-label-lg transition-colors whitespace-nowrap shrink-0"
          >
            <span className="material-symbols-outlined text-body-lg">add_circle</span>
            <span className="hidden xl:inline">Create</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('creator-studio')}
            className={`hidden sm:inline px-space-sm py-space-xs font-label-lg text-label-lg transition-colors whitespace-nowrap shrink-0 rounded-lg ${
              screen === 'creator-studio'
                ? 'text-primary bg-surface-container-high'
                : 'text-on-surface-variant hover:text-on-surface'
            }`}
          >
            Creator Studio
          </button>

          {/* Notifications */}
          <div className="relative" ref={notifRef}>
            <button
              type="button"
              aria-label="Notifications"
              onClick={() => {
                setNotifOpen((o) => !o);
                setProfileOpen(false);
              }}
              className="relative p-space-sm rounded-full text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors"
            >
              <span className="material-symbols-outlined">notifications</span>
              {unreadCount > 0 && (
                <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-tertiary-container" />
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 top-full mt-2 w-80 bg-surface-container rounded-xl shadow-2xl p-space-md z-50 border border-outline-variant/20 flex flex-col gap-space-sm">
                <div className="flex items-center justify-between pb-space-xs border-b border-outline-variant/20">
                  <span className="font-headline-sm text-headline-sm text-on-surface">
                    Notifications
                  </span>
                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="font-label-sm text-label-sm text-primary hover:underline"
                    >
                      Mark all read
                    </button>
                  )}
                </div>
                <div className="flex flex-col gap-space-xs max-h-72 overflow-y-auto">
                  {notifications.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        markNotificationRead(n.id);
                        setNotifOpen(false);
                        navigate(n.targetScreen, {
                          videoId: n.targetScreen === 'watch' ? n.targetId : undefined,
                          channelId: n.targetScreen === 'channel' ? n.targetId : undefined,
                        });
                      }}
                      className={`text-left p-space-sm rounded-lg transition-colors flex flex-col gap-0.5 ${
                        n.unread
                          ? 'bg-surface-container-high hover:bg-surface-bright'
                          : 'hover:bg-surface-container-low'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-label-md text-label-md text-on-surface truncate">
                          {n.title}
                        </span>
                        <span className="font-body-sm text-body-sm text-on-surface-variant shrink-0">
                          {n.time}
                        </span>
                      </div>
                      <span className="font-body-sm text-body-sm text-on-surface-variant line-clamp-2">
                        {n.subtitle}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Theme Toggle */}
          <button
            type="button"
            aria-label="Toggle theme"
            onClick={toggleTheme}
            className="p-space-sm rounded-full text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors"
            title={settings.theme === 'dark' ? 'Switch to Editorial Light' : 'Switch to Screening Room Dark'}
          >
            <span className="material-symbols-outlined">
              {settings.theme === 'dark' ? 'dark_mode' : 'light_mode'}
            </span>
          </button>

          {/* Mobile Menu Button */}
          <button
            type="button"
            aria-label="Menu"
            onClick={() => setMobileNavOpen((v) => !v)}
            className="lg:hidden p-space-sm rounded-full text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors"
          >
            <span className="material-symbols-outlined">
              {mobileNavOpen ? 'close' : 'menu'}
            </span>
          </button>

          {/* Profile Menu */}
          <div className="relative" ref={profileRef}>
            <button
              type="button"
              aria-label="Account menu"
              onClick={() => {
                setProfileOpen((o) => !o);
                setNotifOpen(false);
              }}
              className="rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-primary"
            >
              <SmartImage
                src={LUMEN_ASSETS.userAvatar}
                alt="Profile"
                className="w-8 h-8 rounded-full object-cover"
                fallbackIcon="person"
              />
            </button>

            {profileOpen && (
              <div className="absolute right-0 top-full mt-2 w-64 bg-surface-container rounded-xl shadow-2xl p-space-md z-50 border border-outline-variant/20 flex flex-col gap-space-sm">
                <div className="flex items-center gap-space-sm pb-space-sm border-b border-outline-variant/20">
                  <SmartImage
                    src={user.avatar}
                    alt={user.displayName}
                    className="w-10 h-10 rounded-full object-cover shrink-0"
                    fallbackIcon="person"
                  />
                  <div className="min-w-0">
                    <p className="font-label-lg text-label-lg text-on-surface truncate">
                      {user.displayName}
                    </p>
                    <p className="font-body-sm text-body-sm text-on-surface-variant truncate">
                      {user.handle}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      navigate('channel', { channelId: 'kaelen-vance' });
                    }}
                    className="flex items-center gap-space-sm px-space-sm py-space-xs rounded-lg text-on-surface hover:bg-surface-container-high transition-colors font-body-md text-body-md text-left"
                  >
                    <span className="material-symbols-outlined text-body-lg text-primary">
                      live_tv
                    </span>
                    <span>Featured Channel</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      navigate('watch');
                    }}
                    className="flex items-center gap-space-sm px-space-sm py-space-xs rounded-lg text-on-surface hover:bg-surface-container-high transition-colors font-body-md text-body-md text-left"
                  >
                    <span className="material-symbols-outlined text-body-lg text-primary">
                      play_circle
                    </span>
                    <span>Theater Player</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      navigate('library');
                    }}
                    className="flex items-center gap-space-sm px-space-sm py-space-xs rounded-lg text-on-surface hover:bg-surface-container-high transition-colors font-body-md text-body-md text-left"
                  >
                    <span className="material-symbols-outlined text-body-lg text-primary">
                      video_library
                    </span>
                    <span>Your Library</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      navigate('creator-studio');
                    }}
                    className="flex items-center gap-space-sm px-space-sm py-space-xs rounded-lg text-on-surface hover:bg-surface-container-high transition-colors font-body-md text-body-md text-left"
                  >
                    <span className="material-symbols-outlined text-body-lg text-primary">
                      analytics
                    </span>
                    <span>Creator Studio</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false);
                      navigate('settings');
                    }}
                    className="flex items-center gap-space-sm px-space-sm py-space-xs rounded-lg text-on-surface hover:bg-surface-container-high transition-colors font-body-md text-body-md text-left"
                  >
                    <span className="material-symbols-outlined text-body-lg text-primary">
                      settings
                    </span>
                    <span>Settings</span>
                  </button>
                </div>

                <div className="pt-space-xs border-t border-outline-variant/20 flex flex-col gap-1">
                  {user.signedIn ? (
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        signOut();
                      }}
                      className="flex items-center gap-space-sm px-space-sm py-space-xs rounded-lg text-secondary hover:bg-surface-container-high transition-colors font-body-md text-body-md text-left"
                    >
                      <span className="material-symbols-outlined text-body-lg">logout</span>
                      <span>Sign Out</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        navigate('signin');
                      }}
                      className="flex items-center gap-space-sm px-space-sm py-space-xs rounded-lg text-primary hover:bg-surface-container-high transition-colors font-body-md text-body-md text-left"
                    >
                      <span className="material-symbols-outlined text-body-lg">login</span>
                      <span>Sign In</span>
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileNavOpen && (
        <div className="lg:hidden bg-surface-container-low px-space-md py-space-md border-t border-outline-variant/20 flex flex-col gap-space-sm">
          <form
            onSubmit={(e) => {
              handleSearchSubmit(e);
              setMobileNavOpen(false);
            }}
            className="flex items-center bg-surface-container rounded-lg px-space-md py-space-sm gap-space-sm"
          >
            <span className="material-symbols-outlined text-on-surface-variant text-body-lg">
              search
            </span>
            <input
              type="text"
              value={localSearch}
              onChange={(e) => {
                setLocalSearch(e.target.value);
                setSearchQuery(e.target.value);
              }}
              placeholder="Search films, creators, reels..."
              className="bg-transparent border-none outline-none w-full font-body-md text-body-md text-on-surface placeholder:text-on-surface-variant"
            />
          </form>
          <div className="grid grid-cols-2 gap-space-xs">
            {navItems.map((item) => {
              const active = screen === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    navigate(item.id);
                    setMobileNavOpen(false);
                  }}
                  className={`px-space-md py-space-sm rounded-lg font-label-lg text-label-lg text-left ${
                    active
                      ? 'bg-primary-container text-on-primary-container'
                      : 'bg-surface-container text-on-surface-variant'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                navigate('creator-studio');
                setMobileNavOpen(false);
              }}
              className="px-space-md py-space-sm rounded-lg font-label-lg text-label-lg text-left bg-surface-container text-on-surface-variant"
            >
              Creator Studio
            </button>
            <button
              type="button"
              onClick={() => {
                navigate('settings');
                setMobileNavOpen(false);
              }}
              className="px-space-md py-space-sm rounded-lg font-label-lg text-label-lg text-left bg-surface-container text-on-surface-variant"
            >
              Settings
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
