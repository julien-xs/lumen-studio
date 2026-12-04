import React, { useEffect, useState } from 'react';
import { SmartImage } from '../components/SmartImage';
import { useLumen } from '../context/LumenContext';
import { LUMEN_ASSETS } from '../data/lumenData';
import { StudioVideoItem, StudioVisibility } from '../types/lumen';

type TimeRange = 'Last 28 Days' | 'Last 90 Days' | 'Last 12 Months';
type VisibilityFilter = 'all' | StudioVisibility;

const TIMEFRAME_KPIS: Record<
  TimeRange,
  {
    views: string;
    viewsDelta: string;
    viewsPrev: string;
    watchHrs: string;
    watchDelta: string;
    watchAvg: string;
    subs: string;
    subsDelta: string;
    subsTotal: string;
    eng: string;
    engDelta: string;
  }
> = {
  'Last 28 Days': {
    views: '1.4M',
    viewsDelta: '+18.4%',
    viewsPrev: 'vs 1.18M prev.',
    watchHrs: '48.2K',
    watchDelta: '+11.2%',
    watchAvg: 'Avg. 6m 42s / view',
    subs: '+12.4K',
    subsDelta: '+24.8%',
    subsTotal: '218.9K total',
    eng: '8.7%',
    engDelta: '+1.4%',
  },
  'Last 90 Days': {
    views: '3.9M',
    viewsDelta: '+22.1%',
    viewsPrev: 'vs 3.19M prev.',
    watchHrs: '134.8K',
    watchDelta: '+16.5%',
    watchAvg: 'Avg. 7m 05s / view',
    subs: '+34.6K',
    subsDelta: '+29.4%',
    subsTotal: '218.9K total',
    eng: '9.1%',
    engDelta: '+1.9%',
  },
  'Last 12 Months': {
    views: '14.8M',
    viewsDelta: '+41.2%',
    viewsPrev: 'vs 10.5M prev.',
    watchHrs: '512.0K',
    watchDelta: '+33.0%',
    watchAvg: 'Avg. 7m 18s / view',
    subs: '+118.2K',
    subsDelta: '+54.0%',
    subsTotal: '218.9K total',
    eng: '9.4%',
    engDelta: '+2.3%',
  },
};

