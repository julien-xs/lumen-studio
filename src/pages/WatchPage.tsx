import React, { useEffect, useRef, useState } from 'react';
import { SmartImage } from '../components/SmartImage';
import Hls from 'hls.js';
import { videoApi } from '../services/api';
import { useLumen } from '../context/LumenContext';
import { LUMEN_ASSETS, WATCH_QUEUE_VIDEOS } from '../data/lumenData';

export const WatchPage: React.FC = () => {
  const {
    currentVideo,
    navigate,
    likedIds,
    dislikedIds,
    toggleLikeVideo,
    toggleDislikeVideo,
    playlists,
    toggleVideoInPlaylist,
    isFollowingCreator,
    toggleFollowCreator,
    watchComments,
    addWatchComment,
    toggleCommentLike,
    user,
    settings,
    updateSettings,
  } = useLumen();

  const playerRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const seekWrapperRef = useRef<HTMLDivElement>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [seekPct, setSeekPct] = useState(28);
  const [hoverPct, setHoverPct] = useState<number | null>(null);
  const [volume, setVolume] = useState(85);
  const [isMuted, setIsMuted] = useState(false);
  const [speed, setSpeed] = useState<'0.5x' | '1x' | '1.25x' | '1.5x' | '2x'>('1x');
  const [speedMenuOpen, setSpeedMenuOpen] = useState(false);
  const [quality, setQuality] = useState<string>('Auto');
  const [qualityMenuOpen, setQualityMenuOpen] = useState(false);
  const [playlistMenuOpen, setPlaylistMenuOpen] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [descExpanded, setDescExpanded] = useState(false);
  const [commentText, setCommentText] = useState('');
  const [serverComments, setServerComments] = useState<Record<string, any[]>>({});
  const [openReplies, setOpenReplies] = useState<Record<string, boolean>>({});


  useEffect(() => {
    if (!/^[a-f0-9]{24}$/i.test(currentVideo.id)) return;
    let cancelled = false;
    videoApi.comments(currentVideo.id).then(({ items }) => {
      if (cancelled) return;
      const mapped = (items || []).map((item: any) => ({
        id: String(item._id),
        author: item.author?.displayName || 'Lumen Creator',
        avatar: item.author?.avatar || '',
        time: item.createdAt ? new Date(item.createdAt).toLocaleString() : '',
        text: item.text,
        likes: Array.isArray(item.likes) ? item.likes.length : 0,
        liked: false
      }));
      setServerComments((prev) => ({ ...prev, [currentVideo.id]: mapped }));
    }).catch((error) => {
      console.error('Unable to load comments:', error);
    });
    return () => { cancelled = true; };
  }, [currentVideo.id]);

  // Load a real HLS stream for database-backed videos.
  useEffect(() => {
    const element = videoRef.current;
    const source = currentVideo.playbackUrl;
    setSeekPct(0);
    setIsPlaying(false);
    if (!element || !source) return;
    let hls: Hls | null = null;
    if (element.canPlayType('application/vnd.apple.mpegurl')) {
      element.src = source;
    } else if (Hls.isSupported()) {
      hls = new Hls({ enableWorker: true, capLevelToPlayerSize: true });
      hlsRef.current = hls;
      hls.loadSource(source);
      hls.attachMedia(element);
    }
    videoApi.view(currentVideo.id).catch((error) => console.warn('View count update failed:', error));
    return () => {
      hls?.destroy();
      if (hlsRef.current === hls) hlsRef.current = null;
      element.pause();
      element.removeAttribute('src');
      element.load();
    };
  }, [currentVideo.id, currentVideo.playbackUrl]);

  useEffect(() => {
    const element = videoRef.current;
    if (!element || !currentVideo.playbackUrl) return;
    const onTime = () => {
      if (Number.isFinite(element.duration) && element.duration > 0) {
        setSeekPct((element.currentTime / element.duration) * 100);
      }
    };
    const onPlay = () => setIsPlaying(true);
    const onPause = () => setIsPlaying(false);
    const onEnded = () => {
      setIsPlaying(false);
      setSeekPct(100);
    };
    element.addEventListener('timeupdate', onTime);
    element.addEventListener('play', onPlay);
    element.addEventListener('pause', onPause);
    element.addEventListener('ended', onEnded);
    return () => {
      element.removeEventListener('timeupdate', onTime);
      element.removeEventListener('play', onPlay);
      element.removeEventListener('pause', onPause);
      element.removeEventListener('ended', onEnded);
    };
  }, [currentVideo.id, currentVideo.playbackUrl]);

  useEffect(() => {
    const element = videoRef.current;
    if (element) {
      element.volume = volume / 100;
      element.muted = isMuted;
      const rate = Number(speed.replace('x', '')) || 1;
      element.playbackRate = rate;
    }
  }, [volume, isMuted, speed, currentVideo.id]);

  const handleTogglePlayback = () => {
    const element = videoRef.current;
    if (element && currentVideo.playbackUrl) {
      if (element.paused) void element.play().catch((error) => console.warn('Playback could not start:', error));
      else element.pause();
      return;
    }
    setIsPlaying((playing) => !playing);
  };

  // Simulated playback timer
  useEffect(() => {
    if (!isPlaying || currentVideo.playbackUrl) return;
    const multiplier = parseFloat(speed) || 1;
    const interval = setInterval(() => {
      setSeekPct((prev) => {
        const step = (100 / Math.max(currentVideo.durationSeconds, 120)) * multiplier;
        if (prev + step >= 100) {
          if (settings.playback.autoplayNext) {
            const nextInQueue = WATCH_QUEUE_VIDEOS.find((q) => q.id !== currentVideo.id) || WATCH_QUEUE_VIDEOS[0];
            navigate('watch', { videoId: nextInQueue.id });
            return 0;
          }
          setIsPlaying(false);
          return 100;
        }
        return prev + step;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [isPlaying, speed, currentVideo.durationSeconds, currentVideo.id, currentVideo.playbackUrl, navigate, settings.playback.autoplayNext]);

  const formatTimeFromPct = (pct: number) => {
    const totalSec = Math.round((pct / 100) * currentVideo.durationSeconds);
    const m = String(Math.floor(totalSec / 60)).padStart(2, '0');
    const s = String(totalSec % 60).padStart(2, '0');
    return `${m}:${s}`;
  };

  const getActiveChapter = (pct: number) => {
    const chapters = currentVideo.chapters;
    if (!chapters || chapters.length === 0) return '01 • Feature';
    let activeIdx = 0;
    chapters.forEach((ch, idx) => {
      if (pct >= ch.pct) activeIdx = idx;
    });
    const num = String(activeIdx + 1).padStart(2, '0');
    const shortLabel = chapters[activeIdx].label.split(':')[0];
    return `${num} • ${shortLabel}`;
  };

  const handleSeekMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!seekWrapperRef.current) return;
    const rect = seekWrapperRef.current.getBoundingClientRect();
    const pct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    setHoverPct(pct);
  };

  const handleSeekClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!seekWrapperRef.current) return;
    const rect = seekWrapperRef.current.getBoundingClientRect();
    const pct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    setSeekPct(pct);
    const element = videoRef.current;
    if (element && currentVideo.playbackUrl && Number.isFinite(element.duration)) element.currentTime = (pct / 100) * element.duration;
  };

  const toggleFullscreen = () => {
    if (!playerRef.current) return;
    if (!document.fullscreenElement) {
      playerRef.current.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
  };

  const isLiked = likedIds.includes(currentVideo.id);
  const isDisliked = dislikedIds.includes(currentVideo.id);
  const isSubscribed = isFollowingCreator(currentVideo.ownerId || currentVideo.creatorHandle);
  const comments = /^[a-f0-9]{24}$/i.test(currentVideo.id)
    ? (serverComments[currentVideo.id] || watchComments[currentVideo.id] || [])
    : (watchComments[currentVideo.id] || watchComments['nocturne-anamorphic'] || []);

  const formattedLikes = (() => {
    const base = currentVideo.likesCount;
    if (base >= 1000) return `${(base / 1000).toFixed(1)}K`;
    return String(base);
  })();

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = commentText.trim();
    if (!text) return;
    if (/^[a-f0-9]{24}$/i.test(currentVideo.id)) {
      try {
        const { comment } = await videoApi.addComment(currentVideo.id, text);
        const mapped = {
          id: String(comment._id),
          author: comment.author?.displayName || 'Lumen Creator',
          avatar: comment.author?.avatar || '',
          time: 'Just now',
          text: comment.text,
          likes: Array.isArray(comment.likes) ? comment.likes.length : 0,
          liked: false
        };
        setServerComments((prev) => ({ ...prev, [currentVideo.id]: [mapped, ...(prev[currentVideo.id] || [])] }));
        setCommentText('');
      } catch (error) {
        console.error('Unable to post comment:', error);
      }
      return;
    }
    addWatchComment(currentVideo.id, text);
    setCommentText('');
  };

  const handleToggleCommentLike = async (commentId: string) => {
    if (/^[a-f0-9]{24}$/i.test(commentId)) {
      try {
        const { liked, likesCount } = await videoApi.likeComment(commentId);
        setServerComments((prev) => ({
          ...prev,
          [currentVideo.id]: (prev[currentVideo.id] || []).map((item) =>
            item.id === commentId ? { ...item, liked, likes: likesCount } : item
          )
        }));
      } catch (error) {
        console.error('Unable to update comment reaction:', error);
      }
      return;
    }
    toggleCommentLike(currentVideo.id, commentId);
  };

  const shareUrl = `https://lumen.cinema/watch/${currentVideo.id}`;

  return (
    <div className="flex flex-col w-full">
      {/* Theater Mode Cinema Stage */}
      <section className="w-full bg-surface-container-lowest py-space-md px-space-md sm:px-margin">
        <div className="max-w-[1440px] mx-auto">
          <div
            ref={playerRef}
            className="relative w-full aspect-video bg-surface-container-lowest rounded-xl overflow-hidden shadow-xl group select-none"
          >
            {currentVideo.playbackUrl ? (
              <video
                ref={videoRef}
                poster={currentVideo.thumbnail}
                className="absolute inset-0 w-full h-full object-contain bg-black"
                playsInline
                preload="metadata"
              />
            ) : (
              <SmartImage
                src={currentVideo.thumbnail}
                alt={currentVideo.title}
                className={`w-full h-full object-cover transition-transform duration-700 ${isPlaying ? 'scale-[1.015]' : 'scale-100'}`}
                fallbackTitle={currentVideo.title}
              />
            )}

            {/* Top Gradient & Editorial Badge */}
            <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-surface-container-lowest/80 to-transparent pointer-events-none flex items-start justify-between p-space-md sm:p-space-lg">
              <div className="flex items-center gap-space-sm flex-wrap">
                <span className="px-space-sm py-space-xs rounded-full bg-tertiary-container text-on-tertiary-container font-label-sm text-label-sm uppercase tracking-wider">
                  {currentVideo.badge || 'Staff Pick'}
                </span>
                <span className="px-space-sm py-space-xs rounded-full bg-surface-container-high/80 backdrop-blur-md text-on-surface font-label-sm text-label-sm">
                  {quality} HDR • 24fps
                </span>
              </div>
              <span className="hidden sm:inline px-space-md py-space-xs rounded-full bg-surface-container-high/80 backdrop-blur-md text-on-surface-variant font-label-md text-label-md">
                {getActiveChapter(seekPct)}
              </span>
            </div>

            {/* Center Play/Pause */}
            <button
              type="button"
              aria-label="Play or pause video"
              onClick={handleTogglePlayback}
              className={`absolute inset-0 m-auto w-20 h-20 rounded-full bg-primary-container/90 text-on-primary-container flex items-center justify-center shadow-xl hover:scale-105 transition-all cursor-pointer ${
                isPlaying ? 'opacity-0 group-hover:opacity-100' : 'opacity-90 group-hover:opacity-100'
              }`}
            >
              <span
                className="material-symbols-outlined text-display-lg"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                {isPlaying ? 'pause' : 'play_arrow'}
              </span>
            </button>

            {/* Bottom Controls */}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-surface-container-lowest via-surface-container-lowest/90 to-transparent pt-space-xl pb-space-md px-space-md sm:px-space-lg flex flex-col gap-space-sm">
              {/* Seek Bar */}
              <div
                ref={seekWrapperRef}
                onMouseMove={handleSeekMove}
                onMouseLeave={() => setHoverPct(null)}
                onClick={handleSeekClick}
                className="relative w-full h-5 flex items-center cursor-pointer group/seek"
              >
                {hoverPct !== null && (
                  <div
                    className="absolute -top-9 -translate-x-1/2 px-space-sm py-space-xs rounded bg-surface-container-high text-on-surface font-label-sm text-label-sm whitespace-nowrap shadow-md pointer-events-none"
                    style={{ left: `${hoverPct}%` }}
                  >
                    {formatTimeFromPct(hoverPct)} • {getActiveChapter(hoverPct).split('• ')[1]}
                  </div>
                )}
                <div className="w-full h-1.5 group-hover/seek:h-2.5 bg-surface-variant/60 rounded-full overflow-hidden relative transition-all">
                  <div className="absolute inset-y-0 left-0 w-3/4 bg-on-surface-variant/30 rounded-full" />
                  <div
                    className="absolute inset-y-0 left-0 bg-primary-container rounded-full transition-all duration-150"
                    style={{ width: `${seekPct}%` }}
                  />
                  {currentVideo.chapters
                    .filter((ch) => ch.pct > 0)
                    .map((ch) => (
                      <div
                        key={ch.time}
                        className="absolute inset-y-0 w-1 bg-surface-container-lowest z-10"
                        style={{ left: `${ch.pct}%` }}
                        title={`${ch.time} - ${ch.label}`}
                      />
                    ))}
                </div>
                <div
                  className="absolute -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-primary shadow-md scale-0 group-hover/seek:scale-100 transition-transform pointer-events-none"
                  style={{ left: `${seekPct}%` }}
                />
              </div>

              {/* Controls Row */}
              <div className="flex items-center justify-between gap-space-md">
                <div className="flex items-center gap-space-sm sm:gap-space-md">
                  <button
                    type="button"
                    aria-label="Play or pause"
                    onClick={handleTogglePlayback}
                    className="p-space-xs rounded-lg text-on-surface hover:bg-surface-container-high transition-colors"
                  >
                    <span
                      className="material-symbols-outlined"
                      style={{ fontVariationSettings: "'FILL' 1" }}
                    >
                      {isPlaying ? 'pause' : 'play_arrow'}
                    </span>
                  </button>

                  <div className="flex items-center gap-space-sm">
                    <button
                      type="button"
                      aria-label="Mute or unmute"
                      onClick={() => setIsMuted((m) => !m)}
                      className="p-space-xs rounded-lg text-on-surface hover:bg-surface-container-high transition-colors"
                    >
                      <span className="material-symbols-outlined">
                        {isMuted || volume === 0 ? 'volume_off' : 'volume_up'}
                      </span>
                    </button>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={isMuted ? 0 : volume}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setVolume(val);
                        setIsMuted(val === 0);
                      }}
                      aria-label="Volume"
                      className="hidden sm:block w-20 accent-primary-container cursor-pointer h-1 bg-surface-variant rounded-full"
                    />
                  </div>

                  <span className="font-label-md text-label-md text-on-surface-variant tabular-nums">
                    <span className="text-on-surface">{formatTimeFromPct(seekPct)}</span> /{' '}
                    <span>{currentVideo.duration}</span>
                  </span>
                </div>

                <div className="flex items-center gap-space-sm">
                  {/* Speed */}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => {
                        setSpeedMenuOpen((o) => !o);
                        setQualityMenuOpen(false);
                      }}
                      className="px-space-sm py-space-xs rounded-lg bg-surface-container-high/80 hover:bg-surface-container-high text-on-surface font-label-md text-label-md transition-colors"
                    >
                      {speed}
                    </button>
                    {speedMenuOpen && (
                      <div className="absolute bottom-full right-0 mb-space-sm bg-surface-container-high rounded-xl shadow-xl p-space-xs flex flex-col min-w-[88px] z-30">
                        {(['0.5x', '1x', '1.25x', '1.5x', '2x'] as const).map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => {
                              setSpeed(opt);
                              setSpeedMenuOpen(false);
                            }}
                            className={`px-space-md py-space-xs rounded-lg text-left font-label-md text-label-md ${
                              speed === opt
                                ? 'text-primary bg-primary-container/20'
                                : 'text-on-surface-variant hover:bg-surface-container-highest hover:text-on-surface'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Quality */}
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => {
                        setQualityMenuOpen((o) => !o);
                        setSpeedMenuOpen(false);
                      }}
                      className="px-space-sm py-space-xs rounded-lg bg-surface-container-high/80 hover:bg-surface-container-high text-on-surface font-label-md text-label-md flex items-center gap-space-xs transition-colors"
                    >
                      <span className="material-symbols-outlined text-body-md">hd</span>
                      <span>{quality}</span>
                    </button>
                    {qualityMenuOpen && (
                      <div className="absolute bottom-full right-0 mb-space-sm bg-surface-container-high rounded-xl shadow-xl p-space-xs flex flex-col min-w-[120px] z-30">
                        {(currentVideo.playbackUrl
                          ? [{ id: 'Auto', label: 'Auto' }, ...(currentVideo.variants || []).map((variant) => ({ id: variant.label, label: variant.label }))]
                          : [{ id: '4K', label: '4K Ultra HD' }, { id: '1080p', label: '1080p HD' }, { id: '720p', label: '720p' }]
                        ).map((q) => (
                          <button
                            key={q.id}
                            type="button"
                            onClick={() => {
                              if (hlsRef.current) {
                                if (q.id === 'Auto') hlsRef.current.currentLevel = -1;
                                else {
                                  const height = Number(q.id.replace(/[^0-9]/g, ''));
                                  const level = hlsRef.current.levels.findIndex((item) => item.height === height);
                                  if (level >= 0) hlsRef.current.currentLevel = level;
                                }
                              }
                              setQuality(q.id);
                              setQualityMenuOpen(false);
                            }}
                            className={`px-space-md py-space-xs rounded-lg text-left font-label-md text-label-md ${
                              quality === q.id ? 'text-primary bg-primary-container/20' : 'text-on-surface-variant hover:bg-surface-container-highest hover:text-on-surface'
                            }`}
                          >
                            {q.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Fullscreen */}
                  <button
                    type="button"
                    aria-label="Toggle fullscreen"
                    onClick={toggleFullscreen}
                    className="p-space-xs rounded-lg text-on-surface hover:bg-surface-container-high transition-colors"
                  >
                    <span className="material-symbols-outlined">fullscreen</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Grid */}
      <section className="max-w-[1440px] w-full mx-auto px-space-md sm:px-margin py-space-xl grid grid-cols-1 lg:grid-cols-12 gap-gutter">
        {/* Left 8 Cols */}
        <div className="lg:col-span-8 flex flex-col gap-space-lg min-w-0">
          {/* Title & Actions */}
          <div className="flex flex-col gap-space-md">
            <h1 className="font-headline-lg text-headline-lg text-on-surface">
              {currentVideo.title}
            </h1>
            <div className="flex flex-wrap items-center justify-between gap-space-md">
              <div className="flex items-center gap-space-md text-on-surface-variant font-body-md text-body-md flex-wrap">
                <span className="tabular-nums">{currentVideo.views}</span>
                <span>•</span>
                <span>{currentVideo.publishedAt}</span>
                <span>•</span>
                <span className="text-tertiary font-label-md text-label-md">
                  {currentVideo.hashtag || `#${currentVideo.categoryLabel.replace(/\s+/g, '')}`}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-space-sm">
                <div className="flex items-center bg-surface-container rounded-full p-space-xs">
                  <button
                    type="button"
                    onClick={() => toggleLikeVideo(currentVideo.id)}
                    className={`flex items-center gap-space-xs px-space-md py-space-xs rounded-full hover:bg-surface-container-high transition-colors font-label-lg text-label-lg ${
                      isLiked ? 'text-primary' : 'text-on-surface'
                    }`}
                  >
                    <span
                      className="material-symbols-outlined text-body-lg"
                      style={{ fontVariationSettings: isLiked ? "'FILL' 1" : "'FILL' 0" }}
                    >
                      thumb_up
                    </span>
                    <span className="tabular-nums">{formattedLikes}</span>
                  </button>
                  <button
                    type="button"
                    aria-label="Dislike"
                    onClick={() => toggleDislikeVideo(currentVideo.id)}
                    className={`flex items-center px-space-md py-space-xs rounded-full hover:bg-surface-container-high transition-colors ${
                      isDisliked ? 'text-secondary' : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    <span
                      className="material-symbols-outlined text-body-lg"
                      style={{ fontVariationSettings: isDisliked ? "'FILL' 1" : "'FILL' 0" }}
                    >
                      thumb_down
                    </span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setShareModalOpen(true)}
                  className="flex items-center gap-space-xs px-space-md py-space-sm rounded-full bg-surface-container hover:bg-surface-container-high text-on-surface font-label-lg text-label-lg transition-colors"
                >
                  <span className="material-symbols-outlined text-body-lg">share</span>
                  <span>Share</span>
                </button>

                {/* Save to Playlist */}
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setPlaylistMenuOpen((o) => !o)}
                    className="flex items-center gap-space-xs px-space-md py-space-sm rounded-full bg-surface-container hover:bg-surface-container-high text-on-surface font-label-lg text-label-lg transition-colors"
                  >
                    <span className="material-symbols-outlined text-body-lg">playlist_add</span>
                    <span>Save</span>
                  </button>

                  {playlistMenuOpen && (
                    <div className="absolute right-0 top-full mt-space-sm w-64 bg-surface-container-high rounded-xl shadow-xl p-space-md z-30 flex flex-col gap-space-sm">
                      <span className="font-label-lg text-label-lg text-on-surface">
                        Save to playlist
                      </span>
                      {playlists.map((pl) => {
                        const checked = pl.videoIds.includes(currentVideo.id);
                        return (
                          <label
                            key={pl.id}
                            className="flex items-center gap-space-sm cursor-pointer text-on-surface-variant hover:text-on-surface font-body-md text-body-md"
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleVideoInPlaylist(pl.id, currentVideo.id)}
                              className="accent-primary-container rounded w-4 h-4"
                            />
                            <span className="truncate">{pl.title}</span>
                          </label>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Creator Profile Card */}
          <div className="bg-surface-container rounded-xl p-space-lg flex flex-col sm:flex-row sm:items-center justify-between gap-space-md">
            <button
              type="button"
              onClick={() => navigate('channel', { channelId: currentVideo.ownerId || 'kaelen-vance' })}
              className="flex items-center gap-space-md min-w-0 text-left group"
            >
              <SmartImage
                src={currentVideo.creatorAvatar}
                alt={currentVideo.creator}
                className="w-12 h-12 rounded-full object-cover shrink-0"
                fallbackIcon="person"
              />
              <div className="flex flex-col min-w-0">
                <div className="flex items-center gap-space-xs">
                  <span className="font-headline-sm text-headline-sm text-on-surface truncate group-hover:text-primary transition-colors">
                    {currentVideo.creator}
                  </span>
                  <span
                    className="material-symbols-outlined text-primary text-body-lg"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    verified
                  </span>
                </div>
                <span className="font-body-sm text-body-sm text-on-surface-variant">
                  {currentVideo.creatorFollowers || '248K followers'} •{' '}
                  {currentVideo.creatorLocation || 'Tokyo, JP'}
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => toggleFollowCreator(currentVideo.ownerId || currentVideo.creatorHandle)}
              className={`px-space-lg py-space-sm rounded-lg font-label-lg text-label-lg transition-colors shrink-0 ${
                isSubscribed
                  ? 'bg-surface-container-high text-on-surface'
                  : 'bg-primary-container text-on-primary-container hover:bg-primary hover:text-on-primary'
              }`}
            >
              {isSubscribed ? 'Subscribed' : 'Subscribe'}
            </button>
          </div>

          {/* Expandable Description */}
          <div className="bg-surface-container-low rounded-xl p-space-lg flex flex-col gap-space-sm">
            <p className="font-body-md text-body-md text-on-surface">
              {currentVideo.description}
            </p>
            {descExpanded && (
              <div className="flex flex-col gap-space-md pt-space-sm text-on-surface-variant font-body-md text-body-md">
                {currentVideo.gearNotes && <p>{currentVideo.gearNotes}</p>}
                {currentVideo.chapters.length > 0 && (
                  <div className="flex flex-col gap-space-xs">
                    <span className="font-label-lg text-label-lg text-on-surface">Chapters</span>
                    {currentVideo.chapters.map((ch) => (
                      <button
                        key={ch.time}
                        type="button"
                        onClick={() => setSeekPct(ch.pct)}
                        className="text-left hover:text-primary transition-colors tabular-nums"
                      >
                        {ch.time} — {ch.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
            <button
              type="button"
              onClick={() => setDescExpanded((e) => !e)}
              className="self-start font-label-lg text-label-lg text-primary hover:text-on-surface transition-colors"
            >
              {descExpanded ? 'Show less' : 'Show more'}
            </button>
          </div>

          {/* Interactive Comments */}
          <div className="flex flex-col gap-space-lg pt-space-md">
            <div className="flex items-center justify-between">
              <h2 className="font-headline-md text-headline-md text-on-surface">
                Comments{' '}
                <span className="text-on-surface-variant font-body-lg text-body-lg ml-space-xs tabular-nums">
                  {/^[a-f0-9]{24}$/i.test(currentVideo.id) ? comments.length : 41 + comments.length}
                </span>
              </h2>
            </div>

            <form onSubmit={handlePostComment} className="flex items-start gap-space-md">
              <SmartImage
                src={user.avatar || LUMEN_ASSETS.userAvatar}
                alt={user.displayName}
                className="w-10 h-10 rounded-full object-cover shrink-0"
                fallbackIcon="person"
              />
              <div className="flex-1 flex flex-col gap-space-sm">
                <input
                  type="text"
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="Add a thoughtful critique or note..."
                  className="w-full bg-surface-container rounded-lg px-space-md py-space-sm font-body-md text-body-md text-on-surface placeholder:text-on-surface-variant outline-none focus:bg-surface-container-high transition-colors"
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="px-space-md py-space-xs rounded-lg bg-primary-container text-on-primary-container hover:bg-primary hover:text-on-primary font-label-lg text-label-lg transition-colors"
                  >
                    Post Comment
                  </button>
                </div>
              </div>
            </form>

            <div className="flex flex-col gap-space-lg">
              {comments.map((c) => (
                <div key={c.id} className="flex items-start gap-space-md">
                  {c.avatar ? (
                    <SmartImage
                      src={c.avatar}
                      alt={c.author}
                      className="w-10 h-10 rounded-full object-cover shrink-0"
                      fallbackIcon="person"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-primary-container text-on-primary-container flex items-center justify-center font-label-lg text-label-lg shrink-0">
                      {c.initial || 'Y'}
                    </div>
                  )}
                  <div className="flex-1 flex flex-col gap-space-xs min-w-0">
                    <div className="flex items-center gap-space-sm">
                      <span className="font-label-lg text-label-lg text-on-surface">
                        {c.author}
                      </span>
                      <span className="font-body-sm text-body-sm text-on-surface-variant">
                        {c.time}
                      </span>
                    </div>
                    <p className="font-body-md text-body-md text-on-surface-variant">
                      {c.text}
                    </p>
                    <div className="flex items-center gap-space-md pt-space-xs">
                      <button
                        type="button"
                        onClick={() => handleToggleCommentLike(c.id)}
                        className={`flex items-center gap-space-xs font-label-md text-label-md transition-colors ${
                          c.liked
                            ? 'text-primary'
                            : 'text-on-surface-variant hover:text-primary'
                        }`}
                      >
                        <span
                          className="material-symbols-outlined text-body-md"
                          style={{ fontVariationSettings: c.liked ? "'FILL' 1" : "'FILL' 0" }}
                        >
                          thumb_up
                        </span>
                        <span className="tabular-nums">{c.likes}</span>
                      </button>
                      {c.reply && (
                        <button
                          type="button"
                          onClick={() =>
                            setOpenReplies((prev) => ({
                              ...prev,
                              [c.id]: !prev[c.id],
                            }))
                          }
                          className="text-on-surface-variant hover:text-on-surface font-label-md text-label-md transition-colors"
                        >
                          1 Reply
                        </button>
                      )}
                    </div>
                    {c.reply && openReplies[c.id] && (
                      <div className="mt-space-sm bg-surface-container-low rounded-lg p-space-md">
                        <span className="font-label-md text-label-md text-primary">
                          {c.reply.author}
                        </span>
                        <p className="font-body-sm text-body-sm text-on-surface-variant mt-space-xs">
                          {c.reply.text}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Up Next Queue */}
        <aside className="lg:col-span-4 flex flex-col gap-space-md min-w-0">
          <div className="flex items-center justify-between bg-surface-container rounded-xl px-space-md py-space-sm">
            <span className="font-headline-sm text-headline-sm text-on-surface">Up Next</span>
            <label className="flex items-center gap-space-sm cursor-pointer">
              <span className="font-label-md text-label-md text-on-surface-variant">
                Autoplay
              </span>
              <button
                type="button"
                role="switch"
                aria-checked={settings.playback.autoplayNext}
                onClick={() =>
                  updateSettings((prev) => ({
                    ...prev,
                    playback: {
                      ...prev.playback,
                      autoplayNext: !prev.playback.autoplayNext,
                    },
                  }))
                }
                className={`w-10 h-5 rounded-full relative transition-colors ${
                  settings.playback.autoplayNext ? 'bg-primary-container' : 'bg-surface-variant'
                }`}
              >
                <span
                  className={`w-4 h-4 bg-on-surface rounded-full absolute top-0.5 transition-all ${
                    settings.playback.autoplayNext ? 'left-5' : 'left-0.5'
                  }`}
                />
              </button>
            </label>
          </div>

          <div className="flex flex-col gap-space-sm">
            {WATCH_QUEUE_VIDEOS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate('watch', { videoId: item.id })}
                className={`group flex gap-space-sm p-space-sm rounded-xl text-left transition-all ${
                  item.id === currentVideo.id
                    ? 'bg-surface-container-high ring-1 ring-primary/40'
                    : 'bg-surface-container hover:bg-surface-container-high'
                }`}
              >
                <div className="relative w-40 aspect-video rounded-lg overflow-hidden shrink-0 bg-surface-container-lowest">
                  <SmartImage
                    src={item.thumbnail}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    fallbackTitle={item.title}
                  />
                  <span className="absolute bottom-1 right-1 px-space-xs py-0.5 rounded bg-surface-container-lowest/90 text-on-surface font-label-sm text-label-sm tabular-nums">
                    {item.duration}
                  </span>
                </div>
                <div className="flex flex-col justify-between min-w-0 py-space-xs">
                  <span className="font-label-lg text-label-lg text-on-surface line-clamp-2 group-hover:text-primary transition-colors">
                    {item.title}
                  </span>
                  <div className="flex flex-col text-on-surface-variant font-body-sm text-body-sm">
                    <span className="truncate">{item.creator}</span>
                    <span>
                      {item.views} • {item.publishedAt}
                    </span>
                  </div>
                </div>
              </button>
            ))}
          </div>
        </aside>
      </section>

      {/* Share Modal */}
      {shareModalOpen && (
        <div className="fixed inset-0 z-50 bg-surface-container-lowest/80 backdrop-blur-md flex items-center justify-center p-margin">
          <div className="bg-surface-container-high rounded-xl shadow-xl w-full max-w-md p-space-lg flex flex-col gap-space-md">
            <div className="flex items-center justify-between">
              <h3 className="font-headline-sm text-headline-sm text-on-surface">
                Share Film
              </h3>
              <button
                type="button"
                onClick={() => setShareModalOpen(false)}
                className="p-space-xs rounded-full text-on-surface-variant hover:bg-surface-container-highest hover:text-on-surface transition-colors"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <div className="flex items-center gap-space-sm bg-surface-container rounded-lg p-space-sm">
              <input
                type="text"
                readOnly
                value={shareUrl}
                className="bg-transparent border-none outline-none w-full font-body-sm text-body-sm text-on-surface-variant"
              />
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard?.writeText(shareUrl);
                  setCopiedLink(true);
                  setTimeout(() => setCopiedLink(false), 1500);
                }}
                className="px-space-md py-space-xs rounded-lg bg-primary-container text-on-primary-container font-label-md text-label-md shrink-0 hover:bg-primary transition-colors"
              >
                {copiedLink ? 'Copied!' : 'Copy'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
