const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '') + '/api';
const TOKEN_KEY = 'lumen_access_token';
export function getAccessToken(): string | null { return typeof window === 'undefined' ? null : window.localStorage.getItem(TOKEN_KEY); }
export function setAccessToken(token: string | null): void {
  if (typeof window === 'undefined') return;
  if (token) window.localStorage.setItem(TOKEN_KEY, token); else window.localStorage.removeItem(TOKEN_KEY);
}
export async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  const headers = new Headers(init.headers || {});
  if (init.body && !(init.body instanceof FormData) && !headers.has('Content-Type')) headers.set('Content-Type', 'application/json');
  const token = getAccessToken(); if (token) headers.set('Authorization', 'Bearer ' + token);
  const response = await fetch(API_BASE + path, { ...init, headers });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.error || payload.message || 'Request failed (' + response.status + ').');
  return payload as T;
}
export const authApi = {
  register: (data: { displayName: string; email: string; password: string }) => apiRequest<any>('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
  verifyEmail: (data: { email: string; code: string }) => apiRequest<any>('/auth/verify-email', { method: 'POST', body: JSON.stringify(data) }),
  resendVerification: (email: string) => apiRequest<any>('/auth/resend-verification', { method: 'POST', body: JSON.stringify({ email }) }),
  login: (data: { email: string; password: string }) => apiRequest<any>('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
  forgotPassword: (email: string) => apiRequest<any>('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
  resetPassword: (token: string, password: string) => apiRequest<any>('/auth/reset-password', { method: 'POST', body: JSON.stringify({ token, password }) }),
  me: () => apiRequest<any>('/auth/me')
};
export const videoApi = {
  list: (query = '') => apiRequest<any>('/videos' + (query ? '?q=' + encodeURIComponent(query) : '')),
  get: (id: string) => apiRequest<any>('/videos/' + encodeURIComponent(id)),
  status: (id: string) => apiRequest<any>('/videos/' + encodeURIComponent(id) + '/status'),
  like: (id: string) => apiRequest<any>('/videos/' + encodeURIComponent(id) + '/like', { method: 'POST' }),
  view: (id: string) => apiRequest<any>('/videos/' + encodeURIComponent(id) + '/view', { method: 'POST' }),
  comments: (id: string) => apiRequest<any>('/videos/' + encodeURIComponent(id) + '/comments'),
  addComment: (id: string, text: string) => apiRequest<any>('/videos/' + encodeURIComponent(id) + '/comments', { method: 'POST', body: JSON.stringify({ text }) }),
  subscribe: (id: string) => apiRequest<any>('/channels/' + encodeURIComponent(id) + '/subscribe', { method: 'POST' }),
  likeComment: (id: string) => apiRequest<any>('/comments/' + encodeURIComponent(id) + '/like', { method: 'POST' })
};
export const studioApi = {
  list: () => apiRequest<any>('/studio/videos'),
  summary: () => apiRequest<any>('/studio/summary'),
  updateVideo: (id: string, patch: { title?: string; visibility?: string }) =>
    apiRequest<any>('/videos/' + encodeURIComponent(id), { method: 'PATCH', body: JSON.stringify(patch) }),
  deleteVideo: (id: string) =>
    apiRequest<any>('/videos/' + encodeURIComponent(id), { method: 'DELETE' })
};
export const playlistApi = {
  list: () => apiRequest<any>('/playlists'),
  create: (title: string, visibility: 'Private' | 'Public') => apiRequest<any>('/playlists', { method: 'POST', body: JSON.stringify({ title, visibility }) }),
  remove: (id: string) => apiRequest<any>('/playlists/' + encodeURIComponent(id), { method: 'DELETE' }),
  addVideo: (id: string, videoId: string) => apiRequest<any>('/playlists/' + encodeURIComponent(id) + '/videos', { method: 'POST', body: JSON.stringify({ videoId }) }),
  removeVideo: (id: string, videoId: string) => apiRequest<any>('/playlists/' + encodeURIComponent(id) + '/videos/' + encodeURIComponent(videoId), { method: 'DELETE' })
};
export async function uploadVideoFile(args: { file: File; title: string; description?: string; visibility: string; onProgress?: (percent: number) => void }): Promise<{ videoId: string; status: string }> {
  const started = await apiRequest<any>('/uploads', { method: 'POST', body: JSON.stringify({
    title: args.title, description: args.description || '', visibility: args.visibility,
    contentType: args.file.type || 'video/mp4', fileName: args.file.name, fileSize: args.file.size
  }) });
  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest(); xhr.open('PUT', started.uploadUrl);
    xhr.setRequestHeader('Content-Type', args.file.type || 'video/mp4');
    xhr.upload.onprogress = (event) => { if (event.lengthComputable) args.onProgress?.(Math.round(event.loaded / event.total * 100)); };
    xhr.onload = () => xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error('Cloud storage rejected the upload (' + xhr.status + ').'));
    xhr.onerror = () => reject(new Error('Upload failed. Check your connection and try again.'));
    xhr.onabort = () => reject(new Error('Upload was cancelled.'));
    xhr.send(args.file);
  });
  return apiRequest<any>('/uploads/' + encodeURIComponent(started.videoId) + '/complete', { method: 'POST' });
}
