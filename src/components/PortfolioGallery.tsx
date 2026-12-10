import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import type { GalleryItem, ServiceCategoryId } from '../data/studioData';
import { MediaFrame } from './MediaFrame';

interface PortfolioGalleryProps {
  items: GalleryItem[] | null;
  isLoading: boolean;
  onInquireStyle: (category: ServiceCategoryId) => void;
}

type FilterOption = 'all' | ServiceCategoryId;

const FILTER_TABS: { id: FilterOption; label: string }[] = [
  { id: 'all', label: 'All Stories' },
  { id: 'weddings', label: 'Weddings' },
  { id: 'betrothal', label: 'Betrothal' },
  { id: 'wedding-eve', label: 'Wedding Eve' },
  { id: 'baby-showers', label: 'Baby Showers' },
  { id: 'baby-shoots', label: 'Baby Shoots' },
  { id: 'editorial', label: 'Editorial' },
];

const SKELETON_TILE_CLASSES = [
  'sm:col-span-1 lg:col-span-7 aspect-[4/3] lg:aspect-auto lg:h-[64vh] lg:min-h-[460px] lg:max-h-[720px]',
  'sm:col-span-1 lg:col-span-5 aspect-[4/3] lg:aspect-auto lg:h-[64vh] lg:min-h-[460px] lg:max-h-[720px]',
  'sm:col-span-1 lg:col-span-4 aspect-[4/3] lg:aspect-auto lg:h-[54vh] lg:min-h-[400px] lg:max-h-[620px]',
  'sm:col-span-1 lg:col-span-5 aspect-[4/3] lg:aspect-auto lg:h-[54vh] lg:min-h-[400px] lg:max-h-[620px]',
  'sm:col-span-1 lg:col-span-3 aspect-[4/3] lg:aspect-auto lg:h-[54vh] lg:min-h-[400px] lg:max-h-[620px]',
  'sm:col-span-1 lg:col-span-12 aspect-[4/3] lg:aspect-auto lg:h-[70vh] lg:min-h-[480px] lg:max-h-[760px]',
];

