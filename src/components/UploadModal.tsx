import React, { useState } from 'react';
import { useLumen } from '../context/LumenContext';
import { StudioVisibility } from '../types/lumen';
import { uploadVideoFile } from '../services/api';

export const UploadModal: React.FC = () => {
  const { uploadModalOpen, setUploadModalOpen, refreshStudioVideos, refreshVideos } = useLumen();
  const [title, setTitle] = useState('');
  const [visibility, setVisibility] = useState<StudioVisibility>('Public');
  const [duration, setDuration] = useState('12:40');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!uploadModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !selectedFile) {
      setError('Choose a video file and enter a title.');
      return;
    }
    setError('');
    setSubmitting(true);
    setProgress(0);
    try {
      const result = await uploadVideoFile({ file: selectedFile, title: title.trim(), visibility, onProgress: setProgress });
      await refreshStudioVideos().catch((refreshError) => console.warn('Video uploaded; studio refresh failed:', refreshError));
      await refreshVideos().catch((refreshError) => console.warn('Video uploaded; feed refresh failed:', refreshError));
      setTitle('');
      setVisibility('Public');
      setDuration('12:40');
      setSelectedFile(null);
      setProgress(100);
      setUploadModalOpen(false);
      window.alert('Your video is uploaded and queued for processing. Video ID: ' + result.videoId);
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : 'Video upload failed.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-surface-container-lowest/80 backdrop-blur-md flex items-center justify-center p-space-md">
      <div className="bg-surface-container rounded-xl w-full max-w-lg p-space-lg flex flex-col gap-space-md shadow-2xl">
        <div className="flex items-center justify-between">
          <div className="flex flex-col">
            <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary">
              NEW RELEASE
            </span>
            <h3 className="font-headline-md text-headline-md text-on-surface">
              Upload Video
            </h3>
          </div>
          <button
            type="button"
            aria-label="Close modal"
            onClick={() => setUploadModalOpen(false)}
            className="p-space-xs rounded-full text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-space-md">
          <label className="bg-surface-container-low hover:bg-surface-container-high rounded-xl p-space-lg flex flex-col items-center justify-center gap-space-xs cursor-pointer transition-colors text-center">
            <span className="material-symbols-outlined text-headline-lg text-primary">
              cloud_upload
            </span>
            <span className="font-label-lg text-label-lg text-on-surface">
              {selectedFile?.name || 'Select 4K/1080p master file'}
            </span>
            <span className="font-body-sm text-body-sm text-on-surface-variant">
              MP4, MOV, or WebM up to 5GB
            </span>
            <input
              type="file"
              accept="video/mp4,video/quicktime,video/webm,.mp4,.mov,.webm"
              disabled={submitting}
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setSelectedFile(file);
                  if (!title) {
                    setTitle(file.name.replace(/\.[^/.]+$/, ''));
                  }
                }
              }}
            />
          </label>

          {error && <p role="alert" className="text-error font-body-sm text-body-sm">{error}</p>}
          {submitting && <div className="flex flex-col gap-1">
            <div className="flex justify-between text-on-surface-variant font-body-sm text-body-sm"><span>Uploading video</span><span>{progress}%</span></div>
            <div className="h-2 rounded-full bg-surface-container-high overflow-hidden"><div className="h-full bg-primary transition-all" style={{ width: progress + '%' }} /></div>
          </div>}
          <label className="flex flex-col gap-space-xs">
            <span className="font-label-md text-label-md text-on-surface-variant">
              Video Title
            </span>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Lighting with Practicals in Tight Spaces"
              className="bg-surface-container-low text-on-surface font-body-md text-body-md px-space-md py-space-sm rounded-lg outline-none focus:bg-surface-container-high transition-colors"
            />
          </label>

          <div className="grid grid-cols-2 gap-space-md">
            <label className="flex flex-col gap-space-xs">
              <span className="font-label-md text-label-md text-on-surface-variant">
                Visibility
              </span>
              <select
                value={visibility}
                onChange={(e) => setVisibility(e.target.value as StudioVisibility)}
                className="bg-surface-container-low text-on-surface font-body-md text-body-md px-space-md py-space-sm rounded-lg outline-none"
              >
                <option value="Public">Public</option>
                <option value="Unlisted">Unlisted</option>
                <option value="Draft">Draft</option>
              </select>
            </label>

            <label className="flex flex-col gap-space-xs">
              <span className="font-label-md text-label-md text-on-surface-variant">
                Duration
              </span>
              <input
                type="text"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="bg-surface-container-low text-on-surface font-body-md text-body-md px-space-md py-space-sm rounded-lg outline-none"
              />
            </label>
          </div>

          <div className="flex items-center justify-end gap-space-sm pt-space-sm">
            <button
              type="button"
              onClick={() => setUploadModalOpen(false)}
              disabled={submitting}
              className="px-space-md py-space-sm rounded-lg font-label-lg text-label-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting || !selectedFile || !title.trim()}
              className="bg-primary-container hover:bg-primary text-on-primary-container hover:text-on-primary px-space-lg py-space-sm rounded-lg font-label-lg text-label-lg transition-colors"
            >
              {submitting ? (progress === 100 ? 'Queueing…' : 'Uploading…') : 'Publish Video'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
