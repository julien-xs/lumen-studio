import React, { useEffect, useRef, useState } from 'react';
import { SmartImage } from '../components/SmartImage';
import { useLumen } from '../context/LumenContext';
import { LUMEN_ASSETS } from '../data/lumenData';

type SettingsTab = 'profile' | 'appearance' | 'notifications' | 'privacy' | 'playback';

const ToggleSwitch: React.FC<{
  checked: boolean;
  onChange: () => void;
  label: string;
}> = ({ checked, onChange, label }) => (
  <button
    type="button"
    role="switch"
    aria-label={label}
    aria-checked={checked}
    onClick={onChange}
    className={`w-12 h-6 rounded-full relative transition-colors shrink-0 ${
      checked ? 'bg-primary-container' : 'bg-surface-container-highest'
    }`}
  >
    <span
      className={`block w-4 h-4 rounded-full absolute top-1 transition-all ${
        checked
          ? 'left-7 bg-on-primary-container'
          : 'left-1 bg-on-surface-variant'
      }`}
    />
  </button>
);

export const SettingsPage: React.FC = () => {
  const { user, updateUser, settings, setTheme, updateSettings } = useLumen();

  const [activeTab, setActiveTab] = useState<SettingsTab>('profile');
  const [displayName, setDisplayName] = useState(user.displayName);
  const [handle, setHandle] = useState(user.handle);
  const [email, setEmail] = useState(user.email);
  const [location, setLocation] = useState(user.location);
  const [bio, setBio] = useState(user.bio);
  const [savedToast, setSavedToast] = useState(false);

  const coverInputRef = useRef<HTMLInputElement>(null);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setDisplayName(user.displayName);
    setHandle(user.handle);
    setEmail(user.email);
    setLocation(user.location);
    setBio(user.bio);
  }, [user]);

  const handleSaveProfile = () => {
    updateUser({
      displayName: displayName.trim() || user.displayName,
      handle: handle.trim() || user.handle,
      email: email.trim() || user.email,
      location: location.trim() || user.location,
      bio: bio.trim(),
    });
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 1600);
  };

  const handleImagePick = (
    e: React.ChangeEvent<HTMLInputElement>,
    field: 'avatar' | 'cover'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateUser({ [field]: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const navItems: { id: SettingsTab; label: string; icon: string; num: string }[] = [
    { id: 'profile', label: 'Profile', icon: 'person', num: '01' },
    { id: 'appearance', label: 'Appearance', icon: 'palette', num: '02' },
    { id: 'notifications', label: 'Notifications', icon: 'notifications', num: '03' },
    { id: 'privacy', label: 'Privacy', icon: 'lock', num: '04' },
    { id: 'playback', label: 'Playback', icon: 'play_circle', num: '05' },
  ];

  const isLight = settings.theme === 'light';

  return (
    <div className="flex flex-col w-full">
      <div className="w-full px-margin py-space-xl">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter items-start">
          {/* Left Category Nav */}
          <aside className="lg:col-span-3 lg:sticky lg:top-24 flex flex-col gap-space-lg">
            <div className="bg-surface-container-low rounded-xl p-space-md shadow-md">
              <div className="flex items-center gap-space-md mb-space-lg px-space-sm">
                <SmartImage
                  src={user.avatar || LUMEN_ASSETS.elenaAvatarSettings}
                  alt={user.displayName}
                  className="w-12 h-12 rounded-full object-cover shrink-0"
                  fallbackIcon="person"
                />
                <div className="min-w-0">
                  <p className="font-headline-sm text-headline-sm text-on-surface truncate">
                    {user.displayName}
                  </p>
                  <p className="font-body-sm text-body-sm text-on-surface-variant truncate">
                    {user.handle} • Curator
                  </p>
                </div>
              </div>

              <nav className="flex flex-col gap-space-xs">
                {navItems.map((item) => {
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      className={`flex items-center justify-between w-full px-space-md py-space-sm rounded-lg font-label-lg text-label-lg transition-colors text-left ${
                        active
                          ? 'bg-primary-container text-on-primary-container'
                          : 'text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
                      }`}
                    >
                      <span className="flex items-center gap-space-sm">
                        <span className="material-symbols-outlined text-body-lg">
                          {item.icon}
                        </span>
                        <span>{item.label}</span>
                      </span>
                      <span
                        className={`font-label-sm text-label-sm tabular-nums ${
                          active ? 'opacity-75' : 'opacity-50'
                        }`}
                      >
                        {item.num}
                      </span>
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Membership / Storage Card */}
            <div className="bg-surface-container-low rounded-xl p-space-md shadow-sm flex flex-col gap-space-sm">
              <div className="flex items-center justify-between">
                <span className="font-label-sm text-label-sm uppercase tracking-wider text-tertiary">
                  Lumen Studio
                </span>
                <span className="font-label-sm text-label-sm text-primary">4K Master</span>
              </div>
              <p className="font-body-sm text-body-sm text-on-surface-variant tabular-nums">
                18.4 GB of 100 GB archive used
              </p>
              <div className="w-full h-1.5 bg-surface-container-highest rounded-full overflow-hidden">
                <div
                  className="h-full bg-primary-container rounded-full"
                  style={{ width: '18.4%' }}
                />
              </div>
            </div>
          </aside>

          {/* Right Content Panel */}
          <section className="lg:col-span-9 flex flex-col gap-space-xl">
            {/* 01. PROFILE */}
            {activeTab === 'profile' && (
              <div className="flex flex-col gap-space-lg">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-space-md">
                  <div>
                    <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary">
                      01 / Identity
                    </span>
                    <h2 className="font-headline-lg text-headline-lg text-on-surface mt-space-xs">
                      Profile &amp; Curation
                    </h2>
                  </div>
                  <div className="flex items-center gap-space-sm">
                    <button
                      onClick={handleSaveProfile}
                      className="px-space-lg py-space-sm rounded-lg bg-primary-container text-on-primary-container hover:bg-primary hover:text-on-primary font-label-lg text-label-lg transition-colors shadow-sm"
                      type="button"
                    >
                      {savedToast ? 'Saved' : 'Save Changes'}
                    </button>
                  </div>
                </div>

                {/* Banner & Avatar Editor */}
                <div className="bg-surface-container rounded-xl overflow-hidden shadow-md">
                  <div className="relative h-44 w-full bg-surface-container-lowest overflow-hidden">
                    <SmartImage
                      src={user.cover || LUMEN_ASSETS.elenaBannerSettings}
                      alt="Profile cover"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-surface-container via-surface-container/40 to-transparent" />
                    <input
                      ref={coverInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleImagePick(e, 'cover')}
                    />
                    <button
                      onClick={() => coverInputRef.current?.click()}
                      className="absolute top-space-md right-space-md flex items-center gap-space-xs px-space-md py-space-xs rounded-lg bg-surface/80 backdrop-blur-md text-on-surface hover:bg-surface-container-high font-label-md text-label-md transition-colors"
                      type="button"
                    >
                      <span className="material-symbols-outlined text-body-md">
                        photo_camera
                      </span>
                      <span>Update Cover</span>
                    </button>
                  </div>

                  <div className="px-space-lg pb-space-lg -mt-12 relative flex flex-col sm:flex-row sm:items-end justify-between gap-space-md">
                    <div className="flex items-end gap-space-md">
                      <div className="relative">
                        <SmartImage
                          src={user.avatar || LUMEN_ASSETS.elenaProfileLarge}
                          alt={user.displayName}
                          className="w-24 h-24 rounded-full object-cover shadow-xl bg-surface-container-high"
                          fallbackIcon="person"
                        />
                        <input
                          ref={avatarInputRef}
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => handleImagePick(e, 'avatar')}
                        />
                        <button
                          aria-label="Change avatar"
                          onClick={() => avatarInputRef.current?.click()}
                          className="absolute bottom-0 right-0 p-space-xs rounded-full bg-primary-container text-on-primary-container hover:bg-primary hover:text-on-primary shadow-md transition-colors"
                          type="button"
                        >
                          <span className="material-symbols-outlined text-body-md">edit</span>
                        </button>
                      </div>
                      <div className="pb-space-xs">
                        <p className="font-headline-md text-headline-md text-on-surface">
                          {displayName || user.displayName}
                        </p>
                        <p className="font-body-sm text-body-sm text-on-surface-variant">
                          Film Programmer • {location || user.location}
                        </p>
                      </div>
                    </div>
                    <span className="font-label-sm text-label-sm px-space-md py-space-xs rounded-full bg-tertiary-container/20 text-tertiary self-start sm:self-end">
                      Verified Curator
                    </span>
                  </div>
                </div>

                {/* Profile Form */}
                <div className="bg-surface-container rounded-xl p-space-lg shadow-md grid grid-cols-1 md:grid-cols-2 gap-space-lg">
                  <div className="flex flex-col gap-space-xs">
                    <label
                      className="font-label-md text-label-md text-on-surface-variant"
                      htmlFor="display-name"
                    >
                      Display Name
                    </label>
                    <input
                      id="display-name"
                      type="text"
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      className="w-full bg-surface-container-low rounded-lg px-space-md py-space-sm font-body-md text-body-md text-on-surface outline-none focus:bg-surface-container-high transition-colors"
                    />
                  </div>

                  <div className="flex flex-col gap-space-xs">
                    <label
                      className="font-label-md text-label-md text-on-surface-variant"
                      htmlFor="handle"
                    >
                      Handle
                    </label>
                    <input
                      id="handle"
                      type="text"
                      value={handle}
                      onChange={(e) => setHandle(e.target.value)}
                      className="w-full bg-surface-container-low rounded-lg px-space-md py-space-sm font-body-md text-body-md text-on-surface outline-none focus:bg-surface-container-high transition-colors"
                    />
                  </div>

                  <div className="flex flex-col gap-space-xs">
                    <label
                      className="font-label-md text-label-md text-on-surface-variant"
                      htmlFor="email"
                    >
                      Email Address
                    </label>
                    <input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-surface-container-low rounded-lg px-space-md py-space-sm font-body-md text-body-md text-on-surface outline-none focus:bg-surface-container-high transition-colors"
                    />
                  </div>

                  <div className="flex flex-col gap-space-xs">
                    <label
                      className="font-label-md text-label-md text-on-surface-variant"
                      htmlFor="location"
                    >
                      Location
                    </label>
                    <input
                      id="location"
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="w-full bg-surface-container-low rounded-lg px-space-md py-space-sm font-body-md text-body-md text-on-surface outline-none focus:bg-surface-container-high transition-colors"
                    />
                  </div>

                  <div className="md:col-span-2 flex flex-col gap-space-xs">
                    <label
                      className="font-label-md text-label-md text-on-surface-variant"
                      htmlFor="bio"
                    >
                      Curatorial Bio
                    </label>
                    <textarea
                      id="bio"
                      rows={3}
                      value={bio}
                      onChange={(e) => setBio(e.target.value)}
                      className="w-full bg-surface-container-low rounded-lg px-space-md py-space-sm font-body-md text-body-md text-on-surface outline-none focus:bg-surface-container-high transition-colors resize-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 02. APPEARANCE */}
            {activeTab === 'appearance' && (
              <div className="flex flex-col gap-space-lg">
                <div>
                  <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary">
                    02 / Interface
                  </span>
                  <h2 className="font-headline-lg text-headline-lg text-on-surface mt-space-xs">
                    Appearance &amp; Theme
                  </h2>
                </div>
                <div className="bg-surface-container rounded-xl p-space-lg shadow-md flex flex-col gap-space-lg">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-md">
                    <div>
                      <h3 className="font-headline-sm text-headline-sm text-on-surface">
                        Theme Mode
                      </h3>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">
                        Switch between Screening Room Dark and Editorial Light.
                      </p>
                    </div>
                    <div className="flex items-center gap-space-xs bg-surface-container-low p-space-xs rounded-lg self-start">
                      <button
                        type="button"
                        onClick={() => setTheme('dark')}
                        className={`px-space-md py-space-xs rounded-lg font-label-md text-label-md transition-colors flex items-center gap-space-xs ${
                          !isLight
                            ? 'bg-primary-container text-on-primary-container'
                            : 'text-on-surface-variant hover:text-on-surface'
                        }`}
                      >
                        <span className="material-symbols-outlined text-body-md">
                          dark_mode
                        </span>
                        <span>Dark</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setTheme('light')}
                        className={`px-space-md py-space-xs rounded-lg font-label-md text-label-md transition-colors flex items-center gap-space-xs ${
                          isLight
                            ? 'bg-primary-container text-on-primary-container'
                            : 'text-on-surface-variant hover:text-on-surface'
                        }`}
                      >
                        <span className="material-symbols-outlined text-body-md">
                          light_mode
                        </span>
                        <span>Light</span>
                      </button>
                    </div>
                  </div>

                  {/* Live Theme Preview Box */}
                  <div
                    className={`rounded-xl p-space-lg transition-all duration-300 shadow-inner ${
                      isLight ? 'bg-inverse-surface' : 'bg-surface-container-lowest'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-space-md">
                      <span className="font-label-sm text-label-sm uppercase tracking-wider text-primary">
                        Live Preview
                      </span>
                      <span className="font-label-sm text-label-sm px-space-sm py-space-xs rounded-full bg-surface-container text-on-surface-variant">
                        {isLight ? 'Editorial Light' : 'Screening Room Dark'}
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-space-md">
                      <div className="sm:col-span-2 rounded-lg overflow-hidden bg-surface-container p-space-md flex flex-col justify-between gap-space-md">
                        <div className="flex items-center gap-space-sm">
                          <div className="w-3 h-3 rounded-full bg-primary-container" />
                          <div className="w-3 h-3 rounded-full bg-tertiary-container" />
                          <div className="w-3 h-3 rounded-full bg-surface-container-highest" />
                        </div>
                        <div>
                          <p
                            className={`font-headline-sm text-headline-sm ${
                              isLight ? 'text-on-surface' : 'text-on-surface'
                            }`}
                          >
                            Nocturne in 16mm
                          </p>
                          <p className="font-body-sm text-body-sm text-on-surface-variant tabular-nums">
                            Directed by M. Takahashi • 24:10
                          </p>
                        </div>
                      </div>
                      <div className="rounded-lg bg-primary-container text-on-primary-container p-space-md flex flex-col justify-between">
                        <span className="material-symbols-outlined">play_arrow</span>
                        <span className="font-label-lg text-label-lg">Watch Now</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 03. NOTIFICATIONS */}
            {activeTab === 'notifications' && (
              <div className="flex flex-col gap-space-lg">
                <div>
                  <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary">
                    03 / Alerts
                  </span>
                  <h2 className="font-headline-lg text-headline-lg text-on-surface mt-space-xs">
                    Notifications
                  </h2>
                </div>
                <div className="bg-surface-container rounded-xl p-space-lg shadow-md flex flex-col gap-space-md">
                  <div className="flex items-center justify-between py-space-sm">
                    <div className="min-w-0 pr-space-md">
                      <p className="font-headline-sm text-headline-sm text-on-surface">
                        New Premieres from Followed Creators
                      </p>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">
                        Instant alerts when directors you follow publish a new film or reel.
                      </p>
                    </div>
                    <ToggleSwitch
                      label="New Premieres from Followed Creators"
                      checked={settings.notifications.newPremieres}
                      onChange={() =>
                        updateSettings((prev) => ({
                          ...prev,
                          notifications: {
                            ...prev.notifications,
                            newPremieres: !prev.notifications.newPremieres,
                          },
                        }))
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between py-space-sm">
                    <div className="min-w-0 pr-space-md">
                      <p className="font-headline-sm text-headline-sm text-on-surface">
                        Weekly Editorial Digest
                      </p>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">
                        Curated essays, festival spotlights, and hidden gems every Friday.
                      </p>
                    </div>
                    <ToggleSwitch
                      label="Weekly Editorial Digest"
                      checked={settings.notifications.weeklyDigest}
                      onChange={() =>
                        updateSettings((prev) => ({
                          ...prev,
                          notifications: {
                            ...prev.notifications,
                            weeklyDigest: !prev.notifications.weeklyDigest,
                          },
                        }))
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between py-space-sm">
                    <div className="min-w-0 pr-space-md">
                      <p className="font-headline-sm text-headline-sm text-on-surface">
                        Comments &amp; Critiques
                      </p>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">
                        Notify when someone replies to your film notes or collections.
                      </p>
                    </div>
                    <ToggleSwitch
                      label="Comments & Critiques"
                      checked={settings.notifications.commentsCritiques}
                      onChange={() =>
                        updateSettings((prev) => ({
                          ...prev,
                          notifications: {
                            ...prev.notifications,
                            commentsCritiques: !prev.notifications.commentsCritiques,
                          },
                        }))
                      }
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 04. PRIVACY */}
            {activeTab === 'privacy' && (
              <div className="flex flex-col gap-space-lg">
                <div>
                  <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary">
                    04 / Security
                  </span>
                  <h2 className="font-headline-lg text-headline-lg text-on-surface mt-space-xs">
                    Privacy Controls
                  </h2>
                </div>
                <div className="bg-surface-container rounded-xl p-space-lg shadow-md flex flex-col gap-space-md">
                  <div className="flex items-center justify-between py-space-sm">
                    <div className="min-w-0 pr-space-md">
                      <p className="font-headline-sm text-headline-sm text-on-surface">
                        Public Watchlist &amp; Collections
                      </p>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">
                        Allow other cinephiles to discover your curated lists.
                      </p>
                    </div>
                    <ToggleSwitch
                      label="Public Watchlist & Collections"
                      checked={settings.privacy.publicWatchlist}
                      onChange={() =>
                        updateSettings((prev) => ({
                          ...prev,
                          privacy: {
                            ...prev.privacy,
                            publicWatchlist: !prev.privacy.publicWatchlist,
                          },
                        }))
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between py-space-sm">
                    <div className="min-w-0 pr-space-md">
                      <p className="font-headline-sm text-headline-sm text-on-surface">
                        Pause Watch History
                      </p>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">
                        Stop recording viewed films to your personal screening log.
                      </p>
                    </div>
                    <ToggleSwitch
                      label="Pause Watch History"
                      checked={settings.privacy.pauseWatchHistory}
                      onChange={() =>
                        updateSettings((prev) => ({
                          ...prev,
                          privacy: {
                            ...prev.privacy,
                            pauseWatchHistory: !prev.privacy.pauseWatchHistory,
                          },
                        }))
                      }
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 05. PLAYBACK */}
            {activeTab === 'playback' && (
              <div className="flex flex-col gap-space-lg">
                <div>
                  <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary">
                    05 / Screening
                  </span>
                  <h2 className="font-headline-lg text-headline-lg text-on-surface mt-space-xs">
                    Playback &amp; Quality
                  </h2>
                </div>
                <div className="bg-surface-container rounded-xl p-space-lg shadow-md flex flex-col gap-space-lg">
                  <div className="flex items-center justify-between py-space-xs">
                    <div className="min-w-0 pr-space-md">
                      <p className="font-headline-sm text-headline-sm text-on-surface">
                        Autoplay Next Film
                      </p>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">
                        Automatically queue and play the next selection in a collection.
                      </p>
                    </div>
                    <ToggleSwitch
                      label="Autoplay Next Film"
                      checked={settings.playback.autoplayNext}
                      onChange={() =>
                        updateSettings((prev) => ({
                          ...prev,
                          playback: {
                            ...prev.playback,
                            autoplayNext: !prev.playback.autoplayNext,
                          },
                        }))
                      }
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-md py-space-xs">
                    <div>
                      <p className="font-headline-sm text-headline-sm text-on-surface">
                        Default Streaming Quality
                      </p>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">
                        Select your preferred resolution for cinema playback.
                      </p>
                    </div>
                    <select
                      value={settings.playback.defaultQuality}
                      onChange={(e) =>
                        updateSettings((prev) => ({
                          ...prev,
                          playback: {
                            ...prev.playback,
                            defaultQuality: e.target.value as
                              | '4k'
                              | '1080p'
                              | '720p'
                              | 'auto',
                          },
                        }))
                      }
                      className="bg-surface-container-low rounded-lg px-space-md py-space-sm font-label-lg text-label-lg text-on-surface outline-none cursor-pointer"
                    >
                      <option value="4k">4K Ultra HD (2160p)</option>
                      <option value="1080p">Full HD (1080p)</option>
                      <option value="720p">HD (720p)</option>
                      <option value="auto">Auto (Adaptive)</option>
                    </select>
                  </div>

                  <div className="flex items-center justify-between py-space-xs">
                    <div className="min-w-0 pr-space-md">
                      <p className="font-headline-sm text-headline-sm text-on-surface">
                        Always Show Captions
                      </p>
                      <p className="font-body-sm text-body-sm text-on-surface-variant">
                        Display subtitles by default when available.
                      </p>
                    </div>
                    <ToggleSwitch
                      label="Always Show Captions"
                      checked={settings.playback.alwaysShowCaptions}
                      onChange={() =>
                        updateSettings((prev) => ({
                          ...prev,
                          playback: {
                            ...prev.playback,
                            alwaysShowCaptions: !prev.playback.alwaysShowCaptions,
                          },
                        }))
                      }
                    />
                  </div>
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