export function PortfolioGallery({ items, isLoading, onInquireStyle }: PortfolioGalleryProps) {
  const [activeFilter, setActiveFilter] = useState<FilterOption>('all');
  const [lightboxItemId, setLightboxItemId] = useState<string | null>(null);

  const safeItems = items ?? [];
  const visibleItems =
    activeFilter === 'all'
      ? safeItems
      : safeItems.filter((item) => item.category === activeFilter);

  const lightboxItem = lightboxItemId
    ? visibleItems.find((item) => item.id === lightboxItemId) ??
      safeItems.find((item) => item.id === lightboxItemId) ??
      null
    : null;

  const currentIndex = lightboxItem
    ? visibleItems.findIndex((item) => item.id === lightboxItem.id)
    : -1;

  useEffect(() => {
    if (!lightboxItem) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLightboxItemId(null);
      } else if (event.key === 'ArrowRight' && visibleItems.length > 1) {
        const next = (currentIndex + 1) % visibleItems.length;
        setLightboxItemId(visibleItems[next].id);
      } else if (event.key === 'ArrowLeft' && visibleItems.length > 1) {
        const prev = (currentIndex - 1 + visibleItems.length) % visibleItems.length;
        setLightboxItemId(visibleItems[prev].id);
      }
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [lightboxItem, currentIndex, visibleItems]);

  const showNext = () => {
    if (visibleItems.length < 2) return;
    setLightboxItemId(visibleItems[(currentIndex + 1) % visibleItems.length].id);
  };

  const showPrev = () => {
    if (visibleItems.length < 2) return;
    setLightboxItemId(visibleItems[(currentIndex - 1 + visibleItems.length) % visibleItems.length].id);
  };

  return (
    <section id="gallery" className="pt-8 sm:pt-12 md:pt-16 pb-4 sm:pb-8 md:pb-10 bg-[#070709]">
      {/* Minimal Header + Single-Row Horizontal Scrollable Category Filter */}
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-14 mb-4 sm:mb-7 flex flex-col lg:flex-row lg:items-end justify-between gap-3 sm:gap-4">
        <h2 className="font-serif font-normal text-3xl sm:text-4xl leading-[1.1] text-[#F5F4F0]">
          Selected Works
        </h2>

        <div
          role="group"
          aria-label="Filter gallery by event category"
          className="flex flex-nowrap items-center gap-1 overflow-x-auto whitespace-nowrap no-scrollbar -mx-5 px-5 sm:mx-0 sm:px-0 pb-1 lg:pb-0"
        >
          {FILTER_TABS.map((tab) => {
            const isActive = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveFilter(tab.id)}
                aria-pressed={isActive}
                className={`min-h-[38px] px-3 py-1.5 text-xs sm:text-[13px] font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B26E] ${
                  isActive
                    ? 'bg-[#D8B26E] text-[#070709]'
                    : 'text-[#9C9A93] hover:text-[#F5F4F0] hover:bg-white/[0.04]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Edge-to-Edge Asymmetric Photography Grid (Hover-Only Titles) */}
      <div className="w-full px-1.5 sm:px-2">
        {isLoading || !items ? (
          <div
            aria-busy="true"
            aria-label="Loading portfolio gallery"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-1.5 sm:gap-2"
          >
            {SKELETON_TILE_CLASSES.map((tileClass, idx) => (
              <div
                key={idx}
                className={`w-full bg-neutral-950 skeleton-shimmer ${tileClass}`}
              />
            ))}
          </div>
        ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-1.5 sm:gap-2">
          {visibleItems.map((item, index) => {
            const total = visibleItems.length;
            let tileClass = 'sm:col-span-1 lg:col-span-6 aspect-[4/3] lg:aspect-auto lg:h-[60vh] lg:min-h-[440px] lg:max-h-[680px]';

            if (activeFilter !== 'all') {
              if (total === 1) {
                tileClass =
                  'sm:col-span-2 lg:col-span-12 aspect-[16/10] lg:aspect-auto lg:h-[72vh] lg:min-h-[480px] lg:max-h-[780px]';
              } else if (total % 3 === 0) {
                tileClass =
                  'sm:col-span-1 lg:col-span-4 aspect-[4/3] lg:aspect-auto lg:h-[54vh] lg:min-h-[400px] lg:max-h-[620px]';
              } else {
                tileClass =
                  'sm:col-span-1 lg:col-span-6 aspect-[4/3] lg:aspect-auto lg:h-[60vh] lg:min-h-[440px] lg:max-h-[680px]';
              }
            } else {
              const pos = index % 6;
              const cycleStart = index - pos;

              if (pos === 0) {
                if (index + 1 < total) {
                  tileClass =
                    'sm:col-span-1 lg:col-span-7 aspect-[4/3] lg:aspect-auto lg:h-[64vh] lg:min-h-[460px] lg:max-h-[720px]';
                } else {
                  tileClass =
                    'sm:col-span-2 lg:col-span-12 aspect-[16/10] lg:aspect-auto lg:h-[70vh] lg:min-h-[480px] lg:max-h-[760px]';
                }
              } else if (pos === 1) {
                tileClass =
                  'sm:col-span-1 lg:col-span-5 aspect-[4/3] lg:aspect-auto lg:h-[64vh] lg:min-h-[460px] lg:max-h-[720px]';
              } else if (pos === 2 || pos === 3 || pos === 4) {
                const tripleCount = Math.min(3, total - (cycleStart + 2));
                if (tripleCount === 3) {
                  const tripleCol =
                    pos === 2 ? 'lg:col-span-4' : pos === 3 ? 'lg:col-span-5' : 'lg:col-span-3';
                  tileClass = `sm:col-span-1 ${tripleCol} aspect-[4/3] lg:aspect-auto lg:h-[54vh] lg:min-h-[400px] lg:max-h-[620px]`;
                } else if (tripleCount === 2) {
                  tileClass =
                    'sm:col-span-1 lg:col-span-6 aspect-[4/3] lg:aspect-auto lg:h-[60vh] lg:min-h-[440px] lg:max-h-[680px]';
                } else {
                  tileClass =
                    'sm:col-span-2 lg:col-span-12 aspect-[16/10] lg:aspect-auto lg:h-[68vh] lg:min-h-[460px] lg:max-h-[740px]';
                }
              } else {
                tileClass =
                  'sm:col-span-1 lg:col-span-12 aspect-[4/3] lg:aspect-auto lg:h-[70vh] lg:min-h-[480px] lg:max-h-[760px]';
              }
            }

            const isPortraitOrCouple = item.category !== 'baby-shoots';
            const resolvedPosition =
              item.objectPosition?.trim() || (isPortraitOrCouple ? 'center 20%' : 'center 40%');

            return (
              <button
                key={item.id}
                type="button"
                aria-label={`View ${item.title}`}
                onClick={() => setLightboxItemId(item.id)}
                className={`group relative block w-full text-left overflow-hidden bg-[#0E0E12] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#D8B26E] ${tileClass}`}
              >
                <MediaFrame
                  src={item.image}
                  alt={item.imageAlt}
                  fallbackTitle={item.title}
                  objectPosition={resolvedPosition}
                  className="w-full h-full"
                  imgClassName="group-hover:scale-[1.03] transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
                />

                {/* Hover-Only Subtle Title Reveal */}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-200 flex items-end justify-between gap-4 p-5 sm:p-7">
                  <h3 className="font-serif text-xl sm:text-2xl lg:text-[26px] text-[#F5F4F0] leading-snug translate-y-1 group-hover:translate-y-0 group-focus-visible:translate-y-0 transition-transform duration-200">
                    {item.title}
                  </h3>
                  <span
                    aria-hidden="true"
                    className="w-9 h-9 shrink-0 rounded-full bg-black/55 backdrop-blur-sm border border-white/20 flex items-center justify-center text-[#F5F4F0]"
                  >
                    <Expand className="w-4 h-4" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
        )}
      </div>

      {/* Fullscreen Lightbox Modal */}
      {lightboxItem && (() => {
        const exifCamera = lightboxItem.exif?.camera?.trim() || '';
        const exifOptics = lightboxItem.exif?.lens?.trim() || '';
        const exifExposure =
          lightboxItem.exif?.exposure?.trim() ||
          [lightboxItem.exif?.aperture?.trim(), lightboxItem.exif?.shutter?.trim()]
            .filter(Boolean)
            .join(' · ');
        const exifSensitivity = lightboxItem.exif?.iso?.trim() || '';
        const hasFrameDetails = Boolean(
          exifCamera || exifOptics || exifExposure || exifSensitivity
        );

        return (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={lightboxItem.title}
            className="fixed inset-0 z-50 bg-black/92 backdrop-blur-md flex items-center justify-center p-2 sm:p-6 lg:p-8"
            onClick={() => setLightboxItemId(null)}
          >
            <div
              className="relative w-full max-w-6xl bg-[#0D0D11] border border-white/15 rounded-2xl max-h-[calc(100dvh-1rem)] sm:max-h-[92dvh] overflow-y-auto overscroll-contain lg:overflow-hidden flex flex-col lg:grid lg:grid-cols-12"
              onClick={(e) => e.stopPropagation()}
            >
              {/* High-Contrast Close Button (Always Reachable While Scrolling on Mobile, Corner-Pinned on Desktop) */}
              <button
                type="button"
                onClick={() => setLightboxItemId(null)}
                aria-label="Close lightbox"
                className="fixed top-4 right-4 lg:absolute lg:top-4 lg:right-4 z-30 w-11 h-11 rounded-full bg-black/75 border border-white/20 text-[#F5F4F0] hover:bg-[#D8B26E] hover:text-[#070709] hover:border-[#D8B26E] flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5F4F0]"
              >
                <X className="w-5 h-5" />
              </button>

              {/* Left High-Resolution Media Frame */}
              <div className="shrink-0 lg:col-span-8 relative bg-[#070709] flex items-center justify-center min-h-[240px] sm:min-h-[380px] lg:min-h-[600px]">
                <img
                  src={lightboxItem.image}
                  alt={lightboxItem.imageAlt}
                  referrerPolicy="no-referrer"
                  style={{ objectPosition: lightboxItem.objectPosition || 'center center' }}
                  className="w-full h-full max-h-[54dvh] sm:max-h-[62dvh] lg:max-h-[88dvh] object-contain"
                />

                {visibleItems.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={showPrev}
                      aria-label="Previous photograph"
                      className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/70 border border-white/15 text-[#F5F4F0] hover:bg-black/90 flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B26E]"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={showNext}
                      aria-label="Next photograph"
                      className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/70 border border-white/15 text-[#F5F4F0] hover:bg-black/90 flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B26E]"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>

              {/* Right Editorial Credits & Optional Camera EXIF Metadata */}
              <div className="shrink-0 lg:col-span-4 px-5 pt-5 pb-8 sm:p-8 sm:pb-8 flex flex-col justify-between lg:overflow-y-auto lg:max-h-[92dvh] border-t lg:border-t-0 lg:border-l border-white/[0.08]">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#9C9A93]">
                    <span className="text-[#D8B26E] font-medium">{lightboxItem.categoryLabel}</span>
                    {lightboxItem.location?.trim() && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{lightboxItem.location}</span>
                      </>
                    )}
                    {lightboxItem.year?.trim() && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{lightboxItem.year}</span>
                      </>
                    )}
                  </div>

                  <h3 className="mt-3 font-serif text-2xl sm:text-3xl text-[#F5F4F0] leading-snug pr-8">
                    {lightboxItem.title}
                  </h3>

                  {lightboxItem.storyLead?.trim() && (
                    <p className="mt-4 text-sm leading-[1.7] text-[#B8B5AD]">
                      {lightboxItem.storyLead}
                    </p>
                  )}

                  {/* Optional EXIF Frame Details */}
                  {hasFrameDetails && (
                    <div className="mt-7 pt-5 border-t border-white/[0.08]">
                      <p className="text-xs text-[#9C9A93] mb-3">Frame Details</p>
                      <dl className="grid grid-cols-2 gap-y-3 gap-x-4 text-xs">
                        {exifCamera && (
                          <div>
                            <dt className="text-[#76746E]">Camera</dt>
                            <dd className="font-mono tabular-nums text-[#E5E3DC] mt-0.5">
                              {exifCamera}
                            </dd>
                          </div>
                        )}
                        {exifOptics && (
                          <div>
                            <dt className="text-[#76746E]">Optics</dt>
                            <dd className="font-mono tabular-nums text-[#E5E3DC] mt-0.5">
                              {exifOptics}
                            </dd>
                          </div>
                        )}
                        {exifExposure && (
                          <div>
                            <dt className="text-[#76746E]">Exposure</dt>
                            <dd className="font-mono tabular-nums text-[#E5E3DC] mt-0.5">
                              {exifExposure}
                            </dd>
                          </div>
                        )}
                        {exifSensitivity && (
                          <div>
                            <dt className="text-[#76746E]">Sensitivity</dt>
                            <dd className="font-mono tabular-nums text-[#E5E3DC] mt-0.5">
                              {exifSensitivity}
                            </dd>
                          </div>
                        )}
                      </dl>
                    </div>
                  )}
                </div>

                <div className="mt-8 pt-5 border-t border-white/[0.08] flex items-center justify-between gap-4">
                  <span className="font-mono tabular-nums text-xs text-[#9C9A93]">
                    {currentIndex >= 0 ? String(currentIndex + 1).padStart(2, '0') : '01'} /{' '}
                    {String(Math.max(visibleItems.length, 1)).padStart(2, '0')}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      const cat = lightboxItem.category;
                      setLightboxItemId(null);
                      onInquireStyle(cat);
                    }}
                    className="min-h-[42px] px-4 py-2 text-xs sm:text-sm font-semibold text-[#070709] bg-[#D8B26E] hover:bg-[#E4C284] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Book Similar Coverage
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </section>
  );
}