export const CreatorStudioPage: React.FC = () => {
  const {
    user,
    navigate,
    studioVideos,
    refreshStudioVideos,
    studioTagline,
    setStudioTagline,
    updateStudioVideo,
    deleteStudioVideo,
    setUploadModalOpen,
  } = useLumen();

  const [timeRange, setTimeRange] = useState<TimeRange>('Last 28 Days');
  const [timeMenuOpen, setTimeMenuOpen] = useState(false);
  const [visibilityFilter, setVisibilityFilter] = useState<VisibilityFilter>('all');
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saved'>('idle');
  const [editingItem, setEditingItem] = useState<StudioVideoItem | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editVisibility, setEditVisibility] = useState<StudioVisibility>('Public');
  const [editDuration, setEditDuration] = useState('');
  const [studioError, setStudioError] = useState('');

  useEffect(() => {
    refreshStudioVideos().catch((error) => {
      setStudioError(error instanceof Error ? error.message : 'Could not load your videos.');
    });
  }, [refreshStudioVideos]);

  const kpi = TIMEFRAME_KPIS[timeRange];
  const filteredRows = studioVideos.filter(
    (row) => visibilityFilter === 'all' || row.visibility === visibilityFilter
  );

  const openEditModal = (row: StudioVideoItem) => {
    setEditingItem(row);
    setEditTitle(row.title);
    setEditVisibility(row.visibility);
    setEditDuration(row.duration);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem || !editTitle.trim()) return;
    updateStudioVideo(editingItem.id, {
      title: editTitle.trim(),
      visibility: editVisibility,
      duration: editDuration.trim() || editingItem.duration,
    });
    setEditingItem(null);
  };

  const handleSaveBranding = () => {
    setSaveStatus('saved');
    setTimeout(() => setSaveStatus('idle'), 2000);
  };

  const visibilityBadgeClass = (vis: StudioVisibility) => {
    if (vis === 'Public') return 'bg-primary-container/20 text-primary';
    if (vis === 'Unlisted') return 'bg-tertiary-container/25 text-tertiary';
    return 'bg-surface-container-highest text-on-surface-variant';
  };

  const visibilityDotClass = (vis: StudioVisibility) => {
    if (vis === 'Public') return 'bg-primary';
    if (vis === 'Unlisted') return 'bg-tertiary';
    return 'bg-outline';
  };

  return (
    <div className="flex flex-col w-full">
      <div className="w-full px-margin py-space-xl flex flex-col gap-space-xl">
        {studioError && <p role="alert" className="text-error font-body-sm text-body-sm">{studioError}</p>}
        {/* Studio Header Bar */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-space-md">
          <div className="flex flex-col gap-space-xs">
            <span className="font-label-sm text-label-sm uppercase tracking-widest text-primary">
              01 / CREATOR STUDIO
            </span>
            <h1 className="font-headline-lg text-headline-lg text-on-surface">
              Channel Overview
            </h1>
            <p className="font-body-md text-body-md text-on-surface-variant">
              Performance analytics, cinema releases, and audience retention for{' '}
              <span className="text-on-surface font-medium">{user.handle || '@lumen.cinema'}</span>
            </p>
          </div>
          <div className="flex items-center gap-space-sm relative">
            <div className="relative">
              <button
                onClick={() => setTimeMenuOpen((o) => !o)}
                className="flex items-center gap-space-xs bg-surface-container-high hover:bg-surface-bright text-on-surface px-space-md py-space-sm rounded-lg font-label-lg text-label-lg transition-colors"
                type="button"
              >
                <span className="material-symbols-outlined text-body-lg">calendar_today</span>
                <span>{timeRange}</span>
                <span className="material-symbols-outlined text-body-md text-on-surface-variant">
                  expand_more
                </span>
              </button>
              {timeMenuOpen && (
                <div className="absolute right-0 top-full mt-space-xs w-48 z-30 bg-surface-container-high rounded-xl shadow-xl p-space-xs flex flex-col gap-space-xs">
                  {(['Last 28 Days', 'Last 90 Days', 'Last 12 Months'] as TimeRange[]).map(
                    (range) => (
                      <button
                        key={range}
                        type="button"
                        onClick={() => {
                          setTimeRange(range);
                          setTimeMenuOpen(false);
                        }}
                        className={`flex items-center justify-between w-full px-space-md py-space-sm rounded-lg font-label-md text-label-md text-left transition-colors ${
                          timeRange === range
                            ? 'bg-primary-container/20 text-primary'
                            : 'text-on-surface hover:bg-surface-bright'
                        }`}
                      >
                        <span>{range}</span>
                        {timeRange === range && (
                          <span className="material-symbols-outlined text-body-md">check</span>
                        )}
                      </button>
                    )
                  )}
                </div>
              )}
            </div>

            <button
              onClick={() => setUploadModalOpen(true)}
              className="flex items-center gap-space-xs bg-primary-container hover:bg-primary text-on-primary-container hover:text-on-primary px-space-md py-space-sm rounded-lg font-label-lg text-label-lg shadow-md transition-all"
              type="button"
            >
              <span className="material-symbols-outlined text-body-lg">upload</span>
              <span>Upload Video</span>
            </button>
          </div>
        </div>

        {/* Top KPI Cards with Subtle Sparklines */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-gutter">
          <div className="bg-surface-container rounded-xl p-space-lg flex flex-col justify-between gap-space-md shadow-sm hover:bg-surface-container-high transition-colors">
            <div className="flex items-center justify-between">
              <span className="font-label-md text-label-md text-on-surface-variant">
                Total Views
              </span>
              <span className="font-label-sm text-label-sm bg-primary-container/20 text-primary px-space-sm py-space-xs rounded-full tabular-nums">
                {kpi.viewsDelta}
              </span>
            </div>
            <div className="flex items-end justify-between gap-space-sm">
              <div className="flex flex-col">
                <span className="font-headline-lg text-headline-lg text-on-surface tabular-nums">
                  {kpi.views}
                </span>
                <span className="font-body-sm text-body-sm text-on-surface-variant tabular-nums">
                  {kpi.viewsPrev}
                </span>
              </div>
              <svg className="w-24 h-10 text-primary" fill="none" viewBox="0 0 100 40">
                <path
                  d="M2 34 C 15 32, 22 24, 34 26 C 46 28, 54 14, 66 16 C 78 18, 86 6, 98 4"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeWidth="2.5"
                />
              </svg>
            </div>
          </div>

          <div className="bg-surface-container rounded-xl p-space-lg flex flex-col justify-between gap-space-md shadow-sm hover:bg-surface-container-high transition-colors">
            <div className="flex items-center justify-between">
              <span className="font-label-md text-label-md text-on-surface-variant">
                Watch Time
              </span>
              <span className="font-label-sm text-label-sm bg-primary-container/20 text-primary px-space-sm py-space-xs rounded-full tabular-nums">
                {kpi.watchDelta}
              </span>
            </div>
            <div className="flex items-end justify-between gap-space-sm">
              <div className="flex flex-col">
                <span className="font-headline-lg text-headline-lg text-on-surface tabular-nums">
                  {kpi.watchHrs}{' '}
                  <span className="font-headline-sm text-headline-sm text-on-surface-variant">
                    hrs
                  </span>
                </span>
                <span className="font-body-sm text-body-sm text-on-surface-variant tabular-nums">
                  {kpi.watchAvg}
                </span>
              </div>
              <svg className="w-24 h-10 text-tertiary" fill="none" viewBox="0 0 100 40">
                <path
                  d="M2 30 C 18 28, 28 32, 40 22 C 52 12, 64 20, 76 12 C 86 6, 92 8, 98 5"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeWidth="2.5"
                />
              </svg>
            </div>
          </div>

          <div className="bg-surface-container rounded-xl p-space-lg flex flex-col justify-between gap-space-md shadow-sm hover:bg-surface-container-high transition-colors">
            <div className="flex items-center justify-between">
              <span className="font-label-md text-label-md text-on-surface-variant">
                Subscribers
              </span>
              <span className="font-label-sm text-label-sm bg-primary-container/20 text-primary px-space-sm py-space-xs rounded-full tabular-nums">
                {kpi.subsDelta}
              </span>
            </div>
            <div className="flex items-end justify-between gap-space-sm">
              <div className="flex flex-col">
                <span className="font-headline-lg text-headline-lg text-on-surface tabular-nums">
                  {kpi.subs}
                </span>
                <span className="font-body-sm text-body-sm text-on-surface-variant tabular-nums">
                  {kpi.subsTotal}
                </span>
              </div>
              <svg className="w-24 h-10 text-primary" fill="none" viewBox="0 0 100 40">
                <path
                  d="M2 36 C 14 34, 26 28, 38 24 C 50 20, 62 18, 74 10 C 84 4, 92 4, 98 2"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeWidth="2.5"
                />
              </svg>
            </div>
          </div>

          <div className="bg-surface-container rounded-xl p-space-lg flex flex-col justify-between gap-space-md shadow-sm hover:bg-surface-container-high transition-colors">
            <div className="flex items-center justify-between">
              <span className="font-label-md text-label-md text-on-surface-variant">
                Engagement
              </span>
              <span className="font-label-sm text-label-sm bg-secondary-container/40 text-secondary px-space-sm py-space-xs rounded-full tabular-nums">
                {kpi.engDelta}
              </span>
            </div>
            <div className="flex items-end justify-between gap-space-sm">
              <div className="flex flex-col">
                <span className="font-headline-lg text-headline-lg text-on-surface tabular-nums">
                  {kpi.eng}
                </span>
                <span className="font-body-sm text-body-sm text-on-surface-variant">
                  Likes &amp; comments
                </span>
              </div>
              <svg className="w-24 h-10 text-secondary" fill="none" viewBox="0 0 100 40">
                <path
                  d="M2 26 C 16 20, 28 28, 42 18 C 56 10, 68 16, 80 10 C 88 6, 94 9, 98 7"
                  stroke="currentColor"
                  strokeLinecap="round"
                  strokeWidth="2.5"
                />
              </svg>
            </div>
          </div>
        </section>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-gutter items-start">
          {/* Content Management Table */}
          <section className="lg:col-span-8 bg-surface-container rounded-xl p-space-lg flex flex-col gap-space-md shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-space-sm">
              <div className="flex flex-col">
                <span className="font-label-sm text-label-sm uppercase tracking-widest text-on-surface-variant">
                  02 / CATALOG
                </span>
                <h2 className="font-headline-md text-headline-md text-on-surface">
                  Content Management
                </h2>
              </div>
              <div className="flex items-center gap-space-xs bg-surface-container-low p-space-xs rounded-lg">
                {(
                  [
                    { id: 'all', label: 'All' },
                    { id: 'Public', label: 'Public' },
                    { id: 'Unlisted', label: 'Unlisted' },
                    { id: 'Draft', label: 'Draft' },
                  ] as { id: VisibilityFilter; label: string }[]
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setVisibilityFilter(tab.id)}
                    className={`px-space-md py-space-xs rounded font-label-md text-label-md transition-colors ${
                      visibilityFilter === tab.id
                        ? 'bg-primary-container text-on-primary-container'
                        : 'text-on-surface-variant hover:text-on-surface'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="text-on-surface-variant font-label-sm text-label-sm uppercase tracking-wider bg-surface-container-low">
                    <th className="py-space-sm px-space-md rounded-l-lg">Video</th>
                    <th className="py-space-sm px-space-md">Visibility</th>
                    <th className="py-space-sm px-space-md">Views</th>
                    <th className="py-space-sm px-space-md">Comments</th>
                    <th className="py-space-sm px-space-md text-right rounded-r-lg">Actions</th>
                  </tr>
                </thead>
                <tbody className="font-body-md text-body-md">
                  {filteredRows.length === 0 ? (
                    <tr>
                      <td
                        colSpan={5}
                        className="py-space-xl text-center font-body-md text-body-md text-on-surface-variant"
                      >
                        No videos match the {visibilityFilter} visibility filter.
                      </td>
                    </tr>
                  ) : (
                    filteredRows.map((row) => (
                      <tr
                        key={row.id}
                        className="hover:bg-surface-container-high transition-colors"
                      >
                        <td className="py-space-md px-space-md">
                          <div
                            onClick={() => {
                              if (row.videoId) {
                                navigate('watch', { videoId: row.videoId });
                              }
                            }}
                            className={`flex items-center gap-space-md min-w-0 ${
                              row.videoId ? 'cursor-pointer group' : ''
                            }`}
                          >
                            <div className="relative w-24 h-14 rounded-lg overflow-hidden shrink-0 bg-surface-container-lowest">
                              <SmartImage
                                src={row.thumbnail}
                                alt={row.title}
                                className="w-full h-full object-cover"
                              />
                              <span className="absolute bottom-1 right-1 bg-surface-container-lowest/90 text-on-surface font-label-sm text-label-sm px-1.5 py-0.5 rounded tabular-nums">
                                {row.duration}
                              </span>
                            </div>
                            <div className="flex flex-col min-w-0">
                              <span className="font-headline-sm text-headline-sm text-on-surface truncate group-hover:text-primary transition-colors">
                                {row.title}
                              </span>
                              <span className="font-body-sm text-body-sm text-on-surface-variant">
                                {row.publishedLabel}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="py-space-md px-space-md">
                          <span
                            className={`inline-flex items-center gap-1.5 font-label-sm text-label-sm px-space-sm py-space-xs rounded-full ${visibilityBadgeClass(
                              row.visibility
                            )}`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${visibilityDotClass(
                                row.visibility
                              )}`}
                            />
                            {row.visibility}
                          </span>
                        </td>
                        <td className="py-space-md px-space-md text-on-surface tabular-nums">
                          {row.views}
                        </td>
                        <td className="py-space-md px-space-md text-on-surface-variant tabular-nums">
                          {row.comments}
                        </td>
                        <td className="py-space-md px-space-md text-right">
                          <div className="inline-flex items-center gap-space-xs">
                            <button
                              aria-label="Edit video"
                              onClick={() => openEditModal(row)}
                              className="p-space-xs rounded-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-bright transition-colors"
                              type="button"
                            >
                              <span className="material-symbols-outlined text-body-lg">
                                edit
                              </span>
                            </button>
                            <button
                              aria-label="Delete video"
                              onClick={() => deleteStudioVideo(row.id)}
                              className="p-space-xs rounded-lg text-on-surface-variant hover:text-error hover:bg-error-container/30 transition-colors"
                              type="button"
                            >
                              <span className="material-symbols-outlined text-body-lg">
                                delete
                              </span>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {/* Right Column: Audience Insights & Channel Customization */}
          <aside className="lg:col-span-4 flex flex-col gap-gutter">
            <div className="bg-surface-container rounded-xl p-space-lg flex flex-col gap-space-md shadow-sm">
              <div className="flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="font-label-sm text-label-sm uppercase tracking-widest text-on-surface-variant">
                    03 / INSIGHTS
                  </span>
                  <h2 className="font-headline-md text-headline-md text-on-surface">
                    Audience Retention
                  </h2>
                </div>
                <span className="font-label-md text-label-md text-primary tabular-nums">
                  68% Avg.
                </span>
              </div>

              <div className="bg-surface-container-low rounded-lg p-space-md flex flex-col gap-space-sm">
                <svg className="w-full h-28 text-primary" fill="none" viewBox="0 0 240 80">
                  <path
                    d="M0 10 C 30 12, 50 22, 80 26 C 120 32, 160 36, 200 44 C 220 48, 232 54, 240 60"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeWidth="2.5"
                  />
                  <path
                    d="M0 10 C 30 12, 50 22, 80 26 C 120 32, 160 36, 200 44 C 220 48, 232 54, 240 60 L 240 80 L 0 80 Z"
                    fill="currentColor"
                    fillOpacity="0.1"
                  />
                </svg>
                <div className="flex justify-between font-label-sm text-label-sm text-on-surface-variant tabular-nums">
                  <span>0:00</span>
                  <span>04:30</span>
                  <span>09:00</span>
                  <span>14:22</span>
                </div>
              </div>

              <div className="flex flex-col gap-space-sm">
                <span className="font-label-md text-label-md text-on-surface-variant">
                  Top Geographies
                </span>
                <div className="flex flex-col gap-space-xs">
                  <div className="flex items-center justify-between font-body-sm text-body-sm">
                    <span className="text-on-surface">United States</span>
                    <span className="text-on-surface-variant tabular-nums">38%</span>
                  </div>
                  <div className="w-full h-1.5 bg-surface-container-highest rounded-full overflow-hidden">
                    <div className="h-full bg-primary rounded-full" style={{ width: '38%' }} />
                  </div>
                </div>
                <div className="flex flex-col gap-space-xs">
                  <div className="flex items-center justify-between font-body-sm text-body-sm">
                    <span className="text-on-surface">United Kingdom</span>
                    <span className="text-on-surface-variant tabular-nums">21%</span>
                  </div>
                  <div className="w-full h-1.5 bg-surface-container-highest rounded-full overflow-hidden">
                    <div className="h-full bg-tertiary rounded-full" style={{ width: '21%' }} />
                  </div>
                </div>
                <div className="flex flex-col gap-space-xs">
                  <div className="flex items-center justify-between font-body-sm text-body-sm">
                    <span className="text-on-surface">Japan</span>
                    <span className="text-on-surface-variant tabular-nums">16%</span>
                  </div>
                  <div className="w-full h-1.5 bg-surface-container-highest rounded-full overflow-hidden">
                    <div className="h-full bg-secondary rounded-full" style={{ width: '16%' }} />
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-surface-container rounded-xl p-space-lg flex flex-col gap-space-md shadow-sm">
              <div className="flex flex-col">
                <span className="font-label-sm text-label-sm uppercase tracking-widest text-on-surface-variant">
                  04 / BRANDING
                </span>
                <h2 className="font-headline-md text-headline-md text-on-surface">
                  Channel Customization
                </h2>
              </div>
              <div className="relative h-24 rounded-lg overflow-hidden bg-surface-container-lowest">
                <SmartImage
                  src={LUMEN_ASSETS.studioBanner}
                  alt="Channel Banner"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-surface-container-lowest/90 to-transparent flex items-end p-space-sm">
                  <span className="font-label-sm text-label-sm text-on-surface">
                    Channel Banner • 2560 × 1440
                  </span>
                </div>
              </div>
              <div className="flex flex-col gap-space-sm">
                <label className="flex flex-col gap-space-xs">
                  <span className="font-label-md text-label-md text-on-surface-variant">
                    Channel Tagline
                  </span>
                  <input
                    className="bg-surface-container-low text-on-surface font-body-md text-body-md px-space-md py-space-sm rounded-lg outline-none focus:bg-surface-container-high transition-colors"
                    type="text"
                    value={studioTagline}
                    onChange={(e) => setStudioTagline(e.target.value)}
                  />
                </label>
                <div className="flex items-center justify-between pt-space-xs">
                  <span
                    className={`font-body-sm text-body-sm ${
                      saveStatus === 'saved' ? 'text-primary font-medium' : 'text-on-surface-variant'
                    }`}
                  >
                    {saveStatus === 'saved' ? 'Branding saved' : 'All changes synced'}
                  </span>
                  <button
                    onClick={handleSaveBranding}
                    className="bg-surface-container-high hover:bg-primary-container text-on-surface hover:text-on-primary-container px-space-md py-space-xs rounded-lg font-label-md text-label-md transition-colors"
                    type="button"
                  >
                    Save Branding
                  </button>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Edit Video Modal */}
      {editingItem && (
        <div
          className="fixed inset-0 z-50 bg-surface-container-lowest/80 backdrop-blur-md flex items-center justify-center p-space-md"
          onClick={() => setEditingItem(null)}
        >
          <div
            className="bg-surface-container rounded-xl w-full max-w-md p-space-lg flex flex-col gap-space-md shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-headline-md text-headline-md text-on-surface">
                Edit Release Details
              </h3>
              <button
                aria-label="Close modal"
                onClick={() => setEditingItem(null)}
                className="p-space-xs rounded-full text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors"
                type="button"
              >
                <span className="material-symbols-outlined">close</span>
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="flex flex-col gap-space-md">
              <label className="flex flex-col gap-space-xs">
                <span className="font-label-md text-label-md text-on-surface-variant">
                  Title
                </span>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="bg-surface-container-low text-on-surface font-body-md text-body-md px-space-md py-space-sm rounded-lg outline-none focus:bg-surface-container-high"
                />
              </label>
              <div className="grid grid-cols-2 gap-space-md">
                <label className="flex flex-col gap-space-xs">
                  <span className="font-label-md text-label-md text-on-surface-variant">
                    Visibility
                  </span>
                  <select
                    value={editVisibility}
                    onChange={(e) => setEditVisibility(e.target.value as StudioVisibility)}
                    className="bg-surface-container-low text-on-surface font-body-md text-body-md px-space-md py-space-sm rounded-lg outline-none cursor-pointer"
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
                    value={editDuration}
                    onChange={(e) => setEditDuration(e.target.value)}
                    className="bg-surface-container-low text-on-surface font-body-md text-body-md px-space-md py-space-sm rounded-lg outline-none tabular-nums"
                  />
                </label>
              </div>
              <div className="flex items-center justify-end gap-space-sm pt-space-sm">
                <button
                  type="button"
                  onClick={() => setEditingItem(null)}
                  className="px-space-md py-space-sm rounded-lg font-label-lg text-label-lg text-on-surface-variant hover:text-on-surface hover:bg-surface-container-high transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-primary-container hover:bg-primary text-on-primary-container hover:text-on-primary px-space-lg py-space-sm rounded-lg font-label-lg text-label-lg transition-colors"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
