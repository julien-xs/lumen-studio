import React, { useState } from 'react';
import { useLumen } from '../context/LumenContext';
import { StudioVisibility } from '../types/lumen';

export const UploadModal: React.FC = () => {
  const { uploadModalOpen, setUploadModalOpen, uploadStudioVideo } = useLumen();
  const [title, setTitle] = useState('');
  const [visibility, setVisibility] = useState<StudioVisibility>('Public');
  const [duration, setDuration] = useState('12:40');
  const [selectedFile, setSelectedFile] = useState<string>('');

  if (!uploadModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    uploadStudioVideo({ title, visibility, duration });
    setTitle('');
    setVisibility('Public');
    setDuration('12:40');
    setSelectedFile('');
    setUploadModalOpen(false);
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
              {selectedFile || 'Select 4K/1080p master file or thumbnail'}
            </span>
            <span className="font-body-sm text-body-sm text-on-surface-variant">
              MP4, MOV, or ProRes up to 12GB
            </span>
            <input
              type="file"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  setSelectedFile(file.name);
                  if (!title) {
                    setTitle(file.name.replace(/\.[^/.]+$/, ''));
                  }
                }
              }}
            />
          </label>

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
              className="px-space-md py-space-sm rounded-lg font-label-lg text-label-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="bg-primary-container hover:bg-primary text-on-primary-container hover:text-on-primary px-space-lg py-space-sm rounded-lg font-label-lg text-label-lg transition-colors"
            >
              Publish Video
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
