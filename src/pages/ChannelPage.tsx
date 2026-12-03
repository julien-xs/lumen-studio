import React, { useMemo, useState } from 'react';
import { SmartImage } from '../components/SmartImage';
import { useLumen } from '../context/LumenContext';
import {
  CHANNEL_FEATURED_FILM,
  CHANNEL_PLAYLISTS,
  CHANNEL_UPLOADS,
  CREATORS,
} from '../data/lumenData';

type ChannelTab = 'featured' | 'videos' | 'playlists' | 'about';
type VideoSort = 'Latest' | 'Popular' | 'Short Films';

export const ChannelPage: React.FC = () => {
  const { activeChannelId, isFollowingCreator, toggleFollowCreator, navigate } = useLumen();

  const creator =
    CREATORS.find((c) => c.id === activeChannelId) || CREATORS[0];

  const [activeTab, setActiveTab] = useState<ChannelTab>('featured');
  const [videoSort, setVideoSort] = useState<VideoSort>('Latest');
  const [bellActive, setBellActive] = useState(false);
  const [shareToast, setShareToast] = useState(false);

  const isSubscribed = isFollowingCreator(creator.id);

  const subscriberLabel = useMemo(() => {
    if (!isSubscribed) return creator.followers;
    if (creator.id === 'kaelen-vance') return '428.1K subscribers';
    const baseK = Math.round(creator.followersNum / 1000);
    return `${baseK}.1K followers`;
  }, [creator.followers, creator.followersNum, creator.id, isSubscribed]);

  const sortedChannelVideos = useMemo(() => {
    const all = [CHANNEL_FEATURED_FILM, ...CHANNEL_UPLOADS];
    if (videoSort === 'Popular') {
      return [...all].sort((a, b) => b.viewsNum - a.viewsNum);
    }
    if (videoSort === 'Short Films') {
      return all.filter((v) => v.durationSeconds < 1000);
    }
    return all;
  }, [videoSort]);

  const handleShare = () => {
    const url = `${window.location.origin}/#/channel/${creator.id}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    setShareToast(true);
    setTimeout(() => setShareToast(false), 2000);
  };

  return (
    <div className="flex flex-col w-full">
      {/* Bleed Hero Banner behind Sticky Header */}
      <section className="relative w-full -mt-16 h-[340px] md:h-[420px] overflow-hidden bg-surface-container-lowest">
        <SmartImage
          src={creator.banner}
          alt={`${creator.name} banner`}
          className="w-full h-full object-cover scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-surface via-surface/50 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-r from-surface/80 via-transparent to-surface/40" />
        <div className="absolute bottom-6 right-8 hidden md:flex items-center gap-space-sm bg-surface-container-high/80 backdrop-blur-md px-space-md py-space-xs rounded-full shadow-lg">
          <span className="w-2 h-2 rounded-full bg-tertiary-container animate-pulse" />
          <span className="font-label-sm text-label-sm text-on-surface uppercase tracking-wider">
            4K Anamorphic Archive
          </span>
        </div>
      </section>

      {/* Channel Identity Header */}
      <section className="w-full px-margin -mt-16 md:-mt-20 relative z-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-lg">
          <div className="flex flex-col sm:flex-row sm:items-end gap-space-lg min-w-0">
            <div className="relative shrink-0">
              <SmartImage
                src={creator.avatar}
                alt={creator.name}
                className="w-28 h-28 md:w-36 md:h-36 rounded-2xl object-cover shadow-xl bg-surface-container-high"
              />
              {creator.verified && (
                <div
                  className="absolute -bottom-2 -right-2 bg-primary-container text-on-primary-container p-1.5 rounded-xl shadow-md flex items-center justify-center"
                  title="Verified Filmmaker"
                >
                  <span
                    className="material-symbols-outlined text-body-lg"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    verified
                  </span>
                </div>
              )}
            </div>
            <div className="flex flex-col gap-space-xs min-w-0 pb-1">
              <div className="flex items-center gap-space-sm flex-wrap">
                <span className="font-label-sm text-label-sm text-tertiary uppercase tracking-widest">
                  {creator.discipline}
                </span>
                <span className="text-on-surface-variant font-label-sm text-label-sm">•</span>
                <span className="font-label-sm text-label-sm text-on-surface-variant">
                  {creator.location}
                </span>
              </div>
              <h1 className="font-display-lg text-display-lg text-on-surface tracking-tight truncate">
                {creator.name}
              </h1>
              <div className="flex items-center gap-space-md flex-wrap text-on-surface-variant font-body-md text-body-md tabular-nums">
                <span className="text-on-surface font-label-lg text-label-lg">
                  {subscriberLabel}
                </span>
                <span>•</span>
                <span>{creator.filmsCount}</span>
                <span>•</span>
                <span>{creator.totalViews}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-space-sm shrink-0 pb-1 relative">
            <button
              onClick={() => toggleFollowCreator(creator.id)}
              className={`flex items-center gap-space-sm px-space-lg py-3 rounded-lg font-label-lg text-label-lg transition-all shadow-md ${
                isSubscribed
                  ? 'bg-surface-container-high text-on-surface hover:bg-surface-bright'
                  : 'bg-primary-container text-on-primary-container hover:bg-primary hover:text-on-primary'
              }`}
              type="button"
            >
              <span className="material-symbols-outlined text-body-lg">
                {isSubscribed ? 'check' : 'add'}
              </span>
              <span>{isSubscribed ? 'Subscribed' : 'Subscribe'}</span>
            </button>
            <button
              aria-label="Toggle notifications"
              onClick={() => setBellActive((b) => !b)}
              className={`p-3 rounded-lg bg-surface-container-high hover:bg-surface-bright transition-colors shadow-sm ${
                bellActive ? 'text-primary' : 'text-on-surface-variant hover:text-on-surface'
              }`}
              type="button"
            >
              <span
                className="material-symbols-outlined text-body-lg"
                style={{ fontVariationSettings: bellActive ? "'FILL' 1" : "'FILL' 0" }}
              >
                notifications
              </span>
            </button>
            <button
              aria-label="Share channel"
              onClick={handleShare}
              className="p-3 rounded-lg bg-surface-container-high text-on-surface-variant hover:text-on-surface hover:bg-surface-bright transition-colors shadow-sm"
              type="button"
            >
              <span className="material-symbols-outlined text-body-lg">
                {shareToast ? 'check' : 'share'}
              </span>
            </button>
            {shareToast && (
              <span className="absolute -top-9 right-0 px-space-sm py-1 rounded bg-surface-container-highest text-on-surface font-label-sm text-label-sm shadow-lg whitespace-nowrap">
                Channel link copied
              </span>
            )}
          </div>
        </div>

        <p className="mt-space-lg max-w-3xl font-body-lg text-body-lg text-on-surface-variant leading-relaxed">
          {creator.bio}
        </p>
      </section>

      {/* Channel Navigation Tabs */}
      <section className="w-full px-margin mt-space-xl">
        <div
          aria-label="Channel sections"
          className="flex items-center gap-space-sm overflow-x-auto pb-space-sm scrollbar-hide"
          role="tablist"
        >
          {(
            [
              { id: 'featured', label: 'Featured' },
              { id: 'videos', label: 'Videos' },
              { id: 'playlists', label: 'Playlists' },
              { id: 'about', label: 'About' },
            ] as { id: ChannelTab; label: string }[]
          ).map((t) => {
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(t.id)}
                className={`px-space-lg py-space-sm rounded-full font-label-lg text-label-lg transition-all shrink-0 ${
                  active
                    ? 'bg-primary-container text-on-primary-container'
                    : 'bg-surface-container text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high'
                }`}
                type="button"
              >
                {t.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* Tab Panel: Featured */}
      {activeTab === 'featured' && (
        <div className="w-full px-margin mt-space-lg flex flex-col gap-space-xl pb-space-xl">
          {/* Pinned Spotlight Card */}
          <div className="relative w-full rounded-xl overflow-hidden bg-surface-container shadow-xl group">
            <div className="grid grid-cols-1 lg:grid-cols-12">
              <div
                onClick={() => navigate('watch', { videoId: CHANNEL_FEATURED_FILM.id })}
                className="lg:col-span-8 relative aspect-video lg:aspect-auto lg:min-h-[380px] overflow-hidden bg-surface-container-lowest cursor-pointer"
              >
                <SmartImage
                  src={CHANNEL_FEATURED_FILM.thumbnail}
                  alt={CHANNEL_FEATURED_FILM.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest/90 via-transparent to-transparent lg:bg-gradient-to-r lg:from-transparent lg:to-surface-container" />
                <button
                  aria-label="Play featured film"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate('watch', { videoId: CHANNEL_FEATURED_FILM.id });
                  }}
                  className="absolute inset-0 m-auto w-16 h-16 rounded-full bg-primary-container/90 text-on-primary-container flex items-center justify-center shadow-xl hover:scale-110 transition-transform backdrop-blur-md"
                  type="button"
                >
                  <span
                    className="material-symbols-outlined text-headline-lg"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    play_arrow
                  </span>
                </button>
                <span className="absolute bottom-4 left-4 bg-surface-container-lowest/85 backdrop-blur-md text-on-surface font-label-sm text-label-sm px-space-sm py-space-xs rounded tabular-nums">
                  {CHANNEL_FEATURED_FILM.duration}
                </span>
              </div>

              <div className="lg:col-span-4 p-space-lg md:p-space-xl flex flex-col justify-between gap-space-lg bg-surface-container">
                <div className="flex flex-col gap-space-md">
                  <div className="flex items-center gap-space-sm">
                    <span className="bg-tertiary-container text-on-tertiary-container font-label-sm text-label-sm px-space-sm py-space-xs rounded-full uppercase tracking-wider">
                      {CHANNEL_FEATURED_FILM.badge}
                    </span>
                    <span className="font-label-sm text-label-sm text-on-surface-variant">
                      {CHANNEL_FEATURED_FILM.categoryLabel}
                    </span>
                  </div>
                  <h2 className="font-headline-lg text-headline-lg text-on-surface leading-tight">
                    {CHANNEL_FEATURED_FILM.title}
                  </h2>
                  <p className="font-body-md text-body-md text-on-surface-variant line-clamp-3">
                    {CHANNEL_FEATURED_FILM.description}
                  </p>
                </div>

                <div className="flex flex-col gap-space-md">
                  <div className="flex items-center justify-between text-on-surface-variant font-body-sm text-body-sm tabular-nums">
                    <span>{CHANNEL_FEATURED_FILM.views}</span>
                    <span>Released {CHANNEL_FEATURED_FILM.publishedAt}</span>
                  </div>
                  <button
                    onClick={() => navigate('watch', { videoId: CHANNEL_FEATURED_FILM.id })}
                    className="w-full flex items-center justify-center gap-space-sm bg-primary-container text-on-primary-container hover:bg-primary hover:text-on-primary py-3 rounded-lg font-label-lg text-label-lg transition-colors"
                    type="button"
                  >
                    <span
                      className="material-symbols-outlined text-body-lg"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      play_circle
                    </span>
                    <span>Watch Film</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* 01 Recent Uploads */}
          <div className="flex flex-col gap-space-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-space-md">
                <span className="font-label-sm text-label-sm text-primary uppercase tracking-widest">
                  01
                </span>
                <h3 className="font-headline-md text-headline-md text-on-surface">
                  Recent Uploads
                </h3>
              </div>
              <button
                onClick={() => setActiveTab('videos')}
                className="font-label-lg text-label-lg text-primary hover:text-on-surface transition-colors flex items-center gap-space-xs"
                type="button"
              >
                <span>View all</span>
                <span className="material-symbols-outlined text-body-lg">arrow_forward</span>
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter">
              {CHANNEL_UPLOADS.map((vid) => (
                <article
                  key={vid.id}
                  onClick={() => navigate('watch', { videoId: vid.id })}
                  className="group flex flex-col bg-surface-container rounded-xl overflow-hidden shadow-md hover:bg-surface-container-high transition-colors cursor-pointer"
                >
                  <div className="relative aspect-video w-full overflow-hidden bg-surface-container-lowest">
                    <SmartImage
                      src={vid.thumbnail}
                      alt={vid.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute bottom-3 right-3 bg-surface-container-lowest/85 backdrop-blur-md text-on-surface font-label-sm text-label-sm px-space-sm py-space-xs rounded tabular-nums">
                      {vid.duration}
                    </span>
                  </div>
                  <div className="p-space-md flex flex-col gap-space-sm">
                    <h4 className="font-headline-sm text-headline-sm text-on-surface line-clamp-2 group-hover:text-primary transition-colors">
                      {vid.title}
                    </h4>
                    <div className="flex items-center gap-space-sm font-body-sm text-body-sm text-on-surface-variant tabular-nums">
                      <span>{vid.views}</span>
                      <span>•</span>
                      <span>{vid.publishedAt}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* 02 Curated Playlists */}
          <div className="flex flex-col gap-space-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-space-md">
                <span className="font-label-sm text-label-sm text-primary uppercase tracking-widest">
                  02
                </span>
                <h3 className="font-headline-md text-headline-md text-on-surface">
                  Curated Playlists
                </h3>
              </div>
              <button
                onClick={() => setActiveTab('playlists')}
                className="font-label-lg text-label-lg text-primary hover:text-on-surface transition-colors flex items-center gap-space-xs"
                type="button"
              >
                <span>All playlists</span>
                <span className="material-symbols-outlined text-body-lg">arrow_forward</span>
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter">
              {CHANNEL_PLAYLISTS.map((pl, idx) => (
                <div
                  key={pl.id}
                  onClick={() =>
                    navigate('watch', {
                      videoId: CHANNEL_UPLOADS[idx % CHANNEL_UPLOADS.length].id,
                    })
                  }
                  className="group flex flex-col bg-surface-container rounded-xl p-space-md shadow-md hover:bg-surface-container-high transition-colors cursor-pointer"
                >
                  <div className="relative aspect-video w-full rounded-lg overflow-hidden bg-surface-container-lowest mb-space-md">
                    <SmartImage
                      src={pl.thumbnail}
                      alt={pl.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-y-0 right-0 w-2/5 bg-surface-container-lowest/80 backdrop-blur-md flex flex-col items-center justify-center gap-space-xs">
                      <span className="font-headline-md text-headline-md text-on-surface tabular-nums">
                        {pl.count}
                      </span>
                      <span className="material-symbols-outlined text-primary">
                        playlist_play
                      </span>
                    </div>
                  </div>
                  <h4 className="font-headline-sm text-headline-sm text-on-surface group-hover:text-primary transition-colors">
                    {pl.title}
                  </h4>
                  <p className="font-body-sm text-body-sm text-on-surface-variant mt-space-xs">
                    {pl.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab Panel: Videos */}
      {activeTab === 'videos' && (
        <div className="w-full px-margin mt-space-lg flex flex-col gap-space-lg pb-space-xl">
          <div className="flex items-center justify-between flex-wrap gap-space-md">
            <h3 className="font-headline-md text-headline-md text-on-surface">
              All Uploads ({creator.filmsCount.split(' ')[0]})
            </h3>
            <div className="flex items-center gap-space-sm">
              {(['Latest', 'Popular', 'Short Films'] as VideoSort[]).map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setVideoSort(opt)}
                  className={`px-space-md py-space-xs rounded-full font-label-md text-label-md transition-colors ${
                    videoSort === opt
                      ? 'bg-primary-container/20 text-primary'
                      : 'bg-surface-container text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter">
            {sortedChannelVideos.map((vid) => (
              <article
                key={vid.id}
                onClick={() => navigate('watch', { videoId: vid.id })}
                className="group flex flex-col bg-surface-container rounded-xl overflow-hidden shadow-md hover:bg-surface-container-high transition-colors cursor-pointer"
              >
                <div className="relative aspect-video w-full overflow-hidden bg-surface-container-lowest">
                  <SmartImage
                    src={vid.thumbnail}
                    alt={vid.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute bottom-3 right-3 bg-surface-container-lowest/85 backdrop-blur-md text-on-surface font-label-sm text-label-sm px-space-sm py-space-xs rounded tabular-nums">
                    {vid.duration}
                  </span>
                </div>
                <div className="p-space-md flex flex-col gap-space-sm">
                  <h4 className="font-headline-sm text-headline-sm text-on-surface line-clamp-2 group-hover:text-primary transition-colors">
                    {vid.title}
                  </h4>
                  <div className="flex items-center gap-space-sm font-body-sm text-body-sm text-on-surface-variant tabular-nums">
                    <span>{vid.views}</span>
                    <span>•</span>
                    <span>{vid.publishedAt}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* Tab Panel: Playlists */}
      {activeTab === 'playlists' && (
        <div className="w-full px-margin mt-space-lg flex flex-col gap-space-lg pb-space-xl">
          <h3 className="font-headline-md text-headline-md text-on-surface">
            Curated Collections
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-gutter">
            {CHANNEL_PLAYLISTS.map((pl, idx) => (
              <div
                key={pl.id}
                onClick={() =>
                  navigate('watch', {
                    videoId: CHANNEL_UPLOADS[idx % CHANNEL_UPLOADS.length].id,
                  })
                }
                className="group flex flex-col bg-surface-container rounded-xl p-space-md shadow-md hover:bg-surface-container-high transition-colors cursor-pointer"
              >
                <div className="relative aspect-video w-full rounded-lg overflow-hidden bg-surface-container-lowest mb-space-md">
                  <SmartImage
                    src={pl.thumbnail}
                    alt={pl.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-y-0 right-0 w-2/5 bg-surface-container-lowest/80 backdrop-blur-md flex flex-col items-center justify-center gap-space-xs">
                    <span className="font-headline-md text-headline-md text-on-surface tabular-nums">
                      {pl.count}
                    </span>
                    <span className="material-symbols-outlined text-primary">
                      playlist_play
                    </span>
                  </div>
                </div>
                <h4 className="font-headline-sm text-headline-sm text-on-surface group-hover:text-primary transition-colors">
                  {pl.title}
                </h4>
                <p className="font-body-sm text-body-sm text-on-surface-variant mt-space-xs">
                  {pl.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab Panel: About */}
      {activeTab === 'about' && (
        <div className="w-full px-margin mt-space-lg pb-space-xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
            <div className="lg:col-span-8 bg-surface-container rounded-xl p-space-xl flex flex-col gap-space-lg shadow-md">
              <h3 className="font-headline-md text-headline-md text-on-surface">
                About {creator.name}
              </h3>
              <p className="font-body-lg text-body-lg text-on-surface-variant leading-relaxed">
                Founded in {creator.joined.split(' ')[1] || '2021'}, {creator.name} is an
                independent production house and educational archive dedicated to the craft of
                atmospheric filmmaking. Every piece is graded in-house and scored with analog
                instrumentation.
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-space-lg pt-space-md">
                <div className="bg-surface-container-low p-space-md rounded-lg">
                  <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                    Joined
                  </span>
                  <p className="font-headline-sm text-headline-sm text-on-surface mt-space-xs">
                    {creator.joined}
                  </p>
                </div>
                <div className="bg-surface-container-low p-space-md rounded-lg">
                  <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                    Total Views
                  </span>
                  <p className="font-headline-sm text-headline-sm text-on-surface mt-space-xs tabular-nums">
                    {creator.id === 'kaelen-vance' ? '18,420,910' : creator.totalViews}
                  </p>
                </div>
                <div className="bg-surface-container-low p-space-md rounded-lg">
                  <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                    Location
                  </span>
                  <p className="font-headline-sm text-headline-sm text-on-surface mt-space-xs">
                    {creator.location}
                  </p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 bg-surface-container rounded-xl p-space-xl flex flex-col justify-between gap-space-lg shadow-md">
              <div>
                <span className="font-label-sm text-label-sm text-primary uppercase tracking-widest">
                  Studio Growth
                </span>
                <h4 className="font-headline-sm text-headline-sm text-on-surface mt-space-xs">
                  Monthly Viewership
                </h4>
              </div>
              <svg
                className="w-full h-24 text-primary"
                fill="none"
                viewBox="0 0 240 80"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M4 68 C40 62, 65 44, 95 48 C125 52, 150 24, 185 28 C210 30, 225 12, 236 8"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeWidth="3"
                />
                <circle cx="236" cy="8" fill="currentColor" r="4" />
              </svg>
              <div className="flex items-center justify-between font-body-sm text-body-sm text-on-surface-variant tabular-nums">
                <span>{creator.quarterlyGrowth}</span>
                <span className="text-tertiary font-label-md text-label-md">
                  {creator.monthlyViews}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
