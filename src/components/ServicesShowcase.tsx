import { useState } from 'react';
import { ArrowUpRight, Check } from 'lucide-react';
import type { ServiceCategoryId, ServiceOffering } from '../data/studioData';
import { MediaFrame } from './MediaFrame';

interface ServicesShowcaseProps {
  services: ServiceOffering[];
  onSelectServiceForBooking: (serviceId: ServiceCategoryId) => void;
}

export function ServicesShowcase({ services, onSelectServiceForBooking }: ServicesShowcaseProps) {
  const [activeId, setActiveId] = useState<ServiceCategoryId>('weddings');
  const activeService = services.find((s) => s.id === activeId) ?? services[0];

  return (
    <section id="services" className="py-20 md:py-28">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8">
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-white/[0.09]">
          <div className="max-w-2xl">
            <p className="text-xs sm:text-[13px] text-[#D8B26E] font-medium mb-3">
              Services Offered · Complete Milestone Coverage
            </p>
            <h2 className="font-serif font-normal text-3xl sm:text-4xl lg:text-[44px] leading-[1.12] text-[#F5F4F0]">
              Every celebration, photographed with quiet precision.
            </h2>
          </div>
          <p className="text-[15px] leading-[1.65] text-[#9C9A93] max-w-md">
            From sacred Kerala weddings and betrothals to sunlit baby showers, newborn portraits,
            and couture model shoots—explore each discipline below.
          </p>
        </div>

        {/* Interactive Editorial Spotlight (Left Index + Right Active Visual Monograph) */}
        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          {/* Interactive 6-Service Selector List */}
          <div
            role="tablist"
            aria-label="Photography services"
            className="lg:col-span-5 flex flex-col divide-y divide-white/[0.08] border-y border-white/[0.08]"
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
                  className={`group w-full text-left py-5 px-4 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B26E] ${
                    isSelected ? 'bg-[#121216]' : 'hover:bg-white/[0.025]'
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-4">
                    <div className="flex items-baseline gap-4 min-w-0">
                      <span
                        className={`font-mono tabular-nums text-xs shrink-0 ${
                          isSelected ? 'text-[#D8B26E]' : 'text-[#76746E]'
                        }`}
                      >
                        {service.index}.
                      </span>
                      <span
                        className={`font-serif text-2xl sm:text-[26px] leading-snug truncate transition-colors ${
                          isSelected
                            ? 'text-[#F5F4F0]'
                            : 'text-[#B8B5AD] group-hover:text-[#F5F4F0]'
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
                  <p className="mt-1.5 pl-8 text-xs sm:text-[13px] text-[#9C9A93] line-clamp-1">
                    {service.tagline}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Right Active Service Stage */}
          <div
            role="tabpanel"
            aria-label={activeService.title}
            className="lg:col-span-7 flex flex-col justify-between bg-[#101014] border border-white/[0.08] rounded-2xl overflow-hidden"
          >
            <div className="relative aspect-[16/10] w-full overflow-hidden">
              <MediaFrame
                key={activeService.id}
                src={activeService.image}
                alt={activeService.imageAlt}
                fallbackTitle={activeService.title}
                objectPosition={activeService.objectPosition}
                className="w-full h-full"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#101014] via-[#101014]/50 to-transparent h-28" />
            </div>

            <div className="p-6 sm:p-8 pt-2 flex-1 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#9C9A93]">
                  <span className="text-[#D8B26E] font-medium">{activeService.coverageWindow}</span>
                  <span aria-hidden="true" className="text-white/25">
                    ·
                  </span>
                  <span>{activeService.locationNote}</span>
                </div>

                <h3 className="mt-3 font-serif text-3xl sm:text-4xl text-[#F5F4F0] leading-tight">
                  {activeService.index}. {activeService.title}
                </h3>

                <p className="mt-3 text-[15px] leading-[1.68] text-[#C4C1B9] max-w-[65ch]">
                  {activeService.description}
                </p>

                <div className="mt-6 pt-5 border-t border-white/[0.08]">
                  <p className="text-xs font-medium text-[#9C9A93] mb-3">Signature Deliverables</p>
                  <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5">
                    {activeService.deliverables.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-sm text-[#E5E3DC] leading-snug"
                      >
                        <Check
                          className="w-4 h-4 text-[#D8B26E] shrink-0 mt-0.5"
                          aria-hidden="true"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="mt-7 pt-5 border-t border-white/[0.08] flex flex-wrap items-center justify-between gap-4">
                <div className="text-xs text-[#9C9A93]">
                  {activeService.styles.join(' · ')}
                </div>
                <button
                  type="button"
                  onClick={() => onSelectServiceForBooking(activeService.id)}
                  className="inline-flex items-center justify-center gap-2 min-h-[42px] px-5 py-2 text-sm font-semibold text-[#070709] bg-[#D8B26E] hover:bg-[#E4C284] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5F4F0]"
                >
                  <span>Inquire for {activeService.shortLabel}</span>
                  <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* All 6 Services At-A-Glance Visual Strip */}
        <div className="mt-12 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {services.map((service) => {
            const isSelected = service.id === activeId;
            return (
              <button
                key={service.id}
                type="button"
                onClick={() => setActiveId(service.id)}
                className={`group text-left rounded-xl overflow-hidden border transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B26E] ${
                  isSelected
                    ? 'border-[#D8B26E] bg-[#141419]'
                    : 'border-white/[0.08] bg-[#0D0D11] hover:border-white/25'
                }`}
              >
                <div className="aspect-[4/3] w-full overflow-hidden">
                  <MediaFrame
                    src={service.image}
                    alt={service.imageAlt}
                    fallbackTitle={service.shortLabel}
                    objectPosition={service.objectPosition}
                    className="w-full h-full"
                    imgClassName="group-hover:scale-105"
                  />
                </div>
                <div className="p-3.5">
                  <p className="font-mono tabular-nums text-[11px] text-[#9C9A93]">
                    {service.index} · {service.styles[0]}
                  </p>
                  <p className="mt-1 text-sm font-medium text-[#F5F4F0] truncate">
                    {service.shortLabel}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
