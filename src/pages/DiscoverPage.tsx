import React, { useState } from 'react';
import { SmartImage } from '../components/SmartImage';
import { useLumen } from '../context/LumenContext';
import { DISCOVER_VIDEOS, HERO_FEATURED_VIDEO, TRENDING_DROPS } from '../data/lumenData';
import { VideoCategory } from '../types/lumen';

const TOPIC_FILTERS: { id: 'all' | VideoCategory; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'filmmaking', label: 'Filmmaking' },
  { id: 'design', label: 'Design' },
  { id: 'tech', label: 'Tech' },
  { id: 'music', label: 'Music' },
  { id: 'science', label: 'Science' },
  { id: 'gaming', label: 'Gaming' },
  { id: 'essays', label: 'Essays' },
];

export const DiscoverPage: React.FC = () => {
  const { navigate, savedIds, toggleSaveVideo, videos } = useLumen();
  const [selectedCategory, setSelectedCategory] = useState<'all' | VideoCategory>('all');

  const liveCatalog = videos.length > 0 ? videos : DISCOVER_VIDEOS;
  const heroVideo = videos.length > 0 ? videos[0] : HERO_FEATURED_VIDEO;
  const isHeroSaved = savedIds.includes(heroVideo.id);

  const filteredVideos = liveCatalog.filter(
    (v) => selectedCategory === 'all' || v.category === selectedCategory
  );

  return (
    <div className="flex flex-col w-full">
      {/* Featured Premiere Hero */}
      <section className="w-full px-space-md sm:px-margin pt-space-lg pb-space-xl">
        <div className="relative w-full rounded-xl overflow-hidden bg-surface-container-lowest shadow-xl group">
          <div className="relative w-full h-[520px] lg:h-[580px] overflow-hidden">
            <SmartImage
              src={heroVideo.thumbnail}
              alt={heroVideo.title}
              className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              fallbackTitle={heroVideo.title}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest via-surface-container-lowest/60 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-r from-surface-container-lowest/90 via-surface-container-lowest/40 to-transparent" />
          </div>

          <div className="absolute inset-0 flex flex-col justify-between p-space-lg lg:p-space-xl">
            <div className="flex items-center justify-between gap-space-md">
              <div className="flex items-center gap-space-sm flex-wrap">
                <span className="px-space-md py-space-xs rounded-full bg-tertiary-container text-on-tertiary-container font-label-sm text-label-sm uppercase tracking-wider">
                  4K Premiere
                </span>
                <span className="px-space-md py-space-xs rounded-full bg-surface-container-high/80 backdrop-blur-md text-on-surface font-label-sm text-label-sm">
                  Editorial Spotlight
                </span>
              </div>
              <div className="hidden sm:flex items-center gap-space-xs px-space-md py-space-xs rounded-full bg-surface-container-high/80 backdrop-blur-md text-on-surface-variant font-label-sm text-label-sm tabular-nums">
                <span className="material-symbols-outlined text-body-md text-primary">
                  schedule
                </span>
                <span>{heroVideo.duration}</span>
              </div>
            </div>

            <div className="max-w-2xl flex flex-col gap-space-md">
              <button
                type="button"
                onClick={() => navigate('channel', { channelId: heroVideo.ownerId || 'elena-rostova' })}
                className="flex items-center gap-space-sm w-fit hover:opacity-90 transition-opacity text-left"
              >
                <SmartImage
                  src={heroVideo.creatorAvatar}
                  alt={heroVideo.creator}
                  className="w-8 h-8 rounded-full object-cover"
                  fallbackIcon="person"
                />
                <span className="font-label-lg text-label-lg text-on-surface">
                  {heroVideo.creator}
                </span>
                <span
                  className="material-symbols-outlined text-primary text-body-md"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  verified
                </span>
                <span className="text-on-surface-variant font-body-sm text-body-sm">•</span>
                <span className="text-on-surface-variant font-body-sm text-body-sm">
                  Studio Meridian
                </span>
              </button>

              <h1 className="font-display-lg text-display-lg text-on-surface tracking-tight">
                {heroVideo.title}
              </h1>
              <p className="font-body-lg text-body-lg text-on-surface-variant line-clamp-2">
                {heroVideo.description}
              </p>

              <div className="flex flex-wrap items-center gap-space-md pt-space-xs">
                <button
                  type="button"
                  onClick={() => navigate('watch', { videoId: heroVideo.id })}
                  className="flex items-center gap-space-sm px-space-lg py-space-md rounded-lg bg-primary-container text-on-primary-container hover:bg-primary hover:text-on-primary font-label-lg text-label-lg transition-all shadow-md"
                >
                  <span
                    className="material-symbols-outlined"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    play_arrow
                  </span>
                  <span>Watch Now</span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleSaveVideo(heroVideo.id)}
                  className={`flex items-center gap-space-sm px-space-lg py-space-md rounded-lg bg-surface-container-high/80 backdrop-blur-md hover:bg-surface-bright font-label-lg text-label-lg transition-all ${
                    isHeroSaved ? 'text-primary' : 'text-on-surface'
                  }`}
                >
                  <span
                    className="material-symbols-outlined"
                    style={{ fontVariationSettings: isHeroSaved ? "'FILL' 1" : "'FILL' 0" }}
                  >
                    {isHeroSaved ? 'bookmark_added' : 'bookmark_add'}
                  </span>
                  <span>{isHeroSaved ? 'Saved to Library' : 'Watch Later'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Topic Filter Pills */}
      <section className="w-full px-space-md sm:px-margin pb-space-lg">
        <div className="flex items-center gap-space-sm overflow-x-auto pb-space-xs scrollbar-hide">
          {TOPIC_FILTERS.map((topic) => {
            const active = selectedCategory === topic.id;
            return (
              <button
                key={topic.id}
                type="button"
                onClick={() => setSelectedCategory(topic.id)}
                className={`shrink-0 px-space-md py-space-sm rounded-full font-label-lg text-label-lg transition-all whitespace-nowrap ${
                  active
                    ? 'bg-primary-container text-on-primary-container'
                    : 'bg-surface-container text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
                }`}
              >
                {topic.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* 01 / Curated Feed — For You */}
      <section className="w-full px-space-md sm:px-margin pb-space-xl">
        <div className="flex items-end justify-between gap-space-md mb-space-lg">
          <div className="flex flex-col gap-space-xs">
            <span className="font-label-sm text-label-sm text-primary uppercase tracking-widest">
              01 / Curated Feed
            </span>
            <h2 className="font-headline-lg text-headline-lg text-on-surface">For You</h2>
          </div>
          <span className="font-body-sm text-body-sm text-on-surface-variant tabular-nums">
            Showing {filteredVideos.length} film{filteredVideos.length === 1 ? '' : 's'}
          </span>
        </div>

        {filteredVideos.length === 0 ? (
          <div className="bg-surface-container rounded-xl p-space-xl text-center flex flex-col items-center gap-space-md">
            <span className="material-symbols-outlined text-display-lg text-primary">
              movie_filter
            </span>
            <h3 className="font-headline-md text-headline-md text-on-surface">
              No films in this category yet
            </h3>
            <p className="font-body-md text-body-md text-on-surface-variant max-w-md">
              Explore our curated archive or switch back to all curated selections.
            </p>
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              className="px-space-lg py-space-sm rounded-lg bg-primary-container text-on-primary-container font-label-lg text-label-lg hover:bg-primary transition-colors"
            >
              Show All Films
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter">
            {filteredVideos.map((video, idx) => (
              <article
                key={video.id}
                onClick={() => navigate('watch', { videoId: video.id })}
                className="flex flex-col bg-surface-container rounded-xl overflow-hidden shadow-md hover:bg-surface-container-high transition-all duration-300 group cursor-pointer"
              >
                <div className="relative w-full aspect-video overflow-hidden">
                  <SmartImage
                    src={video.thumbnail}
                    alt={video.title}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    fallbackTitle={video.title}
                  />
                  <div className="absolute inset-0 bg-surface-container-lowest/30 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                    <div className="w-12 h-12 rounded-full bg-primary-container/90 text-on-primary-container flex items-center justify-center shadow-lg">
                      <span
                        className="material-symbols-outlined text-headline-sm"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                      >
                        play_arrow
                      </span>
                    </div>
                  </div>
                  <span className="absolute bottom-space-sm right-space-sm px-space-sm py-space-xs rounded bg-surface-container-lowest/90 backdrop-blur-md text-on-surface font-label-sm text-label-sm tabular-nums">
                    {video.duration}
                  </span>
                  {video.badge && (
                    <span
                      className={`absolute top-space-sm left-space-sm px-space-sm py-space-xs rounded-full font-label-sm text-label-sm ${
                        idx === 0
                          ? 'bg-primary-container/90 text-on-primary-container'
                          : 'bg-surface-container-high/90 text-on-surface'
                      }`}
                    >
                      {video.badge}
                    </span>
                  )}
                </div>
                <div className="p-space-md flex items-start gap-space-sm">
                  <SmartImage
                    src={video.creatorAvatar}
                    alt={video.creator}
                    className="w-9 h-9 rounded-full object-cover shrink-0"
                    fallbackIcon="person"
                  />
                  <div className="flex flex-col gap-space-xs min-w-0">
                    <h3 className="font-headline-sm text-headline-sm text-on-surface line-clamp-2 group-hover:text-primary transition-colors">
                      {video.title}
                    </h3>
                    <div className="flex items-center gap-space-xs font-body-sm text-body-sm text-on-surface-variant flex-wrap">
                      <span className="truncate">{video.creator}</span>
                      <span>•</span>
                      <span>{video.views}</span>
                      <span>•</span>
                      <span>{video.publishedAt}</span>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* 02 / Fresh Releases — Trending Creator Drops */}
      <section className="w-full px-space-md sm:px-margin pb-space-xl">
        <div className="flex items-end justify-between gap-space-md mb-space-lg">
          <div className="flex flex-col gap-space-xs">
            <span className="font-label-sm text-label-sm text-tertiary uppercase tracking-widest">
              02 / Fresh Releases
            </span>
            <h2 className="font-headline-lg text-headline-lg text-on-surface">
              Trending Creator Drops
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('explore')}
            className="font-label-lg text-label-lg text-primary hover:text-on-surface transition-colors flex items-center gap-space-xs whitespace-nowrap"
          >
            <span>View all</span>
            <span className="material-symbols-outlined text-body-lg">arrow_forward</span>
          </button>
        </div>

        <div className="flex items-stretch gap-gutter overflow-x-auto pb-space-md scrollbar-hide">
          {TRENDING_DROPS.map((drop, i) => (
            <div
              key={drop.id}
              onClick={() => navigate('watch', { videoId: drop.id })}
              className="w-72 shrink-0 flex flex-col bg-surface-container-low rounded-xl overflow-hidden shadow-sm hover:bg-surface-container transition-all group cursor-pointer"
            >
              <div className="relative w-full aspect-[4/3] overflow-hidden">
                <SmartImage
                  src={drop.thumbnail}
                  alt={drop.title}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  fallbackTitle={drop.title}
                />
                <span
                  className={`absolute top-space-sm left-space-sm px-space-sm py-space-xs rounded-full bg-surface-container-lowest/85 backdrop-blur-md font-label-sm text-label-sm ${
                    i === 0 || i === 3
                      ? 'text-tertiary'
                      : i === 1
                      ? 'text-primary'
                      : 'text-on-surface'
                  }`}
                >
                  {drop.badge}
                </span>
              </div>
              <div className="p-space-md flex flex-col gap-space-xs">
                <h3 className="font-headline-sm text-headline-sm text-on-surface truncate group-hover:text-primary transition-colors">
                  {drop.title}
                </h3>
                <span className="font-body-sm text-body-sm text-on-surface-variant tabular-nums">
                  {drop.creator} • {drop.duration}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
