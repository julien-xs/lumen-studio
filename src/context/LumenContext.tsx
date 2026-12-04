import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { authApi, getAccessToken, setAccessToken, videoApi, playlistApi, studioApi } from '../services/api';
import {
  ALL_CATALOG_VIDEOS,
  CREATORS,
  DEFAULT_USER_PROFILE,
  INITIAL_CONTINUE_WATCHING,
  INITIAL_HISTORY,
  INITIAL_LIKED_VIDEOS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PLAYLISTS,
  INITIAL_SAVED_VIDEOS,
  INITIAL_STUDIO_VIDEOS,
  INITIAL_WATCH_COMMENTS,
  REELS_DATA,
  WATCH_DEFAULT_VIDEO,
} from '../data/lumenData';
import {
  AppSettings,
  ContinueWatchingItem,
  HistoryItem,
  NotificationItem,
  PlaylistItem,
  ReelItem,
  ScreenId,
  StudioVideoItem,
  StudioVisibility,
  UserProfile,
  VideoItem,
  VideoCategory,
  WatchComment,
} from '../types/lumen';

const isDatabaseId = (value: string) => /^[a-f0-9]{24}$/i.test(value);

function mapStudioVideo(item: any): StudioVideoItem {
  const seconds = Math.max(0, Number(item.durationSeconds) || 0);
  const duration = String(Math.floor(seconds / 60)).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0');
  return {
    id: String(item._id),
    videoId: String(item._id),
    title: item.title || 'Untitled video',
    thumbnail: item.thumbnailUrl || WATCH_DEFAULT_VIDEO.thumbnail,
    duration,
    publishedLabel: item.createdAt ? new Date(item.createdAt).toLocaleDateString() : 'Recently',
    visibility: item.visibility || 'Draft',
    views: (Number(item.views) || 0).toLocaleString(),
    comments: '—'
  };
}

function mapServerVideo(item: any): VideoItem {
  const creator = item.owner && typeof item.owner === 'object' ? item.owner : {};
  const seconds = Math.max(0, Number(item.durationSeconds) || 0);
  const minutes = Math.floor(seconds / 60);
  const duration = String(minutes).padStart(2, '0') + ':' + String(seconds % 60).padStart(2, '0');
  const validCategories: VideoCategory[] = ['filmmaking', 'design', 'tech', 'music', 'science', 'gaming', 'essays'];
  const category = validCategories.includes(item.category) ? item.category as VideoCategory : 'filmmaking';
  return {
    id: String(item._id), ownerId: String(creator._id || ''), playbackUrl: item.playbackUrl || '',
    variants: Array.isArray(item.variants) ? item.variants : [],
    title: item.title || 'Untitled video', creator: creator.displayName || 'Lumen Creator',
    creatorHandle: creator.handle ? '@' + creator.handle : '', creatorAvatar: creator.avatar || DEFAULT_USER_PROFILE.avatar,
    creatorVerified: false, thumbnail: item.thumbnailUrl || WATCH_DEFAULT_VIDEO.thumbnail,
    duration, durationSeconds: seconds, views: (Number(item.views) || 0).toLocaleString() + ' views',
    viewsNum: Number(item.views) || 0, publishedAt: item.createdAt ? new Date(item.createdAt).toLocaleDateString() : 'Recently',
    category, categoryLabel: category.charAt(0).toUpperCase() + category.slice(1), description: item.description || '',
    likesCount: Number(item.likesCount) || 0, chapters: [], badge: item.visibility === 'Unlisted' ? 'Unlisted' : undefined
  };
}
interface LumenContextValue {
  screen: ScreenId;
  activeVideoId: string;
  activeChannelId: string;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  navigate: (screen: ScreenId, opts?: { videoId?: string; channelId?: string; query?: string }) => void;

  // Theme & Settings
  settings: AppSettings;
  toggleTheme: () => void;
  setTheme: (theme: 'dark' | 'light') => void;
  updateSettings: (updater: (prev: AppSettings) => AppSettings) => void;

