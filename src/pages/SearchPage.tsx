import React, { useEffect, useMemo, useRef, useState } from 'react';
import { SmartImage } from '../components/SmartImage';
import { useLumen } from '../context/LumenContext';
import { SEARCH_RESULTS, SearchEntry } from '../data/lumenData';

type SearchFilter = 'all' | 'videos' | 'creators' | 'playlists' | 'reels';
type SortOption = 'Relevance' | 'Most Viewed' | 'Upload Date' | 'Duration';

const SUGGESTIONS = [
  {
    icon: 'search',
    prefix: '',
    highlight: 'cinematography lighting',
    suffix: ' techniques',
    query: 'cinematography lighting techniques',
    meta: '342 films',
    accent: false,
  },
  {
    icon: 'movie',
    prefix: '',
    highlight: 'cinematography lighting',
    suffix: ' chiaroscuro',
    query: 'cinematography lighting chiaroscuro',
    meta: '128 films',
    accent: false,
  },
  {
    icon: 'person',
    prefix: 'Roger Deakins ',
    highlight: 'cinematography lighting',
    suffix: '',
    query: 'Roger Deakins cinematography lighting',
    meta: 'Creator Spotlight',
    accent: true,
  },
  {
    icon: 'playlist_play',
    prefix: 'Anamorphic & Neon ',
    highlight: 'lighting',
    suffix: '',
    query: 'Anamorphic & Neon lighting',
    meta: 'Playlist • 18',
    accent: false,
  },
];

