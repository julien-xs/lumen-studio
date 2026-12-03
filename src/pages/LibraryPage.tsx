import React, { useRef, useState } from 'react';
import { SmartImage } from '../components/SmartImage';
import { useLumen } from '../context/LumenContext';

type LibraryTab = 'history' | 'saved' | 'liked' | 'playlists';

export const LibraryPage: React.FC = () => {
  const {
    navigate,
    videos,
    savedIds,
    likedIds,
    toggleSaveVideo,
    toggleLikeVideo,
    continueWatching,
    removeContinueWatching,
    history,
    removeHistoryItem,
    playlists,
    createPlaylist,
    deletePlaylist,
  } = useLumen();

  const [activeTab, setActiveTab] = useState<LibraryTab>('history');
  const [playlistModalOpen, setPlaylistModalOpen] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');
  const [newPlaylistVisibility, setNewPlaylistVisibility] = useState<'Private' | 'Public'>('Private');

  const carouselRef = useRef<HTMLDivElement>(null);

  const savedVideos = videos.filter((v) => savedIds.includes(v.id));
  const likedVideos = videos.filter((v) => likedIds.includes(v.id));
  const todayHistory = history.filter((h) => h.group === 'Today');
  const earlierHistory = history.filter((h) => h.group === 'Earlier This Week');

  const savedStatDisplay = 21 + savedIds.length;

  const scrollCarousel = (dir: -1 | 1) => {
    if (carouselRef.current) {
      carouselRef.current.scrollBy({ left: dir * 340, behavior: 'smooth' });
    }
  };

  const handleCreatePlaylist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlaylistName.trim()) return;
    createPlaylist(newPlaylistName, newPlaylistVisibility);
    setNewPlaylistName('');
    setNewPlaylistVisibility('Private');
    setPlaylistModalOpen(false);
    setActiveTab('playlists');
  };

  return (
    <div className="flex flex-col w-full">
      {/* Header & Screening Stats */}
      <section className="w-full px-margin pt-space-lg pb-space-xl">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-space-lg">
          <div className="flex flex-col gap-space-xs">
            <span className="font-label-sm text-label-sm text-primary uppercase tracking-widest">
              01 / Personal Archive
            </span>
            <h1 className="font-headline-lg text-headline-lg text-on-surface">
              Your Screening Room
            </h1>
            <p className="font-body-md text-body-md text-on-surface-variant max-w-xl">
              Pick up where you left off, revisit your saved cinema, and curate custom collections.
            </p>
          </div>

          <div className="flex items-center gap-space-lg bg-surface-container-low rounded-xl px-space-lg py-space-md shadow-sm">
            <div className="flex items-center gap-space-md">
              <div className="relative w-12 h-12 flex items-center justify-center">
                <svg className="w-12 h-12 -rotate-90 text-primary-container" viewBox="0 0 48 48">
                  <circle
                    cx="24"
                    cy="24"
                    fill="none"
                    r="20"
                    stroke="currentColor"
                    strokeOpacity="0.15"
                    strokeWidth="4"
                  />
                  <circle
                    cx="24"
                    cy="24"
                    fill="none"
                    r="20"
                    stroke="currentColor"
                    strokeDasharray="125.6"
                    strokeDashoffset="32"
                    strokeLinecap="round"
                    strokeWidth="4"
                  />
                </svg>
                <span className="absolute font-label-sm text-label-sm text-on-surface tabular-nums">
                  74%
                </span>
              </div>
              <div className="flex flex-col">
                <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                  Weekly Watch
                </span>
                <span className="font-headline-sm text-headline-sm text-on-surface tabular-nums">
                  14h 20m
                </span>
              </div>
            </div>
            <div className="w-px h-8 bg-surface-container-high" />
            <div className="flex flex-col">
              <span className="font-label-sm text-label-sm text-on-surface-variant uppercase">
                Saved Films
              </span>
              <span className="font-headline-sm text-headline-sm text-on-surface tabular-nums">
                {savedStatDisplay}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Continue Watching Carousel */}
      <section className="w-full px-margin pb-space-xl" id="continue-watching-section">
        <div className="flex items-center justify-between mb-space-md">
          <div className="flex items-center gap-space-sm">
            <h2 className="font-headline-md text-headline-md text-on-surface">
              Continue Watching
            </h2>
            <span className="px-space-sm py-space-xs rounded-full bg-surface-container-high font-label-sm text-label-sm text-on-surface-variant tabular-nums">
              {continueWatching.length}
            </span>
          </div>
          <div className="flex items-center gap-space-xs">
            <button
              aria-label="Scroll left"
              onClick={() => scrollCarousel(-1)}
              className="p-space-sm rounded-full bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors"
              type="button"
            >
              <span className="material-symbols-outlined text-body-lg">chevron_left</span>
            </button>
            <button
              aria-label="Scroll right"
              onClick={() => scrollCarousel(1)}
              className="p-space-sm rounded-full bg-surface-container-low text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors"
              type="button"
            >
              <span className="material-symbols-outlined text-body-lg">chevron_right</span>
            </button>
          </div>
        </div>

        {continueWatching.length === 0 ? (
          <div className="rounded-xl bg-surface-container-low p-space-lg text-center flex flex-col items-center gap-space-sm">
            <p className="font-body-md text-body-md text-on-surface-variant">
              Your Continue Watching queue is clear.
            </p>
            <button
              type="button"
              onClick={() => navigate('discover')}
              className="px-space-md py-space-xs rounded-lg bg-primary-container text-on-primary-container font-label-md text-label-md hover:bg-primary transition-colors"
            >
              Browse Films
            </button>
          </div>
        ) : (
          <div
            ref={carouselRef}
            className="flex gap-gutter overflow-x-auto pb-space-sm scroll-smooth scrollbar-hide"
          >
            {continueWatching.map((item) => (
              <article
                key={item.id}
                onClick={() => navigate('watch', { videoId: item.videoId })}
                className="group relative flex flex-col w-80 shrink-0 rounded-xl bg-surface-container-low hover:bg-surface-container transition-colors overflow-hidden shadow-sm cursor-pointer"
              >
                <div className="relative aspect-video w-full overflow-hidden bg-surface-container-lowest">
                  <SmartImage
                    src={item.thumbnail}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest/80 via-transparent to-transparent" />
                  <button
                    aria-label="Remove from Continue Watching"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeContinueWatching(item.id);
                    }}
                    className="absolute top-space-sm right-space-sm p-space-xs rounded-full bg-surface-container-lowest/80 backdrop-blur-md text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high opacity-0 group-hover:opacity-100 transition-opacity"
                    type="button"
                  >
                    <span className="material-symbols-outlined text-body-md">close</span>
                  </button>
                  <span className="absolute bottom-space-sm right-space-sm px-space-sm py-space-xs rounded bg-surface-container-lowest/85 backdrop-blur-md font-label-sm text-label-sm text-on-surface tabular-nums">
                    {item.timeLeft}
                  </span>
                  <div className="absolute bottom-0 left-0 right-0 h-1 bg-surface-container-highest">
                    <div
                      className="h-full bg-primary-container"
                      style={{ width: `${item.progressPct}%` }}
                    />
                  </div>
                </div>
                <div className="p-space-md flex flex-col gap-space-xs min-w-0">
                  <h3 className="font-headline-sm text-headline-sm text-on-surface truncate group-hover:text-primary transition-colors">
                    {item.title}
                  </h3>
                  <div className="flex items-center justify-between font-body-sm text-body-sm text-on-surface-variant">
                    <span className="truncate">{item.creator}</span>
                    <span className="tabular-nums">{item.progressPct}% watched</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Library Tabs + Content */}
      <section className="w-full px-margin pb-space-xl">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-md mb-space-lg">
          <div className="flex flex-wrap items-center gap-space-xs" role="tablist">
            {(
              [
                { id: 'history', label: 'Watch History' },
                { id: 'saved', label: `Saved Videos (${savedVideos.length})` },
                { id: 'liked', label: `Liked Videos (${likedVideos.length})` },
                { id: 'playlists', label: `Playlists (${playlists.length})` },
              ] as { id: LibraryTab; label: string }[]
            ).map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-space-md py-space-sm rounded-full font-label-lg text-label-lg transition-colors ${
                    isActive
                      ? 'bg-primary-container/15 text-primary'
                      : 'bg-surface-container-low text-on-surface-variant hover:bg-surface-container hover:text-on-surface'
                  }`}
                  type="button"
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
          <button
            onClick={() => setPlaylistModalOpen(true)}
            className="flex items-center justify-center gap-space-xs bg-primary-container text-on-primary-container hover:bg-primary hover:text-on-primary px-space-md py-space-sm rounded-lg font-label-lg text-label-lg transition-colors shrink-0"
            type="button"
          >
            <span className="material-symbols-outlined text-body-lg">add</span>
            <span>New Playlist</span>
          </button>
        </div>

        {/* Panel: Watch History */}
        {activeTab === 'history' && (
          <div className="flex flex-col gap-space-lg">
            {history.length === 0 ? (
              <div className="rounded-xl bg-surface-container-low p-space-xl text-center flex flex-col items-center gap-space-sm">
                <span className="material-symbols-outlined text-headline-lg text-on-surface-variant">
                  history
                </span>
                <p className="font-headline-sm text-headline-sm text-on-surface">
                  No watch history yet
                </p>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  Films you screen across Lumen will appear here.
                </p>
              </div>
            ) : (
              <>
                {todayHistory.length > 0 && (
                  <div className="flex flex-col gap-space-sm">
                    <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                      Today
                    </span>
                    <div className="flex flex-col gap-space-sm">
                      {todayHistory.map((row) => (
                        <div
                          key={row.id}
                          onClick={() => navigate('watch', { videoId: row.videoId })}
                          className="group flex flex-col sm:flex-row sm:items-center justify-between gap-space-md p-space-md rounded-xl bg-surface-container-low hover:bg-surface-container transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-space-md min-w-0">
                            <div className="relative w-40 aspect-video rounded-lg overflow-hidden shrink-0 bg-surface-container-lowest">
                              <SmartImage
                                src={row.thumbnail}
                                alt={row.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              />
                              <div className="absolute bottom-0 left-0 right-0 h-1 bg-surface-container-highest">
                                <div
                                  className="h-full bg-primary-container"
                                  style={{ width: `${row.progressPct}%` }}
                                />
                              </div>
                            </div>
                            <div className="flex flex-col gap-space-xs min-w-0">
                              <h3 className="font-headline-sm text-headline-sm text-on-surface truncate group-hover:text-primary transition-colors">
                                {row.title}
                              </h3>
                              <div className="flex items-center gap-space-sm font-body-sm text-body-sm text-on-surface-variant flex-wrap">
                                <span>{row.creator}</span>
                                <span>•</span>
                                <span>{row.category}</span>
                                <span>•</span>
                                <span>{row.watchedAt}</span>
                              </div>
                            </div>
                          </div>
                          <button
                            aria-label="Remove from history"
                            onClick={(e) => {
                              e.stopPropagation();
                              removeHistoryItem(row.id);
                            }}
                            className="self-end sm:self-center p-space-sm rounded-full text-on-surface-variant hover:bg-surface-container-high hover:text-error transition-colors"
                            type="button"
                          >
                            <span className="material-symbols-outlined text-body-lg">
                              delete_outline
                            </span>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {earlierHistory.length > 0 && (
                  <div className="flex flex-col gap-space-sm">
                    <span className="font-label-sm text-label-sm text-on-surface-variant uppercase tracking-wider">
                      Earlier This Week
                    </span>
                    <div className="flex flex-col gap-space-sm">
                      {earlierHistory.map((row) => (
                        <div
                          key={row.id}
                          onClick={() => navigate('watch', { videoId: row.videoId })}
                          className="group flex flex-col sm:flex-row sm:items-center justify-between gap-space-md p-space-md rounded-xl bg-surface-container-low hover:bg-surface-container transition-colors cursor-pointer"
                        >
                          <div className="flex items-center gap-space-md min-w-0">
                            <div className="relative w-40 aspect-video rounded-lg overflow-hidden shrink-0 bg-surface-container-lowest">
                              <SmartImage
                                src={row.thumbnail}
                                alt={row.title}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              />
                              <div className="absolute bottom-0 left-0 right-0 h-1 bg-surface-container-highest">
                                <div
                                  className="h-full bg-primary-container"
                                  style={{ width: `${row.progressPct}%` }}
                                />
                              </div>
                            </div>
                            <div className="flex flex-col gap-space-xs min-w-0">
                              <h3 className="font-headline-sm text-headline-sm text-on-surface truncate group-hover:text-primary transition-colors">
                                {row.title}
                              </h3>
                              <div className="flex items-center gap-space-sm font-body-sm text-body-sm text-on-surface-variant flex-wrap">
                                <span>{row.creator}</span>
                                <span>•</span>
                                <span>{row.category}</span>
                                <span>•</span>
                                <span>{row.watchedAt}</span>
                              </div>
                            </div>
                          </div>
                          <button
                            aria-label="Remove from history"
                            onClick={(e) => {
                              e.stopPropagation();
                              removeHistoryItem(row.id);
                            }}
                            className="self-end sm:self-center p-space-sm rounded-full text-on-surface-variant hover:bg-surface-container-high hover:text-error transition-colors"
                            type="button"
                          >
                            <span className="material-symbols-outlined text-body-lg">
                              delete_outline
                            </span>
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {/* Panel: Saved Videos */}
        {activeTab === 'saved' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter">
            {savedVideos.length === 0 ? (
              <div className="sm:col-span-2 lg:col-span-3 rounded-xl bg-surface-container-low p-space-xl text-center flex flex-col items-center gap-space-sm">
                <span className="material-symbols-outlined text-headline-lg text-on-surface-variant">
                  bookmark_border
                </span>
                <p className="font-headline-sm text-headline-sm text-on-surface">
                  No saved videos
                </p>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  Save films from Discover or Watch to build your screening watchlist.
                </p>
              </div>
            ) : (
              savedVideos.map((video) => (
                <article
                  key={video.id}
                  onClick={() => navigate('watch', { videoId: video.id })}
                  className="group flex flex-col rounded-xl bg-surface-container-low hover:bg-surface-container transition-colors overflow-hidden shadow-sm cursor-pointer"
                >
                  <div className="relative aspect-video w-full overflow-hidden bg-surface-container-lowest">
                    <SmartImage
                      src={video.thumbnail}
                      alt={video.title}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    />
                    <span className="absolute bottom-space-sm right-space-sm px-space-sm py-space-xs rounded bg-surface-container-lowest/85 backdrop-blur-md font-label-sm text-label-sm text-on-surface tabular-nums">
                      {video.duration}
                    </span>
                    <button
                      aria-label="Remove from Saved"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleSaveVideo(video.id);
                      }}
                      className="absolute top-space-sm right-space-sm p-space-xs rounded-full bg-surface-container-lowest/80 backdrop-blur-md text-primary hover:text-error transition-colors"
                      type="button"
                    >
                      <span
                        className="material-symbols-outlined text-body-md"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                      >
                        bookmark
                      </span>
                    </button>
                  </div>
                  <div className="p-space-md flex flex-col gap-space-xs min-w-0">
                    <h3 className="font-headline-sm text-headline-sm text-on-surface truncate group-hover:text-primary transition-colors">
                      {video.title}
                    </h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant truncate">
                      {video.creator} • {video.views}
                    </p>
                  </div>
                </article>
              ))
            )}
          </div>
        )}

        {/* Panel: Liked Videos */}
        {activeTab === 'liked' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter">
            {likedVideos.length === 0 ? (
              <div className="sm:col-span-2 lg:col-span-3 rounded-xl bg-surface-container-low p-space-xl text-center flex flex-col items-center gap-space-sm">
                <span className="material-symbols-outlined text-headline-lg text-on-surface-variant">
                  favorite_border
                </span>
                <p className="font-headline-sm text-headline-sm text-on-surface">
                  No liked films yet
                </p>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  Films you appreciate in Theater Mode will be collected here.
                </p>
              </div>
            ) : (
              likedVideos.map((video) => (
                <article
                  key={video.id}
                  onClick={() => navigate('watch', { videoId: video.id })}
                  className="group flex flex-col rounded-xl bg-surface-container-low hover:bg-surface-container transition-colors overflow-hidden shadow-sm cursor-pointer"
                >
                  <div className="relative aspect-video w-full overflow-hidden bg-surface-container-lowest">
                    <SmartImage
                      src={video.thumbnail}
                      alt={video.title}
                      className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                    />
                    <span className="absolute bottom-space-sm right-space-sm px-space-sm py-space-xs rounded bg-surface-container-lowest/85 backdrop-blur-md font-label-sm text-label-sm text-on-surface tabular-nums">
                      {video.duration}
                    </span>
                    <button
                      aria-label="Unlike video"
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleLikeVideo(video.id);
                      }}
                      className="absolute top-space-sm right-space-sm p-space-xs rounded-full bg-surface-container-lowest/80 backdrop-blur-md text-secondary hover:text-on-surface-variant transition-colors"
                      type="button"
                    >
                      <span
                        className="material-symbols-outlined text-body-md"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                      >
                        favorite
                      </span>
                    </button>
                  </div>
                  <div className="p-space-md flex flex-col gap-space-xs min-w-0">
                    <h3 className="font-headline-sm text-headline-sm text-on-surface truncate group-hover:text-primary transition-colors">
                      {video.title}
                    </h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant truncate">
                      {video.creator} • {video.views}
                    </p>
                  </div>
                </article>
              ))
            )}
          </div>
        )}

        {/* Panel: Playlists */}
        {activeTab === 'playlists' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-gutter">
            {playlists.map((pl) => (
              <article
                key={pl.id}
                onClick={() => {
                  if (pl.videoIds.length > 0) {
                    navigate('watch', { videoId: pl.videoIds[0] });
                  }
                }}
                className="group flex flex-col rounded-xl bg-surface-container-low hover:bg-surface-container transition-colors overflow-hidden shadow-sm cursor-pointer"
              >
                {pl.covers.length >= 2 ? (
                  <div className="relative aspect-video w-full grid grid-cols-2 gap-0.5 bg-surface-container-lowest overflow-hidden">
                    <SmartImage
                      src={pl.covers[0]}
                      alt={pl.title}
                      className="w-full h-full object-cover"
                    />
                    <SmartImage
                      src={pl.covers[1]}
                      alt={pl.title}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute bottom-space-sm right-space-sm px-space-sm py-space-xs rounded bg-surface-container-lowest/85 backdrop-blur-md font-label-sm text-label-sm text-on-surface tabular-nums">
                      {pl.filmCount} films
                    </span>
                  </div>
                ) : (
                  <div className="relative aspect-video w-full flex items-center justify-center bg-surface-container-highest">
                    <span className="material-symbols-outlined text-on-surface-variant text-headline-lg">
                      playlist_play
                    </span>
                    <span className="absolute bottom-space-sm right-space-sm px-space-sm py-space-xs rounded bg-surface-container-lowest/85 backdrop-blur-md font-label-sm text-label-sm text-on-surface tabular-nums">
                      {pl.filmCount} films
                    </span>
                  </div>
                )}
                <div className="p-space-md flex items-center justify-between gap-space-sm">
                  <div className="flex flex-col gap-space-xs min-w-0">
                    <h3 className="font-headline-sm text-headline-sm text-on-surface truncate group-hover:text-primary transition-colors">
                      {pl.title}
                    </h3>
                    <p className="font-body-sm text-body-sm text-on-surface-variant">
                      {pl.visibility} • {pl.totalDuration}
                    </p>
                  </div>
                  <button
                    aria-label="Delete playlist"
                    onClick={(e) => {
                      e.stopPropagation();
                      deletePlaylist(pl.id);
                    }}
                    className="p-space-xs rounded-full text-on-surface-variant hover:bg-surface-container-high hover:text-error transition-colors"
                    type="button"
                  >
                    <span className="material-symbols-outlined text-body-lg">delete_outline</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Create New Playlist Modal */}
      {playlistModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-surface-container-lowest/80 backdrop-blur-md p-space-md"
          onClick={() => setPlaylistModalOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-xl bg-surface-container p-space-lg shadow-xl flex flex-col gap-space-md"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-headline-md text-headline-md text-on-surface">
                Create New Playlist
              </h2>
              <button
                aria-label="Close modal"
                onClick={() => setPlaylistModalOpen(false)}
                className="p-space-xs rounded-full text-on-surface-variant hover:bg-surface-container-high hover:text-on-surface transition-colors"
                type="button"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleCreatePlaylist} className="flex flex-col gap-space-md">
              <div className="flex flex-col gap-space-xs">
                <label
                  className="font-label-md text-label-md text-on-surface-variant"
                  htmlFor="playlist-name"
                >
                  Playlist Title
                </label>
                <input
                  id="playlist-name"
                  type="text"
                  required
                  value={newPlaylistName}
                  onChange={(e) => setNewPlaylistName(e.target.value)}
                  placeholder="e.g., 16mm Experimental Shorts"
                  className="w-full rounded-lg bg-surface-container-low px-space-md py-space-sm font-body-md text-body-md text-on-surface placeholder:text-on-surface-variant/60 outline-none focus:bg-surface-container-high transition-colors"
                />
              </div>
              <div className="flex flex-col gap-space-xs">
                <label
                  className="font-label-md text-label-md text-on-surface-variant"
                  htmlFor="playlist-visibility"
                >
                  Visibility
                </label>
                <select
                  id="playlist-visibility"
                  value={newPlaylistVisibility}
                  onChange={(e) =>
                    setNewPlaylistVisibility(e.target.value as 'Private' | 'Public')
                  }
                  className="w-full rounded-lg bg-surface-container-low px-space-md py-space-sm font-body-md text-body-md text-on-surface outline-none cursor-pointer"
                >
                  <option value="Private">Private</option>
                  <option value="Public">Public</option>
                </select>
              </div>
              <div className="flex items-center justify-end gap-space-sm pt-space-sm">
                <button
                  type="button"
                  onClick={() => setPlaylistModalOpen(false)}
                  className="px-space-md py-space-sm rounded-lg bg-surface-container-high text-on-surface font-label-lg text-label-lg hover:bg-surface-bright transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-space-md py-space-sm rounded-lg bg-primary-container text-on-primary-container hover:bg-primary hover:text-on-primary font-label-lg text-label-lg transition-colors"
                >
                  Create Playlist
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
