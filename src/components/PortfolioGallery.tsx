import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import {
  GALLERY_ITEMS,
  type GalleryItem,
  type ServiceCategoryId,
} from '../data/studioData';
import { MediaFrame } from './MediaFrame';

interface PortfolioGalleryProps {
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

export function PortfolioGallery({ onInquireStyle }: PortfolioGalleryProps) {
  const [activeFilter, setActiveFilter] = useState<FilterOption>('all');
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);

  const visibleItems =
    activeFilter === 'all'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === activeFilter);

  const currentIndex = lightboxItem
    ? visibleItems.findIndex((item) => item.id === lightboxItem.id)
    : -1;

  useEffect(() => {
    if (!lightboxItem) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLightboxItem(null);
      } else if (event.key === 'ArrowRight' && visibleItems.length > 1) {
        const next = (currentIndex + 1) % visibleItems.length;
        setLightboxItem(visibleItems[next]);
      } else if (event.key === 'ArrowLeft' && visibleItems.length > 1) {
        const prev = (currentIndex - 1 + visibleItems.length) % visibleItems.length;
        setLightboxItem(visibleItems[prev]);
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
    setLightboxItem(visibleItems[(currentIndex + 1) % visibleItems.length]);
  };

  const showPrev = () => {
    if (visibleItems.length < 2) return;
    setLightboxItem(visibleItems[(currentIndex - 1 + visibleItems.length) % visibleItems.length]);
  };

  return (
    <section id="gallery" className="py-20 md:py-28 border-t border-white/[0.08] bg-[#0A0A0D]">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8">
        {/* Section Header + Interactive Segmented Filter Control */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-xl">
            <p className="text-xs sm:text-[13px] text-[#D8B26E] font-medium mb-3">
              Selected Works · Curated Portfolio
            </p>
            <h2 className="font-serif font-normal text-3xl sm:text-4xl lg:text-[44px] leading-[1.12] text-[#F5F4F0]">
              Frames that outlive trends.
            </h2>
          </div>

          <div
            role="group"
            aria-label="Filter gallery by event category"
            className="flex flex-wrap items-center gap-1 p-1 bg-[#121216] border border-white/[0.08] rounded-xl"
          >
            {FILTER_TABS.map((tab) => {
              const isActive = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveFilter(tab.id)}
                  aria-pressed={isActive}
                  className={`min-h-[38px] px-3.5 py-1.5 text-xs sm:text-[13px] font-medium rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B26E] ${
                    isActive
                      ? 'bg-[#D8B26E] text-[#070709]'
                      : 'text-[#B8B5AD] hover:text-[#F5F4F0] hover:bg-white/[0.04]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Asymmetric Media-First Bento Gallery */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-5">
          {visibleItems.map((item) => {
            const tileSpan = activeFilter === 'all' ? item.spanClass : 'lg:col-span-6';
            const tileAspect = activeFilter === 'all' ? item.aspectClass : 'aspect-[4/3]';

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setLightboxItem(item)}
                className={`group relative text-left rounded-2xl overflow-hidden border border-white/[0.09] bg-[#111115] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B26E] ${tileSpan} ${tileAspect}`}
              >
                <MediaFrame
                  src={item.image}
                  alt={item.imageAlt}
                  fallbackTitle={item.title}
                  objectPosition={item.objectPosition}
                  className="w-full h-full"
                  imgClassName="group-hover:scale-[1.03]"
                />

                {/* Top-right subtle expand affordance on hover */}
                <span
                  aria-hidden="true"
                  className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/55 backdrop-blur-sm border border-white/15 flex items-center justify-center text-[#F5F4F0] opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                >
                  <Expand className="w-4 h-4" />
                </span>

                {/* Measured bottom gradient scrim + clean unboxed metadata */}
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 via-black/45 to-transparent p-5 sm:p-6">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#D5D2CA]">
                    <span className="text-[#D8B26E] font-medium">{item.categoryLabel}</span>
                    <span aria-hidden="true" className="text-white/35">
                      ·
                    </span>
                    <span>{item.location}</span>
                    <span aria-hidden="true" className="text-white/35">
                      ·
                    </span>
                    <span className="font-mono tabular-nums">{item.year}</span>
                  </div>
                  <h3 className="mt-1.5 font-serif text-xl sm:text-2xl text-[#F5F4F0] leading-snug">
                    {item.title}
                  </h3>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Fullscreen Lightbox Modal */}
      {lightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={lightboxItem.title}
          className="fixed inset-0 z-50 bg-black/92 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
          onClick={() => setLightboxItem(null)}
        >
          <div
            className="relative w-full max-w-6xl bg-[#0D0D11] border border-white/15 rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 max-h-[92vh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* High-Contrast Close Button */}
            <button
              type="button"
              onClick={() => setLightboxItem(null)}
              aria-label="Close lightbox"
              className="absolute top-4 right-4 z-20 w-11 h-11 rounded-full bg-black/75 border border-white/20 text-[#F5F4F0] hover:bg-[#D8B26E] hover:text-[#070709] hover:border-[#D8B26E] flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5F4F0]"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Left High-Resolution Media Frame */}
            <div className="lg:col-span-8 relative bg-[#070709] flex items-center justify-center min-h-[280px] sm:min-h-[420px] lg:min-h-[600px]">
              <img
                src={lightboxItem.image}
                alt={lightboxItem.imageAlt}
                referrerPolicy="no-referrer"
                className="w-full h-full max-h-[65vh] lg:max-h-[88vh] object-contain"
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

            {/* Right Editorial Credits & Camera EXIF Metadata */}
            <div className="lg:col-span-4 p-6 sm:p-8 flex flex-col justify-between overflow-y-auto border-t lg:border-t-0 lg:border-l border-white/[0.08]">
              <div>
                <div className="flex items-center gap-2 text-xs text-[#9C9A93]">
                  <span className="text-[#D8B26E] font-medium">{lightboxItem.categoryLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{lightboxItem.location}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">{lightboxItem.year}</span>
                </div>

                <h3 className="mt-3 font-serif text-2xl sm:text-3xl text-[#F5F4F0] leading-snug pr-8">
                  {lightboxItem.title}
                </h3>

                <p className="mt-4 text-sm leading-[1.7] text-[#B8B5AD]">
                  {lightboxItem.storyLead}
                </p>

                {/* EXIF Technical Details */}
                <div className="mt-7 pt-5 border-t border-white/[0.08]">
                  <p className="text-xs text-[#9C9A93] mb-3">Frame Details</p>
                  <dl className="grid grid-cols-2 gap-y-3 gap-x-4 text-xs">
                    <div>
                      <dt className="text-[#76746E]">Camera</dt>
                      <dd className="font-mono tabular-nums text-[#E5E3DC] mt-0.5">
                        {lightboxItem.exif.camera}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#76746E]">Optics</dt>
                      <dd className="font-mono tabular-nums text-[#E5E3DC] mt-0.5">
                        {lightboxItem.exif.lens}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#76746E]">Exposure</dt>
                      <dd className="font-mono tabular-nums text-[#E5E3DC] mt-0.5">
                        {lightboxItem.exif.aperture} · {lightboxItem.exif.shutter}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-[#76746E]">Sensitivity</dt>
                      <dd className="font-mono tabular-nums text-[#E5E3DC] mt-0.5">
                        {lightboxItem.exif.iso}
                      </dd>
                    </div>
                  </dl>
                </div>
              </div>

              <div className="mt-8 pt-5 border-t border-white/[0.08] flex items-center justify-between gap-4">
                <span className="font-mono tabular-nums text-xs text-[#9C9A93]">
                  {String(currentIndex + 1).padStart(2, '0')} /{' '}
                  {String(visibleItems.length).padStart(2, '0')}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const cat = lightboxItem.category;
                    setLightboxItem(null);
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
      )}
    </section>
  );
}
