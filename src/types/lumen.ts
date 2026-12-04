export type ScreenId =
  | 'discover'
  | 'explore'
  | 'reels'
  | 'library'
  | 'watch'
  | 'channel'
  | 'creator-studio'
  | 'search'
  | 'settings'
  | 'signin'
  | 'signup'
  | 'forgot-password'
  | 'reset-password';

export type VideoCategory =
  | 'filmmaking'
  | 'design'
  | 'tech'
  | 'music'
  | 'science'
  | 'gaming'
  | 'essays';

export interface VideoChapter {
  time: string;
  label: string;
  pct: number;
}

export interface VideoItem {
  id: string;
  ownerId?: string;
  playbackUrl?: string;
  variants?: { label: string; url: string; width: number; height: number }[];
  title: string;
  creator: string;
  creatorHandle: string;
  creatorAvatar: string;
  creatorVerified?: boolean;
  creatorLocation?: string;
  creatorFollowers?: string;
  thumbnail: string;
  duration: string;
  durationSeconds: number;
  views: string;
  viewsNum: number;
  publishedAt: string;
  category: VideoCategory;
  categoryLabel: string;
  badge?: string;
  description: string;
  gearNotes?: string;
  hashtag?: string;
  likesCount: number;
  chapters: VideoChapter[];
}

export interface ReelComment {
  id: string;
  author: string;
  avatar: string;
  time: string;
  text: string;
}

export interface ReelItem {
  id: string;
  index: string;
  badge: string;
  title: string;
  creator: string;
  handle: string;
  avatar: string;
  media: string;
  caption: string;
  audio: string;
  likes: string;
  likesNum: number;
  commentsCount: number;
  duration: string;
  glowPrimary: string;
  glowSecondary: string;
  upNextTitle: string;
  upNextAuthor: string;
  upNextThumb: string;
  comments: ReelComment[];
}

export interface CreatorProfile {
  id: string;
  name: string;
  handle: string;
  discipline: string;
  followers: string;
  followersNum: number;
  avatar: string;
  banner: string;
  location: string;
  filmsCount: string;
  totalViews: string;
  bio: string;
  joined: string;
  monthlyViews: string;
  quarterlyGrowth: string;
  verified?: boolean;
  defaultFollowing?: boolean;
}

export interface WatchComment {
  id: string;
  author: string;
  avatar?: string;
  initial?: string;
  time: string;
  text: string;
  likes: number;
  liked?: boolean;
  reply?: {
    author: string;
    text: string;
  };
}

export interface ContinueWatchingItem {
  id: string;
  videoId: string;
  title: string;
  creator: string;
  thumbnail: string;
  progressPct: number;
  timeLeft: string;
}

export interface HistoryItem {
  id: string;
  videoId: string;
  title: string;
  creator: string;
  category: string;
  watchedAt: string;
  group: 'Today' | 'Earlier This Week';
  thumbnail: string;
  progressPct: number;
}

export interface PlaylistItem {
  id: string;
  title: string;
  visibility: 'Private' | 'Public';
  filmCount: number;
  totalDuration: string;
  covers: string[];
  videoIds: string[];
}

export type StudioVisibility = 'Public' | 'Unlisted' | 'Draft';

export interface StudioVideoItem {
  id: string;
  videoId?: string;
  title: string;
  thumbnail: string;
  duration: string;
  publishedLabel: string;
  visibility: StudioVisibility;
  views: string;
  comments: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  subtitle: string;
  time: string;
  unread: boolean;
  targetScreen: ScreenId;
  targetId?: string;
}

export interface UserProfile {
  displayName: string;
  handle: string;
  email: string;
  location: string;
  bio: string;
  avatar: string;
  cover: string;
  signedIn: boolean;
}

export interface AppSettings {
  theme: 'dark' | 'light';
  notifications: {
    newPremieres: boolean;
    weeklyDigest: boolean;
    commentsCritiques: boolean;
  };
  privacy: {
    publicWatchlist: boolean;
    pauseWatchHistory: boolean;
  };
  playback: {
    autoplayNext: boolean;
    defaultQuality: '4k' | '1080p' | '720p' | 'auto';
    alwaysShowCaptions: boolean;
  };
}