  // User profile & Auth
  user: UserProfile;
  updateUser: (patch: Partial<UserProfile>) => void;
  signIn: (email: string, name?: string) => void;
  signOut: () => void;

  // Catalog & Watch
  videos: VideoItem[];
  currentVideo: VideoItem;
  watchComments: Record<string, WatchComment[]>;
  addWatchComment: (videoId: string, text: string) => void;
  toggleCommentLike: (videoId: string, commentId: string) => void;

  // Library state
  savedIds: string[];
  likedIds: string[];
  dislikedIds: string[];
  toggleSaveVideo: (videoId: string) => void;
  toggleLikeVideo: (videoId: string) => void;
  toggleDislikeVideo: (videoId: string) => void;
  continueWatching: ContinueWatchingItem[];
  removeContinueWatching: (id: string) => void;
  history: HistoryItem[];
  removeHistoryItem: (id: string) => void;
  playlists: PlaylistItem[];
  createPlaylist: (title: string, visibility: 'Private' | 'Public') => void;
  deletePlaylist: (id: string) => void;
  toggleVideoInPlaylist: (playlistId: string, videoId: string) => void;

  // Creators & Subscriptions
  followedCreators: string[];
  toggleFollowCreator: (creatorIdOrHandle: string) => void;
  isFollowingCreator: (creatorIdOrHandle: string) => boolean;

  // Reels
  reels: ReelItem[];
  likedReels: string[];
  savedReels: string[];
  toggleLikeReel: (reelId: string) => void;
  toggleSaveReel: (reelId: string) => void;
  addReelComment: (reelId: string, text: string) => void;

  // Creator Studio
  studioVideos: StudioVideoItem[];
  refreshStudioVideos: () => Promise<void>;
  refreshVideos: () => Promise<void>;
  studioTagline: string;
  setStudioTagline: (tagline: string) => void;
  uploadStudioVideo: (payload: { title: string; visibility: StudioVisibility; duration: string }) => void;
  updateStudioVideo: (id: string, patch: Partial<StudioVideoItem>) => void;
  deleteStudioVideo: (id: string) => void;
  uploadModalOpen: boolean;
  setUploadModalOpen: (open: boolean) => void;

  // Notifications
  notifications: NotificationItem[];
  markAllNotificationsRead: () => void;
  markNotificationRead: (id: string) => void;
}

const LumenContext = createContext<LumenContextValue | null>(null);

const STORAGE_KEY = 'lumen_app_state_v1';

const VALID_SCREENS: ScreenId[] = [
  'discover',
  'explore',
  'reels',
  'library',
  'watch',
  'channel',
  'creator-studio',
  'search',
  'settings',
  'signin',
  'signup',
  'forgot-password',
  'reset-password',
];

function parseHash(): { screen: ScreenId; param?: string } {
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  if (!raw) return { screen: 'discover' };
  const [seg, param] = raw.split('/');
  if (VALID_SCREENS.includes(seg as ScreenId)) {
    return { screen: seg as ScreenId, param };
  }
  return { screen: 'discover' };
}