export const SearchPage: React.FC = () => {
  const { searchQuery, setSearchQuery, videos, navigate } = useLumen();

  const [activeFilter, setActiveFilter] = useState<SearchFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('Relevance');
  const [sortMenuOpen, setSortMenuOpen] = useState(false);
  const [suggestionsOpen, setSuggestionsOpen] = useState(false);
  const [isForcedEmpty, setIsForcedEmpty] = useState(false);

  const searchWrapperRef = useRef<HTMLDivElement>(null);
  const sortWrapperRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (
        searchWrapperRef.current &&
        !searchWrapperRef.current.contains(e.target as Node)
      ) {
        setSuggestionsOpen(false);
      }
      if (
        sortWrapperRef.current &&
        !sortWrapperRef.current.contains(e.target as Node)
      ) {
        setSortMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  // Merge primary Search Results with catalog entries for broad query support
  const combinedEntries: SearchEntry[] = useMemo(() => {
    const extraCatalog: SearchEntry[] = videos
      .filter((v) => !SEARCH_RESULTS.some((sr) => sr.videoId === v.id))
      .map((v, idx) => ({
        id: `cat-${v.id}`,
        videoId: v.id,
        filterType: 'videos',
        kicker: v.categoryLabel,
        kickerColor: 'text-primary',
        dateLabel: v.publishedAt,
        dateOrder: idx + 4,
        title: v.title,
        description: v.description,
        author: v.creator,
        authorAvatar: v.creatorAvatar,
        verified: v.creatorVerified,
        viewsLabel: v.views,
        viewsNum: v.viewsNum,
        durationLabel: v.duration,
        durationSec: v.durationSeconds,
        badge: v.badge,
        badgeStyle: v.badge ? 'bg-primary-container/20 text-primary' : undefined,
        thumbnail: v.thumbnail,
      }));
    return [...SEARCH_RESULTS, ...extraCatalog];
  }, [videos]);

  const filteredResults = useMemo(() => {
    if (isForcedEmpty) return [];
    const q = searchQuery.trim().toLowerCase();
    const isDefaultQuery =
      q === '' ||
      q === 'cinematography lighting' ||
      q.startsWith('cinematography lighting') ||
      q === 'anamorphic & neon lighting' ||
      q === 'roger deakins cinematography lighting';

    let list = combinedEntries.filter((entry) => {
      if (activeFilter !== 'all' && entry.filterType !== activeFilter) {
        return false;
      }
      if (isDefaultQuery) {
        return SEARCH_RESULTS.some((sr) => sr.id === entry.id);
      }
      const haystack = `${entry.title} ${entry.description} ${entry.author} ${entry.kicker}`.toLowerCase();
      return q.split(/\s+/).every((token) => haystack.includes(token));
    });

    if (sortBy === 'Most Viewed') {
      list = [...list].sort((a, b) => b.viewsNum - a.viewsNum);
    } else if (sortBy === 'Upload Date') {
      list = [...list].sort((a, b) => a.dateOrder - b.dateOrder);
    } else if (sortBy === 'Duration') {
      list = [...list].sort((a, b) => b.durationSec - a.durationSec);
    }

    return list;
  }, [activeFilter, combinedEntries, isForcedEmpty, searchQuery, sortBy]);

  const countLabel = useMemo(() => {
    if (filteredResults.length === 0) return '0 results';
    if (
      activeFilter === 'all' &&
      !isForcedEmpty &&
      (searchQuery.trim().toLowerCase() === 'cinematography lighting' || searchQuery.trim() === '')
    ) {
      return '1,284 results in 0.14s';
    }
    return `${filteredResults.length} curated result${filteredResults.length === 1 ? '' : 's'}`;
  }, [activeFilter, filteredResults.length, isForcedEmpty, searchQuery]);

  const handleResetFilters = () => {
    setIsForcedEmpty(false);
    setActiveFilter('all');
  };

  const handleRestoreDefaults = () => {
    setIsForcedEmpty(false);
    setSearchQuery('cinematography lighting');
    setActiveFilter('all');
    navigate('explore');
  };

  return (
    <div className="flex flex-col w-full">
      {/* Search Hero & Controls */}
      <section className="relative w-full px-margin pt-space-xl pb-space-lg overflow-hidden">
        <div className="absolute -top-24 left-1/4 w-96 h-96 bg-primary-container/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-12 right-1/4 w-72 h-72 bg-tertiary-container/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative max-w-6xl mx-auto flex flex-col gap-space-lg">
          <div className="flex items-center justify-between gap-space-md flex-wrap">
            <div className="flex items-center gap-space-sm">
              <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary">
                Lumen Index
              </span>
              <span className="text-on-surface-variant font-label-sm text-label-sm">/</span>
              <span className="font-label-sm text-label-sm text-on-surface-variant tabular-nums">
                {countLabel}
              </span>
            </div>
            <button
              onClick={() => setIsForcedEmpty((prev) => !prev)}
              className="flex items-center gap-space-xs px-space-md py-space-xs rounded-full bg-surface-container-high text-on-surface-variant hover:text-on-surface hover:bg-surface-bright transition-colors font-label-md text-label-md"
              type="button"
            >
              <span className="material-symbols-outlined text-body-md">
                {isForcedEmpty ? 'visibility' : 'visibility_off'}
              </span>
              <span>{isForcedEmpty ? 'Show Results' : 'Test Empty State'}</span>
            </button>
          </div>

          {/* Search Input & Suggestions Dropdown */}
          <div ref={searchWrapperRef} className="relative w-full">
            <div className="relative flex items-center w-full bg-surface-container-low rounded-xl shadow-xl px-space-lg py-space-md gap-space-md transition-all focus-within:bg-surface-container">
              <span className="material-symbols-outlined text-primary text-headline-md">
                search
              </span>
              <input
                ref={inputRef}
                autoComplete="off"
                value={searchQuery}
                onFocus={() => setSuggestionsOpen(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setIsForcedEmpty(false);
                  if (e.target.value.trim().length > 0) {
                    setSuggestionsOpen(true);
                  }
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    setSuggestionsOpen(false);
                  }
                }}
                placeholder="Search films, directors, lighting breakdowns, reels..."
                type="text"
                className="w-full bg-transparent outline-none font-headline-sm text-headline-sm text-on-surface placeholder:text-on-surface-variant"
              />
              {searchQuery && (
                <button
                  aria-label="Clear search"
                  onClick={() => {
                    setSearchQuery('');
                    inputRef.current?.focus();
                  }}
                  className="p-space-xs rounded-full text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors"
                  type="button"
                >
                  <span className="material-symbols-outlined text-body-lg">close</span>
                </button>
              )}
              <div className="hidden sm:flex items-center gap-space-xs pl-space-sm">
                <kbd className="px-space-sm py-space-xs rounded bg-surface-container-high text-on-surface-variant font-label-sm text-label-sm">
                  ⌘K
                </kbd>
              </div>
            </div>

            {suggestionsOpen && (
              <div className="absolute left-0 right-0 top-full mt-space-sm z-40 bg-surface-container/95 backdrop-blur-xl rounded-xl shadow-xl p-space-md flex flex-col gap-space-xs">
                <div className="flex items-center justify-between px-space-sm py-space-xs">
                  <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                    Instant Suggestions
                  </span>
                  <span className="font-label-sm text-label-sm text-primary">
                    Press Enter to search
                  </span>
                </div>
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s.query}
                    type="button"
                    onClick={() => {
                      setSearchQuery(s.query);
                      setSuggestionsOpen(false);
                      setIsForcedEmpty(false);
                    }}
                    className="flex items-center justify-between w-full px-space-md py-space-sm rounded-lg hover:bg-surface-container-high text-left transition-colors group"
                  >
                    <div className="flex items-center gap-space-md">
                      <span className="material-symbols-outlined text-on-surface-variant group-hover:text-primary text-body-lg">
                        {s.icon}
                      </span>
                      <span className="font-body-md text-body-md text-on-surface">
                        {s.prefix}
                        <strong className="text-primary font-semibold">{s.highlight}</strong>
                        {s.suffix}
                      </span>
                    </div>
                    <span
                      className={`font-label-sm text-label-sm ${
                        s.accent ? 'text-tertiary' : 'text-on-surface-variant'
                      }`}
                    >
                      {s.meta}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Filter Chips & Sort Dropdown */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-space-md pt-space-xs">
            <div className="flex items-center gap-space-sm overflow-x-auto pb-space-xs md:pb-0 scrollbar-hide">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'videos', label: 'Videos' },
                  { id: 'creators', label: 'Creators' },
                  { id: 'playlists', label: 'Playlists' },
                  { id: 'reels', label: 'Reels' },
                ] as { id: SearchFilter; label: string }[]
              ).map((chip) => {
                const active = activeFilter === chip.id;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => {
                      setActiveFilter(chip.id);
                      setIsForcedEmpty(false);
                    }}
                    className={`px-space-md py-space-sm rounded-full font-label-lg text-label-lg transition-colors shrink-0 ${
                      active
                        ? 'bg-primary-container text-on-primary-container'
                        : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface'
                    }`}
                  >
                    {chip.label}
                  </button>
                );
              })}
            </div>

            <div ref={sortWrapperRef} className="relative shrink-0">
              <button
                onClick={() => setSortMenuOpen((o) => !o)}
                className="flex items-center gap-space-sm px-space-md py-space-sm rounded-lg bg-surface-container-low hover:bg-surface-container-high text-on-surface transition-colors font-label-lg text-label-lg"
                type="button"
              >
                <span className="material-symbols-outlined text-body-lg text-on-surface-variant">
                  sort
                </span>
                <span className="text-on-surface-variant font-body-md text-body-md">Sort:</span>
                <span>{sortBy}</span>
                <span className="material-symbols-outlined text-body-lg text-on-surface-variant">
                  expand_more
                </span>
              </button>

              {sortMenuOpen && (
                <div className="absolute right-0 top-full mt-space-xs w-48 z-30 bg-surface-container-high rounded-xl shadow-xl p-space-xs flex flex-col gap-space-xs">
                  {(
                    ['Relevance', 'Most Viewed', 'Upload Date', 'Duration'] as SortOption[]
                  ).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        setSortBy(opt);
                        setSortMenuOpen(false);
                      }}
                      className={`flex items-center justify-between w-full px-space-md py-space-sm rounded-lg font-label-lg text-label-lg text-left transition-colors ${
                        sortBy === opt
                          ? 'bg-primary-container/20 text-primary'
                          : 'hover:bg-surface-bright text-on-surface'
                      }`}
                    >
                      <span>{opt}</span>
                      {sortBy === opt && (
                        <span className="material-symbols-outlined text-body-md">check</span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Results List or Empty State */}
      <section className="w-full px-margin pb-space-xl">
        <div className="max-w-6xl mx-auto">
          {filteredResults.length > 0 ? (
            <div className="flex flex-col gap-space-md">
              {filteredResults.map((item) => (
                <article
                  key={item.id}
                  onClick={() => {
                    if (item.filterType === 'creators') {
                      navigate('channel', { channelId: 'kaelen-vance' });
                    } else if (item.filterType === 'reels') {
                      navigate('reels');
                    } else {
                      navigate('watch', { videoId: item.videoId });
                    }
                  }}
                  className="group flex flex-col md:flex-row gap-space-lg p-space-md rounded-xl bg-surface-container-low hover:bg-surface-container transition-all shadow-sm hover:shadow-xl cursor-pointer"
                >
                  <div className="relative w-full md:w-80 aspect-video rounded-lg overflow-hidden shrink-0 bg-surface-container-lowest">
                    <SmartImage
                      src={item.thumbnail}
                      alt={item.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    {item.playlistBadge ? (
                      <span className="absolute bottom-space-sm right-space-sm flex items-center gap-space-xs px-space-sm py-space-xs rounded bg-surface-container-lowest/90 backdrop-blur-md text-on-surface font-label-sm text-label-sm tabular-nums">
                        <span className="material-symbols-outlined text-body-sm">
                          playlist_play
                        </span>{' '}
                        {item.playlistBadge}
                      </span>
                    ) : (
                      <span className="absolute bottom-space-sm right-space-sm px-space-sm py-space-xs rounded bg-surface-container-lowest/90 backdrop-blur-md text-on-surface font-label-sm text-label-sm tabular-nums">
                        {item.durationLabel}
                      </span>
                    )}
                    {item.badge && (
                      <span
                        className={`absolute top-space-sm left-space-sm px-space-sm py-space-xs rounded-full font-label-sm text-label-sm ${
                          item.badgeStyle || 'bg-primary-container text-on-primary-container'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-col justify-between flex-1 min-w-0 py-space-xs">
                    <div className="flex flex-col gap-space-sm">
                      <div className="flex items-center gap-space-sm">
                        <span
                          className={`font-label-sm text-label-sm uppercase tracking-wider ${item.kickerColor}`}
                        >
                          {item.kicker}
                        </span>
                        <span className="text-on-surface-variant font-body-sm text-body-sm">
                          •
                        </span>
                        <span className="font-body-sm text-body-sm text-on-surface-variant">
                          {item.dateLabel}
                        </span>
                      </div>
                      <h2 className="font-headline-md text-headline-md text-on-surface group-hover:text-primary transition-colors line-clamp-2">
                        {item.title}
                      </h2>
                      <p className="font-body-md text-body-md text-on-surface-variant line-clamp-2">
                        {item.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-space-md pt-space-md">
                      <div className="flex items-center gap-space-sm min-w-0">
                        <SmartImage
                          src={item.authorAvatar}
                          alt={item.author}
                          className="w-7 h-7 rounded-full object-cover shrink-0"
                        />
                        <span className="font-label-lg text-label-lg text-on-surface truncate">
                          {item.author}
                        </span>
                        {item.verified && (
                          <span
                            className="material-symbols-outlined text-primary text-body-md"
                            style={{ fontVariationSettings: "'FILL' 1" }}
                          >
                            verified
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-space-md shrink-0 text-on-surface-variant font-body-sm text-body-sm tabular-nums">
                        <span className="flex items-center gap-space-xs">
                          <span className="material-symbols-outlined text-body-md">
                            visibility
                          </span>{' '}
                          {item.viewsLabel}
                        </span>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center text-center py-space-xl px-space-lg rounded-xl bg-surface-container-low my-space-lg">
              <div className="w-20 h-20 rounded-full bg-surface-container-high flex items-center justify-center mb-space-lg">
                <span className="material-symbols-outlined text-display-lg text-primary">
                  movie_off
                </span>
              </div>
              <h3 className="font-headline-lg text-headline-lg text-on-surface mb-space-sm">
                No matching films or creators
              </h3>
              <p className="font-body-lg text-body-lg text-on-surface-variant max-w-md mb-space-lg">
                We couldn&apos;t find any results for{' '}
                <span className="text-on-surface font-semibold">
                  &quot;{searchQuery || 'all films'}&quot;
                </span>{' '}
                under the current filters. Try broadening your terms or resetting filters.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-space-md">
                <button
                  onClick={handleResetFilters}
                  className="px-space-lg py-space-sm rounded-lg bg-primary-container text-on-primary-container hover:bg-primary hover:text-on-primary font-label-lg text-label-lg transition-colors"
                  type="button"
                >
                  Reset All Filters
                </button>
                <button
                  onClick={handleRestoreDefaults}
                  className="px-space-lg py-space-sm rounded-lg bg-surface-container-high text-on-surface hover:bg-surface-bright font-label-lg text-label-lg transition-colors"
                  type="button"
                >
                  Explore Trending
                </button>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
