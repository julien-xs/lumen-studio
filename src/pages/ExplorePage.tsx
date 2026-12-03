import React, { useState } from 'react';
import { SmartImage } from '../components/SmartImage';
import { useLumen } from '../context/LumenContext';
import {
  CREATORS,
  EXPLORE_COLLECTIONS,
  EXPLORE_TOPICS,
  EXPLORE_TRENDING,
} from '../data/lumenData';

const TOPIC_CHIPS = [
  { id: 'all', label: 'All Topics' },
  { id: 'cinema', label: '16mm Revival' },
  { id: 'sound', label: 'Spatial Audio' },
  { id: 'design', label: 'Kinetic Type' },
  { id: 'ecology', label: 'Slow Ecology' },
];

export const ExplorePage: React.FC = () => {
  const { navigate, isFollowingCreator, toggleFollowCreator } = useLumen();
  const [selectedTopic, setSelectedTopic] = useState('all');

  const popularCreators = CREATORS.filter((c) =>
    ['elena-rostova', 'marcus-vance', 'hana-sato', 'julian-mercer'].includes(c.id)
  );

  const featuredAnthology = EXPLORE_COLLECTIONS[0];
  const secondaryCollections = EXPLORE_COLLECTIONS.slice(1);

  return (
    <div className="flex flex-col w-full">
      {/* 01 / Editorial Curation */}
      <section className="w-full px-space-md sm:px-margin pt-space-lg pb-space-xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-space-md mb-space-lg">
          <div className="flex flex-col gap-space-xs">
            <span className="font-label-sm text-label-sm uppercase tracking-widest text-tertiary">
              01 / Editorial Curation
            </span>
            <h1 className="font-headline-lg text-headline-lg text-on-surface">
              Curated Collections
            </h1>
          </div>
          <p className="font-body-md text-body-md text-on-surface-variant max-w-md">
            Hand-picked cinema essays, sonic documentaries, and architectural studies from
            independent directors worldwide.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter">
          {/* Primary 7-col Collection */}
          <article
            onClick={() => navigate('watch', { videoId: featuredAnthology.videoId })}
            className="lg:col-span-7 relative rounded-xl overflow-hidden bg-surface-container shadow-xl group cursor-pointer min-h-[380px] flex items-end"
          >
            <SmartImage
              src={featuredAnthology.thumbnail}
              alt={featuredAnthology.title}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              fallbackTitle={featuredAnthology.title}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest via-surface-container-lowest/60 to-transparent" />
            <div className="relative z-10 p-space-xl w-full flex flex-col gap-space-sm">
              <div className="flex items-center gap-space-sm flex-wrap">
                <span className="px-space-sm py-space-xs rounded-full bg-tertiary-container text-on-tertiary-container font-label-sm text-label-sm uppercase tracking-wider">
                  {featuredAnthology.badge}
                </span>
                <span className="font-label-md text-label-md text-on-surface-variant">
                  {featuredAnthology.meta}
                </span>
              </div>
              <h2 className="font-display-lg text-display-lg text-on-surface">
                {featuredAnthology.title}
              </h2>
              <p className="font-body-lg text-body-lg text-on-surface-variant max-w-xl line-clamp-2">
                {featuredAnthology.description}
              </p>
              <div className="pt-space-sm flex items-center gap-space-md">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    navigate('watch', { videoId: featuredAnthology.videoId });
                  }}
                  className="px-space-lg py-space-sm rounded-lg bg-primary-container text-on-primary-container font-label-lg text-label-lg hover:bg-primary hover:text-on-primary transition-colors flex items-center gap-space-xs"
                >
                  <span
                    className="material-symbols-outlined text-body-lg"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    play_arrow
                  </span>
                  <span>Explore Collection</span>
                </button>
              </div>
            </div>
          </article>

          {/* Secondary 5-col Collections */}
          <div className="lg:col-span-5 flex flex-col gap-gutter">
            {secondaryCollections.map((col, idx) => (
              <article
                key={col.id}
                onClick={() => navigate('watch', { videoId: col.videoId })}
                className="relative rounded-xl overflow-hidden bg-surface-container shadow-lg group cursor-pointer flex-1 min-h-[180px] flex items-end"
              >
                <SmartImage
                  src={col.thumbnail}
                  alt={col.title}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  fallbackTitle={col.title}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest via-surface-container-lowest/55 to-transparent" />
                <div className="relative z-10 p-space-lg w-full flex flex-col gap-space-xs">
                  <div className="flex items-center justify-between">
                    <span
                      className={`font-label-sm text-label-sm uppercase tracking-wider ${
                        idx === 0 ? 'text-primary' : 'text-secondary'
                      }`}
                    >
                      {col.badge}
                    </span>
                    <span className="font-label-sm text-label-sm text-on-surface-variant">
                      {col.meta}
                    </span>
                  </div>
                  <h3 className="font-headline-md text-headline-md text-on-surface">
                    {col.title}
                  </h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-1">
                    {col.description}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 02 / Rising Discourse — Emerging Topics */}
      <section className="w-full px-space-md sm:px-margin py-space-xl bg-surface-container-low">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-space-md mb-space-lg">
          <div className="flex flex-col gap-space-xs">
            <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary">
              02 / Rising Discourse
            </span>
            <h2 className="font-headline-md text-headline-md text-on-surface">
              Emerging Topics
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-space-sm">
            {TOPIC_CHIPS.map((chip) => {
              const active = selectedTopic === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => setSelectedTopic(chip.id)}
                  className={`px-space-md py-space-xs rounded-full font-label-md text-label-md transition-colors ${
                    active
                      ? 'bg-primary-container text-on-primary-container'
                      : 'bg-surface-container-high text-on-surface-variant hover:text-on-surface'
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter">
          {EXPLORE_TOPICS.map((topic) => {
            const dimmed = selectedTopic !== 'all' && selectedTopic !== topic.filterKey;
            return (
              <div
                key={topic.id}
                onClick={() =>
                  navigate('search', { query: topic.title })
                }
                className={`bg-surface-container rounded-xl p-space-lg flex flex-col justify-between gap-space-md hover:bg-surface-container-high transition-all cursor-pointer shadow-sm ${
                  dimmed ? 'opacity-40' : 'opacity-100'
                }`}
              >
                <div className="flex items-start justify-between gap-space-sm">
                  <div
                    className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${topic.iconBg}`}
                  >
                    <span className="material-symbols-outlined">{topic.icon}</span>
                  </div>
                  <span className="font-label-sm text-label-sm text-tertiary tabular-nums">
                    {topic.growth}
                  </span>
                </div>

                <div className="flex flex-col gap-space-xs">
                  <h3 className="font-headline-sm text-headline-sm text-on-surface">
                    {topic.title}
                  </h3>
                  <p className="font-body-sm text-body-sm text-on-surface-variant">
                    {topic.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-space-xs">
                  <span className="font-label-sm text-label-sm text-on-surface-variant tabular-nums">
                    {topic.filmsCount}
                  </span>
                  <svg
                    className={`w-16 h-6 ${topic.strokeClass}`}
                    fill="none"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    viewBox="0 0 64 24"
                  >
                    <polyline points={topic.points} />
                  </svg>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 03 / Velocity & Reach — Trending Now */}
      <section className="w-full px-space-md sm:px-margin py-space-xl">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-space-md mb-space-lg">
          <div className="flex flex-col gap-space-xs">
            <span className="font-label-sm text-label-sm uppercase tracking-widest text-secondary">
              03 / Velocity &amp; Reach
            </span>
            <h2 className="font-headline-md text-headline-md text-on-surface">
              Trending Now
            </h2>
          </div>
          <span className="font-label-md text-label-md text-on-surface-variant">
            Updated hourly • Global Screening Room
          </span>
        </div>

        <div className="flex flex-col gap-space-md">
          {EXPLORE_TRENDING.map((item, idx) => (
            <article
              key={item.rank}
              onClick={() => navigate('watch', { videoId: item.videoId })}
              className="bg-surface-container rounded-xl p-space-md hover:bg-surface-container-high transition-colors flex flex-col md:flex-row items-start md:items-center gap-space-lg group cursor-pointer shadow-sm"
            >
              <span
                className={`font-display-lg text-display-lg transition-colors w-16 shrink-0 tabular-nums ${
                  idx === 0
                    ? 'text-primary/40 group-hover:text-primary'
                    : 'text-on-surface-variant/30 group-hover:text-primary'
                }`}
              >
                {item.rank}
              </span>
              <div className="relative w-full md:w-52 aspect-video rounded-lg overflow-hidden shrink-0 bg-surface-container-lowest">
                <SmartImage
                  src={item.thumbnail}
                  alt={item.title}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  fallbackTitle={item.title}
                />
                <span className="absolute bottom-2 right-2 px-space-sm py-space-xs rounded bg-surface-container-lowest/90 font-label-sm text-label-sm text-on-surface tabular-nums">
                  {item.duration}
                </span>
              </div>
              <div className="flex-1 min-w-0 flex flex-col gap-space-xs">
                <div className="flex items-center gap-space-sm">
                  <span
                    className={`font-label-sm text-label-sm uppercase tracking-wider ${item.categoryColor}`}
                  >
                    {item.category}
                  </span>
                  <span className="text-on-surface-variant">•</span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">
                    {item.creator}
                  </span>
                </div>
                <h3 className="font-headline-sm text-headline-sm text-on-surface truncate">
                  {item.title}
                </h3>
                <p className="font-body-sm text-body-sm text-on-surface-variant line-clamp-1">
                  {item.description}
                </p>
              </div>
              <div className="flex items-center gap-space-lg shrink-0 w-full md:w-auto justify-between md:justify-end">
                <div
                  className={`flex items-center gap-space-xs px-space-md py-space-xs rounded-full ${item.trendStyle}`}
                >
                  <span className="material-symbols-outlined text-body-md">trending_up</span>
                  <span className="font-label-md text-label-md tabular-nums">{item.trend}</span>
                </div>
                <span className="font-body-sm text-body-sm text-on-surface-variant tabular-nums">
                  {item.views}
                </span>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* 04 / Voices to Follow — Popular Creators */}
      <section className="w-full px-space-md sm:px-margin pt-space-lg pb-space-xl">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-space-md mb-space-lg">
          <div className="flex flex-col gap-space-xs">
            <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary">
              04 / Voices to Follow
            </span>
            <h2 className="font-headline-md text-headline-md text-on-surface">
              Popular Creators
            </h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('channel', { channelId: 'kaelen-vance' })}
            className="font-label-lg text-label-lg text-primary hover:underline text-left"
          >
            View all filmmakers
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter">
          {popularCreators.map((creator) => {
            const following = isFollowingCreator(creator.id);
            return (
              <div
                key={creator.id}
                className="bg-surface-container rounded-xl p-space-lg flex flex-col items-center text-center gap-space-md shadow-sm hover:bg-surface-container-high transition-colors"
              >
                <button
                  type="button"
                  onClick={() => navigate('channel', { channelId: creator.id })}
                  className="flex flex-col items-center gap-space-md group cursor-pointer"
                >
                  <SmartImage
                    src={creator.avatar}
                    alt={creator.name}
                    className="w-20 h-20 rounded-full object-cover group-hover:scale-105 transition-transform"
                    fallbackIcon="person"
                  />
                  <div className="flex flex-col gap-space-xs">
                    <h3 className="font-headline-sm text-headline-sm text-on-surface group-hover:text-primary transition-colors">
                      {creator.name}
                    </h3>
                    <span className="font-body-sm text-body-sm text-on-surface-variant">
                      {creator.discipline} • {creator.followers}
                    </span>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => toggleFollowCreator(creator.id)}
                  className={`w-full py-space-sm rounded-lg font-label-lg text-label-lg transition-colors ${
                    following
                      ? 'bg-surface-container-highest text-on-surface hover:bg-surface-bright'
                      : 'bg-primary-container text-on-primary-container hover:bg-primary hover:text-on-primary'
                  }`}
                >
                  {following ? 'Following' : 'Follow'}
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