export const LumenProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const initialHash = parseHash();

  const [screen, setScreen] = useState<ScreenId>(initialHash.screen);
  const [activeVideoId, setActiveVideoId] = useState<string>(
    initialHash.screen === 'watch' && initialHash.param ? initialHash.param : WATCH_DEFAULT_VIDEO.id
  );
  const [activeChannelId, setActiveChannelId] = useState<string>(
    initialHash.screen === 'channel' && initialHash.param ? initialHash.param : CREATORS[0].id
  );
  const [searchQuery, setSearchQuery] = useState<string>('cinematography lighting');
  const [uploadModalOpen, setUploadModalOpen] = useState(false);

  const [settings, setSettings] = useState<AppSettings>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.settings) return parsed.settings;
      }
    } catch {
      // ignore
    }
    return {
      theme: 'dark',
      notifications: {
        newPremieres: true,
        weeklyDigest: true,
        commentsCritiques: false,
      },
      privacy: {
        publicWatchlist: true,
        pauseWatchHistory: false,
      },
      playback: {
        autoplayNext: true,
        defaultQuality: '4k',
        alwaysShowCaptions: true,
      },
    };
  });

  const [user, setUser] = useState<UserProfile>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.user) return parsed.user;
      }
    } catch {
      // ignore
    }
    return DEFAULT_USER_PROFILE;
  });

  const [videos, setVideos] = useState<VideoItem[]>(ALL_CATALOG_VIDEOS);
  const [savedIds, setSavedIds] = useState<string[]>(() =>
    INITIAL_SAVED_VIDEOS.map((v) => v.id)
  );
  const [likedIds, setLikedIds] = useState<string[]>(() =>
    INITIAL_LIKED_VIDEOS.map((v) => v.id)
  );
  const [dislikedIds, setDislikedIds] = useState<string[]>([]);
  const [continueWatching, setContinueWatching] = useState<ContinueWatchingItem[]>(
    INITIAL_CONTINUE_WATCHING
  );
  const [history, setHistory] = useState<HistoryItem[]>(INITIAL_HISTORY);
  const [playlists, setPlaylists] = useState<PlaylistItem[]>(INITIAL_PLAYLISTS);
  const [followedCreators, setFollowedCreators] = useState<string[]>(
    CREATORS.filter((c) => c.defaultFollowing).map((c) => c.id)
  );
  const [reels, setReels] = useState<ReelItem[]>(REELS_DATA);
  const [likedReels, setLikedReels] = useState<string[]>([]);
  const [savedReels, setSavedReels] = useState<string[]>([]);
  const [studioVideos, setStudioVideos] = useState<StudioVideoItem[]>(INITIAL_STUDIO_VIDEOS);
  const [studioTagline, setStudioTagline] = useState(
    'Independent cinema, color science & visual essays.'
  );
  const [watchComments, setWatchComments] = useState<Record<string, WatchComment[]>>({
    [WATCH_DEFAULT_VIDEO.id]: INITIAL_WATCH_COMMENTS,
  });
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const refreshVideos = useCallback(async () => {
    const { items } = await videoApi.list();
    setVideos((items || []).map(mapServerVideo));
  }, []);

  const refreshStudioVideos = useCallback(async () => {
    if (!getAccessToken()) return;
    const { items } = await studioApi.list();
    setStudioVideos((items || []).map(mapStudioVideo));
  }, []);


  useEffect(() => {
    let mounted = true;
    if (getAccessToken()) {
      authApi.me().then(({ user: profile }) => {
        if (!mounted) return;
        setUser((prev) => ({ ...prev, ...profile, signedIn: true }));
        Promise.all([playlistApi.list(), studioApi.list()]).then(([playlistResult, studioResult]) => {
          const items = playlistResult.items;
          if (mounted) setStudioVideos((studioResult.items || []).map(mapStudioVideo));
          if (!mounted) return;
          setPlaylists((items || []).map((playlist: any) => ({
            id: String(playlist._id),
            title: playlist.title,
            visibility: playlist.visibility,
            filmCount: (playlist.videos || []).length,
            totalDuration: '0m',
            covers: [],
            videoIds: (playlist.videos || []).map((video: any) => String(video._id || video))
          })));
        }).catch((error) => console.warn('Unable to load account library:', error));
      }).catch(() => {
        setAccessToken(null);
        if (mounted) setUser((prev) => ({ ...prev, signedIn: false }));
      });
    }
    refreshVideos().catch((error) => {
      console.warn('Lumen API is not reachable; showing the local preview catalog.', error);
    });
    return () => { mounted = false; };
  }, [refreshVideos]);
  // Resolve direct links to videos that are not in the first feed page.
  useEffect(() => {
    if (!isDatabaseId(activeVideoId) || videos.some((item) => item.id === activeVideoId)) return;
    let cancelled = false;
    videoApi.get(activeVideoId).then(({ video }) => {
      if (!cancelled && video) {
        const mapped = mapServerVideo(video);
        setVideos((prev) => prev.some((item) => item.id === mapped.id) ? prev : [mapped, ...prev]);
      }
    }).catch((error) => {
      if (!cancelled) console.warn('Unable to load requested video:', error);
    });
    return () => { cancelled = true; };
  }, [activeVideoId, videos]);

  // Sync dark class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [settings.theme]);

  // Persist core user/settings
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ settings, user }));
    } catch {
      // ignore
    }
  }, [settings, user]);

  // Listen to browser hashchange
  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHash();
      setScreen(parsed.screen);
      if (parsed.screen === 'watch' && parsed.param) {
        setActiveVideoId(parsed.param);
      } else if (parsed.screen === 'channel' && parsed.param) {
        setActiveChannelId(parsed.param);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback(
    (
      nextScreen: ScreenId,
      opts?: { videoId?: string; channelId?: string; query?: string }
    ) => {
      let hash = `#/${nextScreen}`;
      if (nextScreen === 'watch') {
        const vId = opts?.videoId || activeVideoId;
        setActiveVideoId(vId);
        hash = `#/watch/${vId}`;

        // Add to watch history if not paused
        if (!settings.privacy.pauseWatchHistory) {
          const found = videos.find((v) => v.id === vId);
          if (found) {
            setHistory((prev) => {
              const filtered = prev.filter((item) => item.videoId !== vId);
              return [
                {
                  id: `hist-${Date.now()}`,
                  videoId: found.id,
                  title: found.title,
                  creator: found.creator,
                  category: found.categoryLabel,
                  watchedAt: 'Just now',
                  group: 'Today',
                  thumbnail: found.thumbnail,
                  progressPct: 12,
                },
                ...filtered,
              ];
            });
          }
        }
      } else if (nextScreen === 'channel') {
        const cId = opts?.channelId || activeChannelId;
        setActiveChannelId(cId);
        hash = `#/channel/${cId}`;
      } else if (nextScreen === 'search' && opts?.query !== undefined) {
        setSearchQuery(opts.query);
      }

      setScreen(nextScreen);
      if (window.location.hash !== hash) {
        window.location.hash = hash;
      }
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [activeChannelId, activeVideoId, settings.privacy.pauseWatchHistory, videos]
  );

  const toggleTheme = useCallback(() => {
    setSettings((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  }, []);

  const setTheme = useCallback((theme: 'dark' | 'light') => {
    setSettings((prev) => ({ ...prev, theme }));
  }, []);

  const updateSettings = useCallback((updater: (prev: AppSettings) => AppSettings) => {
    setSettings((prev) => updater(prev));
  }, []);

  const updateUser = useCallback((patch: Partial<UserProfile>) => {
    setUser((prev) => ({ ...prev, ...patch }));
  }, []);

  const signIn = useCallback(
    (email: string, name?: string) => {
      setUser((prev) => ({
        ...prev,
        email: email || prev.email,
        displayName: name || prev.displayName,
        signedIn: true,
      }));
      navigate('discover');
    },
    [navigate]
  );

  const signOut = useCallback(() => {
    setAccessToken(null);
    setUser((prev) => ({ ...prev, signedIn: false }));
    navigate('signin');
  }, [navigate]);

  const currentVideo =
    videos.find((v) => v.id === activeVideoId) || WATCH_DEFAULT_VIDEO;

  const toggleSaveVideo = useCallback((videoId: string) => {
    setSavedIds((prev) =>
      prev.includes(videoId) ? prev.filter((id) => id !== videoId) : [videoId, ...prev]
    );
  }, []);

  const toggleLikeVideo = useCallback((videoId: string) => {
    if (isDatabaseId(videoId)) {
      videoApi.like(videoId).then(({ liked, likesCount }) => {
        setLikedIds((prev) => liked ? (prev.includes(videoId) ? prev : [videoId, ...prev]) : prev.filter((id) => id !== videoId));
        setDislikedIds((prev) => prev.filter((id) => id !== videoId));
        setVideos((prev) => prev.map((item) => item.id === videoId ? { ...item, likesCount } : item));
      }).catch((error) => console.error('Unable to update video like:', error));
      return;
    }
    setLikedIds((prev) => prev.includes(videoId) ? prev.filter((id) => id !== videoId) : [videoId, ...prev]);
    setDislikedIds((prev) => prev.filter((id) => id !== videoId));
  }, []);

  const toggleDislikeVideo = useCallback((videoId: string) => {
    setDislikedIds((prev) =>
      prev.includes(videoId) ? prev.filter((id) => id !== videoId) : [...prev, videoId]
    );
    setLikedIds((prev) => prev.filter((id) => id !== videoId));
  }, []);

  const removeContinueWatching = useCallback((id: string) => {
    setContinueWatching((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const removeHistoryItem = useCallback((id: string) => {
    setHistory((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const createPlaylist = useCallback((title: string, visibility: 'Private' | 'Public') => {
    if (getAccessToken()) {
      playlistApi.create(title.trim(), visibility).then(({ playlist }) => {
        setPlaylists((prev) => [{
          id: String(playlist._id), title: playlist.title, visibility: playlist.visibility,
          filmCount: playlist.videos?.length || 0, totalDuration: '0m', covers: [],
          videoIds: (playlist.videos || []).map((video: any) => String(video._id || video))
        }, ...prev]);
      }).catch((error) => console.error('Unable to create playlist:', error));
      return;
    }
    const newPl: PlaylistItem = {
      id: `pl-${Date.now()}`, title: title.trim() || 'Untitled Collection', visibility,
      filmCount: 0, totalDuration: '0m', covers: [], videoIds: [],
    };
    setPlaylists((prev) => [newPl, ...prev]);
  }, []);

  const deletePlaylist = useCallback((id: string) => {
    if (isDatabaseId(id)) {
      playlistApi.remove(id).then(() => setPlaylists((prev) => prev.filter((pl) => pl.id !== id)))
        .catch((error) => console.error('Unable to delete playlist:', error));
      return;
    }
    setPlaylists((prev) => prev.filter((pl) => pl.id !== id));
  }, []);

  const toggleVideoInPlaylist = useCallback((playlistId: string, videoId: string) => {
    if (isDatabaseId(playlistId) && isDatabaseId(videoId)) {
      const playlist = playlists.find((item) => item.id === playlistId);
      if (!playlist) return;
      const exists = playlist.videoIds.includes(videoId);
      const action = exists ? playlistApi.removeVideo(playlistId, videoId) : playlistApi.addVideo(playlistId, videoId);
      action.then(() => setPlaylists((prev) => prev.map((item) => {
        if (item.id !== playlistId) return item;
        const next = exists ? item.videoIds.filter((id) => id !== videoId) : [...item.videoIds, videoId];
        return { ...item, videoIds: next, filmCount: next.length };
      }))).catch((error) => console.error('Unable to update playlist:', error));
      return;
    }
    setPlaylists((prev) => prev.map((pl) => {
      if (pl.id !== playlistId) return pl;
      const exists = pl.videoIds.includes(videoId);
      const nextIds = exists ? pl.videoIds.filter((id) => id !== videoId) : [...pl.videoIds, videoId];
      return { ...pl, videoIds: nextIds, filmCount: nextIds.length };
    }));
  }, [playlists]);

  const toggleFollowCreator = useCallback((creatorIdOrHandle: string) => {
    if (isDatabaseId(creatorIdOrHandle)) {
      videoApi.subscribe(creatorIdOrHandle).then(({ subscribed }) => {
        setFollowedCreators((prev) => subscribed
          ? (prev.includes(creatorIdOrHandle) ? prev : [...prev, creatorIdOrHandle])
          : prev.filter((id) => id !== creatorIdOrHandle));
      }).catch((error) => console.error('Unable to update subscription:', error));
      return;
    }
    setFollowedCreators((prev) => prev.includes(creatorIdOrHandle)
      ? prev.filter((id) => id !== creatorIdOrHandle)
      : [...prev, creatorIdOrHandle]);
  }, []);

  const isFollowingCreator = useCallback(
    (creatorIdOrHandle: string) => followedCreators.includes(creatorIdOrHandle),
    [followedCreators]
  );

  const toggleLikeReel = useCallback((reelId: string) => {
    setLikedReels((prev) =>
      prev.includes(reelId) ? prev.filter((id) => id !== reelId) : [...prev, reelId]
    );
  }, []);

  const toggleSaveReel = useCallback((reelId: string) => {
    setSavedReels((prev) =>
      prev.includes(reelId) ? prev.filter((id) => id !== reelId) : [...prev, reelId]
    );
  }, []);

  const addReelComment = useCallback(
    (reelId: string, text: string) => {
      const clean = text.trim();
      if (!clean) return;
      setReels((prev) =>
        prev.map((r) =>
          r.id === reelId
            ? {
                ...r,
                commentsCount: r.commentsCount + 1,
                comments: [
                  {
                    id: `rc-${Date.now()}`,
                    author: user.displayName,
                    avatar: user.avatar,
                    time: 'Just now',
                    text: clean,
                  },
                  ...r.comments,
                ],
              }
            : r
        )
      );
    },
    [user.avatar, user.displayName]
  );

  const addWatchComment = useCallback(
    (videoId: string, text: string) => {
      const clean = text.trim();
      if (!clean) return;
      if (isDatabaseId(videoId)) {
        videoApi.addComment(videoId, clean).then(({ comment }) => {
          const author = comment.author || {};
          const newComment: WatchComment = {
            id: String(comment._id),
            author: author.displayName || 'Creator',
            avatar: author.avatar || '',
            time: 'Just now',
            text: comment.text,
            likes: 0
          };
          setWatchComments((prev) => ({ ...prev, [videoId]: [newComment, ...(prev[videoId] || [])] }));
        }).catch((error) => console.error('Unable to post comment:', error));
        return;
      }
      const newComment: WatchComment = {
        id: `wc-${Date.now()}`,
        author: user.displayName || 'You',
        initial: (user.displayName || 'Y')[0].toUpperCase(),
        time: 'Just now',
        text: clean,
        likes: 0,
        liked: false,
      };
      setWatchComments((prev) => ({
        ...prev,
        [videoId]: [newComment, ...(prev[videoId] || [])],
      }));
    },
    [user.displayName]
  );

  const toggleCommentLike = useCallback((videoId: string, commentId: string) => {
    if (isDatabaseId(commentId)) {
      videoApi.likeComment(commentId).then(({ liked, likesCount }) => {
        setWatchComments((prev) => ({
          ...prev,
          [videoId]: (prev[videoId] || []).map((item) =>
            item.id === commentId ? { ...item, liked, likes: likesCount } : item
          )
        }));
      }).catch((error) => console.error('Unable to update comment reaction:', error));
      return;
    }
    setWatchComments((prev) => {
      const list = prev[videoId] || [];
      return { ...prev, [videoId]: list.map((item) => item.id === commentId
        ? { ...item, liked: !item.liked, likes: item.liked ? item.likes - 1 : item.likes + 1 }
        : item) };
    });
  }, []);

  const uploadStudioVideo = useCallback(
    (payload: { title: string; visibility: StudioVisibility; duration: string }) => {
      const newVideoId = `custom-${Date.now()}`;
      const newItem: StudioVideoItem = {
        id: `sv-${Date.now()}`,
        videoId: newVideoId,
        title: payload.title.trim(),
        thumbnail: WATCH_DEFAULT_VIDEO.thumbnail,
        duration: payload.duration.trim() || '10:00',
        publishedLabel: 'Just now',
        visibility: payload.visibility,
        views: '0',
        comments: '0',
      };
      setStudioVideos((prev) => [newItem, ...prev]);

      if (payload.visibility === 'Public') {
        const publicVideo: VideoItem = {
          id: newVideoId,
          title: newItem.title,
          creator: user.displayName,
          creatorHandle: user.handle,
          creatorAvatar: user.avatar,
          creatorVerified: true,
          thumbnail: WATCH_DEFAULT_VIDEO.thumbnail,
          duration: newItem.duration,
          durationSeconds: 600,
          views: '0 views',
          viewsNum: 0,
          publishedAt: 'Just now',
          category: 'filmmaking',
          categoryLabel: 'Filmmaking',
          badge: 'New Release',
          description: `${newItem.title} — Published from Creator Studio.`,
          likesCount: 0,
          chapters: [{ time: '00:00', label: 'Introduction', pct: 0 }],
        };
        setVideos((prev) => [publicVideo, ...prev]);
      }
    },
    [user.avatar, user.displayName, user.handle]
  );

  const updateStudioVideo = useCallback((id: string, patch: Partial<StudioVideoItem>) => {
    if (isDatabaseId(id)) {
      studioApi.updateVideo(id, { title: patch.title, visibility: patch.visibility }).then(({ video }) => {
        setStudioVideos((prev) => prev.map((item) => item.id === id ? mapStudioVideo(video) : item));
        setVideos((prev) => prev.map((item) => item.id === id ? mapServerVideo(video) : item));
      }).catch((error) => console.error('Unable to update video:', error));
      return;
    }
    setStudioVideos((prev) => prev.map((item) => item.id === id ? { ...item, ...patch } : item));
  }, []);

  const deleteStudioVideo = useCallback((id: string) => {
    if (isDatabaseId(id)) {
      studioApi.deleteVideo(id).then(() => {
        setStudioVideos((prev) => prev.filter((item) => item.id !== id));
        setVideos((prev) => prev.filter((item) => item.id !== id));
      }).catch((error) => console.error('Unable to delete video:', error));
      return;
    }
    setStudioVideos((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, unread: false } : n))
    );
  }, []);

  return (
    <LumenContext.Provider
      value={{
        screen,
        activeVideoId,
        activeChannelId,
        searchQuery,
        setSearchQuery,
        navigate,
        settings,
        toggleTheme,
        setTheme,
        updateSettings,
        user,
        updateUser,
        signIn,
        signOut,
        videos,
        currentVideo,
        watchComments,
        addWatchComment,
        toggleCommentLike,
        savedIds,
        likedIds,
        dislikedIds,
        toggleSaveVideo,
        toggleLikeVideo,
        toggleDislikeVideo,
        continueWatching,
        removeContinueWatching,
        history,
        removeHistoryItem,
        playlists,
        createPlaylist,
        deletePlaylist,
        toggleVideoInPlaylist,
        followedCreators,
        toggleFollowCreator,
        isFollowingCreator,
        reels,
        likedReels,
        savedReels,
        toggleLikeReel,
        toggleSaveReel,
        addReelComment,
        studioVideos,
        refreshStudioVideos,
        refreshVideos,
        studioTagline,
        setStudioTagline,
        uploadStudioVideo,
        updateStudioVideo,
        deleteStudioVideo,
        uploadModalOpen,
        setUploadModalOpen,
        notifications,
        markAllNotificationsRead,
        markNotificationRead,
      }}
    >
      {children}
    </LumenContext.Provider>
  );
};

export function useLumen() {
  const ctx = useContext(LumenContext);
  if (!ctx) throw new Error('useLumen must be used within LumenProvider');
  return ctx;
}
