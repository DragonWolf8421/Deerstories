import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import type { ServiceCategoryId, ServiceOffering } from '../data/studioData';
import { MediaFrame } from './MediaFrame';

interface ServicesShowcaseProps {
  services: ServiceOffering[] | null;
  isLoading: boolean;
  onSelectServiceForBooking: (serviceId: ServiceCategoryId) => void;
}

export function ServicesShowcase({
  services,
  isLoading,
  onSelectServiceForBooking,
}: ServicesShowcaseProps) {
  const [activeId, setActiveId] = useState<ServiceCategoryId>('weddings');
  const activeService = services ? services.find((s) => s.id === activeId) ?? services[0] : null;

  const isPortraitOrCouple = activeService ? activeService.id !== 'baby-shoots' : true;
  const resolvedServicePosition =
    activeService && isPortraitOrCouple
      ? activeService.objectPosition === 'center 15%' || activeService.objectPosition === 'center 18%'
        ? activeService.objectPosition
        : 'center 20%'
      : activeService?.objectPosition || 'center 40%';

  return (
    <section id="services" className="py-8 sm:py-14 md:py-20 border-t border-white/[0.08] bg-[#070709]">
      <div className="max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-14">
        <div className="flex items-end justify-between gap-4 mb-5 sm:mb-7">
          <h2 className="font-serif font-normal text-3xl sm:text-4xl leading-[1.1] text-[#F5F4F0]">
            Services
          </h2>
          <p className="text-xs sm:text-[13px] text-[#9C9A93] whitespace-nowrap">
            Candid · Traditional · Cinematic
          </p>
        </div>

        {/* Image-Dominant Split: Compact Index + Large Full-Height Photograph */}
        {isLoading || !services || !activeService ? (
          <div
            aria-busy="true"
            aria-label="Loading services showcase"
            className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 lg:gap-8 items-stretch"
          >
            <div className="lg:col-span-4 flex flex-col justify-between divide-y divide-white/[0.08] border-y border-white/[0.08]">
              {[0, 1, 2, 3, 4, 5].map((idx) => (
                <div key={idx} className="py-4 sm:py-5 px-3 flex items-center gap-3.5">
                  <div className="w-6 h-3 rounded bg-white/[0.06]" />
                  <div className="h-6 w-44 rounded bg-white/[0.05] skeleton-shimmer" />
                </div>
              ))}
            </div>
            <div className="lg:col-span-8 min-h-[340px] sm:min-h-[480px] lg:min-h-[580px] bg-neutral-950 skeleton-shimmer" />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-6 lg:gap-8 items-stretch">
            {/* Minimal 6-Service Selector List */}
            <div
              role="tablist"
              aria-label="Photography services"
              className="lg:col-span-4 flex flex-col justify-between divide-y divide-white/[0.08] border-y border-white/[0.08]"
            >
              {services.map((service) => {
                const isSelected = service.id === activeId;
                return (
                  <button
                    key={service.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveId(service.id)}
                    className={`group w-full text-left py-3.5 sm:py-5 px-3 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B26E] ${
                      isSelected ? 'bg-[#111115]' : 'hover:bg-white/[0.025]'
                    }`}
                  >
                    <div className="flex items-baseline justify-between gap-4">
                      <div className="flex items-baseline gap-3.5 min-w-0">
                        <span
                          className={`font-mono tabular-nums text-xs shrink-0 ${
                            isSelected ? 'text-[#D8B26E]' : 'text-[#76746E]'
                          }`}
                        >
                          {service.index}.
                        </span>
                        <span
                          className={`font-serif text-2xl sm:text-[26px] leading-normal truncate transition-colors ${
                            isSelected
                              ? 'text-[#F5F4F0]'
                              : 'text-[#A8A59D] group-hover:text-[#F5F4F0]'
                          }`}
                        >
                          {service.title}
                        </span>
                      </div>
                      <ArrowUpRight
                        className={`w-4 h-4 shrink-0 transition-transform duration-150 ${
                          isSelected
                            ? 'text-[#D8B26E] translate-x-0.5 -translate-y-0.5'
                            : 'text-[#66645F] group-hover:text-[#B8B5AD]'
                        }`}
                        aria-hidden="true"
                      />
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Large Heroic Active Service Photograph */}
            <div
              role="tabpanel"
              aria-label={activeService.title}
              className="lg:col-span-8 relative min-h-[340px] sm:min-h-[480px] lg:min-h-[580px] overflow-hidden bg-neutral-950 flex flex-col justify-end"
            >
              <div className="absolute inset-0">
                <MediaFrame
                  key={activeService.id}
                  src={activeService.image}
                  alt={activeService.imageAlt}
                  fallbackTitle={activeService.title}
                  objectPosition={resolvedServicePosition}
                  className="w-full h-full"
                  imgClassName={isPortraitOrCouple ? 'object-top' : ''}
                />
              </div>
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent"
              />

              <div className="relative z-10 p-5 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4 sm:gap-5">
                <div>
                  <p className="text-xs text-[#D8B26E] font-medium">
                    {activeService.coverageWindow} · {activeService.styles.join(' · ')}
                  </p>
                  <h3 className="mt-1.5 font-serif text-3xl sm:text-4xl text-[#F5F4F0] leading-tight">
                    {activeService.title}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectServiceForBooking(activeService.id)}
                  className="self-start sm:self-end inline-flex items-center justify-center gap-2 min-h-[42px] px-5 py-2 text-sm font-medium text-[#F5F4F0] bg-black/40 hover:bg-[#D8B26E] hover:text-[#070709] border border-white/25 hover:border-[#D8B26E] backdrop-blur-sm rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B26E]"
                >
                  <span>Inquire</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
