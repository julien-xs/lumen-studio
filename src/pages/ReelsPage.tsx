import React, { useEffect, useState } from 'react';
import { SmartImage } from '../components/SmartImage';
import { useLumen } from '../context/LumenContext';

export const ReelsPage: React.FC = () => {
  const {
    reels,
    likedReels,
    savedReels,
    toggleLikeReel,
    toggleSaveReel,
    addReelComment,
    isFollowingCreator,
    toggleFollowCreator,
    navigate,
  } = useLumen();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [progress, setProgress] = useState(33);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [commentInput, setCommentInput] = useState('');
  const [shareCopied, setShareCopied] = useState(false);

  const currentReel = reels[currentIndex];
  const isLiked = likedReels.includes(currentReel.id);
  const isSaved = savedReels.includes(currentReel.id);
  const isFollowing = isFollowingCreator(currentReel.handle);

  const nextReel = () => {
    setCurrentIndex((i) => (i + 1) % reels.length);
    setProgress(12);
    setIsPlaying(true);
  };

  const prevReel = () => {
    setCurrentIndex((i) => (i - 1 + reels.length) % reels.length);
    setProgress(12);
    setIsPlaying(true);
  };

  // Simulated reel playback progress
  useEffect(() => {
    if (!isPlaying) return;
    const id = setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          return 0;
        }
        return p + 1.5;
      });
    }, 300);
    return () => clearInterval(id);
  }, [isPlaying, currentIndex]);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (drawerOpen) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        nextReel();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        prevReel();
      } else if (e.key === ' ') {
        const tag = (e.target as HTMLElement)?.tagName;
        if (tag !== 'INPUT' && tag !== 'TEXTAREA') {
          e.preventDefault();
          setIsPlaying((p) => !p);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen, reels.length]);

  const handleShare = () => {
    navigator.clipboard?.writeText(window.location.href);
    setShareCopied(true);
    setTimeout(() => setShareCopied(false), 1800);
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentInput.trim()) return;
    addReelComment(currentReel.id, commentInput);
    setCommentInput('');
  };

  return (
    <div className="relative w-full min-h-[calc(100vh-4rem)] flex items-center justify-center overflow-hidden px-space-md sm:px-margin py-space-lg">
      {/* Ambient cinema glow */}
      <div
        className={`pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[520px] h-[720px] rounded-full ${currentReel.glowPrimary} blur-[120px] transition-colors duration-700`}
      />
      <div
        className={`pointer-events-none absolute top-1/3 left-1/2 -translate-x-1/4 -translate-y-1/2 w-[360px] h-[360px] rounded-full ${currentReel.glowSecondary} blur-[100px] transition-colors duration-700`}
      />

      <div className="relative z-10 w-full max-w-6xl mx-auto grid grid-cols-12 items-center gap-gutter">
        {/* Left Sidebar: Screening Room Index + Up Next */}
        <div className="hidden lg:flex col-span-3 flex-col justify-between h-[760px] py-space-md">
          <div className="flex flex-col gap-space-sm">
            <span className="font-label-sm text-label-sm uppercase tracking-widest text-tertiary">
              Screening Room
            </span>
            <div className="flex items-center gap-space-sm tabular-nums">
              <span className="font-headline-lg text-headline-lg text-on-surface">
                {currentReel.index}
              </span>
              <span className="font-body-md text-body-md text-on-surface-variant">
                / 0{reels.length}
              </span>
            </div>
            <p className="font-body-sm text-body-sm text-on-surface-variant max-w-[200px]">
              Curated 16mm &amp; digital shorts from independent directors.
            </p>
          </div>

          <div className="flex flex-col gap-space-md bg-surface-container-low/80 backdrop-blur-xl rounded-xl p-space-md shadow-xl">
            <div className="flex items-center justify-between">
              <span className="font-label-sm text-label-sm uppercase tracking-wider text-on-surface-variant">
                Up Next
              </span>
              <span className="material-symbols-outlined text-body-lg text-primary">
                movie
              </span>
            </div>
            <button
              type="button"
              onClick={nextReel}
              className="flex items-center gap-space-sm cursor-pointer group text-left"
            >
              <SmartImage
                src={currentReel.upNextThumb}
                alt={currentReel.upNextTitle}
                className="w-12 h-16 rounded-lg object-cover shrink-0 group-hover:scale-105 transition-transform"
                fallbackIcon="movie"
              />
              <div className="min-w-0 flex flex-col gap-space-xs">
                <span className="font-label-lg text-label-lg text-on-surface truncate group-hover:text-primary transition-colors">
                  {currentReel.upNextTitle}
                </span>
                <span className="font-body-sm text-body-sm text-on-surface-variant truncate">
                  {currentReel.upNextAuthor}
                </span>
              </div>
            </button>
          </div>
        </div>

        {/* Center: 9:16 Vertical Screening Frame + Action Rail */}
        <div className="col-span-12 lg:col-span-6 flex items-center justify-center gap-space-md sm:gap-space-lg">
          <div className="relative w-full max-w-[400px] aspect-[9/16] max-h-[82vh] rounded-xl overflow-hidden bg-surface-container-lowest shadow-2xl group">
            <SmartImage
              src={currentReel.media}
              alt={currentReel.title}
              className={`w-full h-full object-cover transition-transform duration-700 ${
                isPlaying ? 'scale-[1.02]' : 'scale-100'
              }`}
              fallbackTitle={currentReel.title}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest via-surface-container-lowest/20 to-transparent pointer-events-none" />
            <div className="absolute inset-0 bg-gradient-to-b from-surface-container-lowest/50 via-transparent to-transparent pointer-events-none" />

            {/* Top Badges & Mute */}
            <div className="absolute top-space-md left-space-md right-space-md flex items-center justify-between z-20">
              <div className="flex items-center gap-space-xs bg-surface-container-lowest/70 backdrop-blur-md px-space-sm py-space-xs rounded-full">
                <span className="w-2 h-2 rounded-full bg-tertiary-container animate-pulse" />
                <span className="font-label-sm text-label-sm text-on-surface">
                  {currentReel.badge}
                </span>
              </div>
              <button
                type="button"
                aria-label={isMuted ? 'Unmute' : 'Mute'}
                onClick={() => setIsMuted((m) => !m)}
                className="w-9 h-9 rounded-full bg-surface-container-lowest/70 backdrop-blur-md flex items-center justify-center text-on-surface hover:bg-surface-container-high transition-colors"
              >
                <span className="material-symbols-outlined text-body-lg">
                  {isMuted ? 'volume_off' : 'volume_up'}
                </span>
              </button>
            </div>

            {/* Center Play/Pause Overlay */}
            <button
              type="button"
              aria-label={isPlaying ? 'Pause reel' : 'Play reel'}
              onClick={() => setIsPlaying((p) => !p)}
              className={`absolute inset-0 z-10 flex items-center justify-center transition-opacity duration-200 ${
                isPlaying ? 'opacity-0 hover:opacity-100' : 'opacity-100'
              }`}
            >
              <div className="w-16 h-16 rounded-full bg-surface-container-lowest/75 backdrop-blur-xl flex items-center justify-center text-on-surface shadow-xl">
                <span
                  className="material-symbols-outlined text-headline-lg"
                  style={{ fontVariationSettings: "'FILL' 1" }}
                >
                  {isPlaying ? 'pause' : 'play_arrow'}
                </span>
              </div>
            </button>

            {/* Bottom Creator & Audio Overlay */}
            <div className="absolute bottom-space-lg left-space-md right-12 z-20 flex flex-col gap-space-sm">
              <div className="flex items-center gap-space-sm">
                <button
                  type="button"
                  onClick={() => navigate('channel', { channelId: 'elena-rostova' })}
                  className="flex items-center gap-space-sm min-w-0 text-left"
                >
                  <SmartImage
                    src={currentReel.avatar}
                    alt={currentReel.creator}
                    className="w-10 h-10 rounded-full object-cover shrink-0"
                    fallbackIcon="person"
                  />
                  <div className="min-w-0 flex flex-col">
                    <div className="flex items-center gap-space-xs">
                      <span className="font-label-lg text-label-lg text-on-surface truncate">
                        {currentReel.creator}
                      </span>
                      <span
                        className="material-symbols-outlined text-primary text-body-md"
                        style={{ fontVariationSettings: "'FILL' 1" }}
                      >
                        verified
                      </span>
                    </div>
                    <span className="font-body-sm text-body-sm text-on-surface-variant truncate">
                      {currentReel.handle}
                    </span>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => toggleFollowCreator(currentReel.handle)}
                  className={`ml-space-xs px-space-md py-space-xs rounded-full font-label-md text-label-md transition-colors shrink-0 ${
                    isFollowing
                      ? 'bg-surface-container-high text-on-surface'
                      : 'bg-primary-container text-on-primary-container hover:bg-primary hover:text-on-primary'
                  }`}
                >
                  {isFollowing ? 'Following' : 'Follow'}
                </button>
              </div>

              <p className="font-body-md text-body-md text-on-surface line-clamp-2">
                {currentReel.caption}
              </p>

              <div className="inline-flex items-center gap-space-xs bg-surface-container-lowest/75 backdrop-blur-md px-space-sm py-space-xs rounded-full w-fit max-w-full">
                <span className="material-symbols-outlined text-tertiary text-body-md">
                  graphic_eq
                </span>
                <span className="font-label-sm text-label-sm text-on-surface truncate">
                  {currentReel.audio}
                </span>
              </div>
            </div>

            {/* Bottom Progress Bar */}
            <div className="absolute bottom-0 left-0 right-0 h-1 bg-surface-container-high z-20">
              <div
                className="h-full bg-primary-container transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Action Buttons Column */}
          <div className="flex flex-col items-center gap-space-md z-20">
            <button
              type="button"
              onClick={() => toggleLikeReel(currentReel.id)}
              className="flex flex-col items-center gap-space-xs group"
            >
              <div
                className={`w-12 h-12 rounded-full backdrop-blur-xl flex items-center justify-center transition-colors shadow-md ${
                  isLiked
                    ? 'bg-secondary-container text-on-secondary-container'
                    : 'bg-surface-container-high/80 text-on-surface group-hover:bg-surface-bright'
                }`}
              >
                <span
                  className="material-symbols-outlined text-headline-sm"
                  style={{ fontVariationSettings: isLiked ? "'FILL' 1" : "'FILL' 0" }}
                >
                  favorite
                </span>
              </div>
              <span className="font-label-sm text-label-sm text-on-surface-variant tabular-nums">
                {currentReel.likes}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen((o) => !o)}
              className="flex flex-col items-center gap-space-xs group"
            >
              <div className="w-12 h-12 rounded-full bg-surface-container-high/80 backdrop-blur-xl flex items-center justify-center text-on-surface group-hover:bg-surface-bright transition-colors shadow-md">
                <span className="material-symbols-outlined text-headline-sm">
                  chat_bubble
                </span>
              </div>
              <span className="font-label-sm text-label-sm text-on-surface-variant tabular-nums">
                {currentReel.commentsCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => toggleSaveReel(currentReel.id)}
              className="flex flex-col items-center gap-space-xs group"
            >
              <div
                className={`w-12 h-12 rounded-full backdrop-blur-xl flex items-center justify-center transition-colors shadow-md ${
                  isSaved
                    ? 'bg-primary-container text-on-primary-container'
                    : 'bg-surface-container-high/80 text-on-surface group-hover:bg-surface-bright'
                }`}
              >
                <span
                  className="material-symbols-outlined text-headline-sm"
                  style={{ fontVariationSettings: isSaved ? "'FILL' 1" : "'FILL' 0" }}
                >
                  bookmark
                </span>
              </div>
              <span className="font-label-sm text-label-sm text-on-surface-variant">
                {isSaved ? 'Saved' : 'Save'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="flex flex-col items-center gap-space-xs group"
            >
              <div className="w-12 h-12 rounded-full bg-surface-container-high/80 backdrop-blur-xl flex items-center justify-center text-on-surface group-hover:bg-surface-bright transition-colors shadow-md">
                <span className="material-symbols-outlined text-headline-sm">
                  {shareCopied ? 'check' : 'ios_share'}
                </span>
              </div>
              <span className="font-label-sm text-label-sm text-on-surface-variant">
                {shareCopied ? 'Copied' : 'Share'}
              </span>
            </button>
          </div>
        </div>

        {/* Right Sidebar: Vertical Reel Stepper */}
        <div className="hidden lg:flex col-span-3 flex-col items-end justify-center gap-space-md">
          <div className="flex flex-col items-center gap-space-sm bg-surface-container-low/80 backdrop-blur-xl p-space-sm rounded-full shadow-xl">
            <button
              type="button"
              aria-label="Previous Reel"
              onClick={prevReel}
              className="w-11 h-11 rounded-full bg-surface-container-high hover:bg-primary-container hover:text-on-primary-container text-on-surface flex items-center justify-center transition-colors"
            >
              <span className="material-symbols-outlined">arrow_upward</span>
            </button>
            <div className="flex flex-col gap-space-xs py-space-xs items-center">
              {reels.map((r, i) => (
                <button
                  key={r.id}
                  type="button"
                  aria-label={`Go to reel ${i + 1}`}
                  onClick={() => setCurrentIndex(i)}
                  className={
                    i === currentIndex
                      ? 'w-1.5 h-4 rounded-full bg-primary-container transition-all'
                      : 'w-1.5 h-1.5 rounded-full bg-surface-container-highest transition-all'
                  }
                />
              ))}
            </div>
            <button
              type="button"
              aria-label="Next Reel"
              onClick={nextReel}
              className="w-11 h-11 rounded-full bg-surface-container-high hover:bg-primary-container hover:text-on-primary-container text-on-surface flex items-center justify-center transition-colors"
            >
              <span className="material-symbols-outlined">arrow_downward</span>
            </button>
          </div>
          <span className="font-label-sm text-label-sm text-on-surface-variant [writing-mode:vertical-rl] tracking-widest uppercase">
            Scroll or use arrows
          </span>
        </div>
      </div>

      {/* Mobile Prev / Next controls */}
      <div className="lg:hidden fixed bottom-6 left-6 z-30 flex items-center gap-2 bg-surface-container-low/90 backdrop-blur-xl p-1.5 rounded-full shadow-xl">
        <button
          type="button"
          aria-label="Previous Reel"
          onClick={prevReel}
          className="w-10 h-10 rounded-full bg-surface-container-high text-on-surface flex items-center justify-center"
        >
          <span className="material-symbols-outlined">arrow_upward</span>
        </button>
        <button
          type="button"
          aria-label="Next Reel"
          onClick={nextReel}
          className="w-10 h-10 rounded-full bg-surface-container-high text-on-surface flex items-center justify-center"
        >
          <span className="material-symbols-outlined">arrow_downward</span>
        </button>
      </div>

      {/* Critique & Notes Drawer */}
      <div
        className={`fixed inset-y-0 right-0 w-full max-w-md bg-surface-container-low/95 backdrop-blur-2xl shadow-2xl z-50 transition-transform duration-300 flex flex-col ${
          drawerOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between p-space-lg">
          <div className="flex items-center gap-space-sm">
            <h2 className="font-headline-sm text-headline-sm text-on-surface">
              Critique &amp; Notes
            </h2>
            <span className="px-space-sm py-space-xs rounded-full bg-surface-container-high font-label-sm text-label-sm text-on-surface-variant tabular-nums">
              {currentReel.commentsCount}
            </span>
          </div>
          <button
            type="button"
            onClick={() => setDrawerOpen(false)}
            className="w-9 h-9 rounded-full bg-surface-container-high hover:bg-surface-bright text-on-surface flex items-center justify-center transition-colors"
          >
            <span className="material-symbols-outlined text-body-lg">close</span>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-space-lg flex flex-col gap-space-md">
          {currentReel.comments.map((c) => (
            <div key={c.id} className="flex gap-space-sm bg-surface-container p-space-md rounded-xl">
              <SmartImage
                src={c.avatar}
                alt={c.author}
                className="w-8 h-8 rounded-full object-cover shrink-0"
                fallbackIcon="person"
              />
              <div className="flex flex-col gap-space-xs min-w-0">
                <div className="flex items-center gap-space-xs">
                  <span className="font-label-md text-label-md text-on-surface">
                    {c.author}
                  </span>
                  <span className="font-body-sm text-body-sm text-on-surface-variant">
                    • {c.time}
                  </span>
                </div>
                <p className="font-body-md text-body-md text-on-surface-variant">
                  {c.text}
                </p>
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handleCommentSubmit} className="p-space-lg bg-surface-container">
          <div className="flex items-center gap-space-sm bg-surface-container-low rounded-lg px-space-md py-space-sm">
            <input
              type="text"
              value={commentInput}
              onChange={(e) => setCommentInput(e.target.value)}
              placeholder="Add a thoughtful note..."
              className="bg-transparent border-none outline-none w-full font-body-md text-body-md text-on-surface placeholder:text-on-surface-variant"
            />
            <button
              type="submit"
              className="px-space-md py-space-xs rounded-lg bg-primary-container text-on-primary-container font-label-md text-label-md hover:bg-primary transition-colors"
            >
              Post
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
