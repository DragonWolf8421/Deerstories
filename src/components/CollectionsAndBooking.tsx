import { useEffect, useState, type FormEvent } from 'react';
import { Check, Copy, MessageCircle, Phone, Send } from 'lucide-react';
import {
  BRAND,
  COLLECTIONS,
  SERVICES,
  type CollectionTier,
  type ServiceCategoryId,
} from '../data/studioData';

interface CollectionsAndBookingProps {
  selectedService: ServiceCategoryId | 'custom';
  selectedCollectionName: string;
  onSelectCollection: (tier: CollectionTier) => void;
}

const SERVICE_OPTIONS: { value: ServiceCategoryId | 'custom'; label: string }[] = [
  ...SERVICES.map((s) => ({ value: s.id, label: s.title })),
  { value: 'custom', label: 'Multi-Event / Custom Celebration' },
];

export function CollectionsAndBooking({
  selectedService,
  selectedCollectionName,
  onSelectCollection,
}: CollectionsAndBookingProps) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [service, setService] = useState<ServiceCategoryId | 'custom'>(selectedService);
  const [collection, setCollection] = useState(selectedCollectionName);
  const [eventDate, setEventDate] = useState('');
  const [location, setLocation] = useState('');
  const [notes, setNotes] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [submittedDossier, setSubmittedDossier] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setService(selectedService);
  }, [selectedService]);

  useEffect(() => {
    setCollection(selectedCollectionName);
  }, [selectedCollectionName]);

  const serviceLabel =
    SERVICE_OPTIONS.find((opt) => opt.value === service)?.label ?? 'Photography Coverage';

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    setErrorMessage('');

    if (!name.trim() || !phone.trim()) {
      setErrorMessage('Please enter your name and phone number so our studio desk can reach you.');
      return;
    }

    const formatted = [
      `Hello Deer Stories!`,
      `Name: ${name.trim()}`,
      `Phone: ${phone.trim()}`,
      `Event: ${serviceLabel}`,
      collection ? `Collection: ${collection}` : null,
      eventDate ? `Preferred Date: ${eventDate}` : null,
      location.trim() ? `Location / Venue: ${location.trim()}` : null,
      notes.trim() ? `Story Details: ${notes.trim()}` : null,
    ]
      .filter(Boolean)
      .join('\n');

    setSubmittedDossier(formatted);
    setCopied(false);
  };

  const handleCopy = async () => {
    if (!submittedDossier) return;
    try {
      await navigator.clipboard.writeText(submittedDossier);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  const whatsappUrl = submittedDossier
    ? `https://wa.me/${BRAND.phones[0].raw}?text=${encodeURIComponent(submittedDossier)}`
    : `https://wa.me/${BRAND.phones[0].raw}?text=${encodeURIComponent(
        `Hello Deer Stories, I would like to check availability for ${serviceLabel}.`
      )}`;

  return (
    <section id="collections" className="py-16 md:py-22 border-t border-white/[0.08] bg-[#0A0A0D]">
      <div className="max-w-[1440px] mx-auto px-6 sm:px-10 lg:px-14">
        {/* Coverage Collections Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <h2 className="font-serif font-normal text-3xl sm:text-4xl leading-[1.1] text-[#F5F4F0]">
            Collections
          </h2>
          <p className="text-xs sm:text-[13px] text-[#9C9A93]">
            Custom-tailored for intimate milestones &amp; multi-day weddings
          </p>
        </div>

        {/* 5 Collection Tiers: Swipeable Snap Row on Mobile, Balanced 3+2 Grid on Desktop */}
        <div className="mt-8 sm:mt-10 flex flex-nowrap overflow-x-auto snap-x snap-mandatory no-scrollbar gap-4 -mx-6 px-6 sm:-mx-10 sm:px-10 pb-2 lg:mx-0 lg:px-0 lg:pb-0 lg:overflow-visible lg:grid lg:grid-cols-6 lg:gap-5">
          {COLLECTIONS.map((tier, index) => {
            const desktopSpan = index < 3 ? 'lg:col-span-2' : 'lg:col-span-3';
            const cardTone = tier.featured
              ? 'bg-[#131318] border-[#D8B26E]/75'
              : tier.dashed
                ? 'bg-[#0E0E13] border-dashed border-[#D8B26E]/45'
                : 'bg-[#101014] border-white/[0.08]';

            return (
              <div
                key={tier.id}
                className={`w-[85vw] max-w-[370px] shrink-0 snap-center lg:w-auto lg:max-w-none lg:shrink ${desktopSpan} rounded-2xl p-6 sm:p-7 flex flex-col justify-between border transition-colors ${cardTone}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span
                      className={
                        tier.featured || tier.dashed
                          ? 'text-[#D8B26E] font-medium'
                          : 'text-[#9C9A93]'
                      }
                    >
                      {tier.kicker}
                    </span>
                    <span className="font-mono tabular-nums text-[#8E8C85] whitespace-nowrap">
                      {tier.duration}
                    </span>
                  </div>

                  <h3 className="mt-3 font-serif text-2xl sm:text-[28px] leading-tight text-[#F5F4F0]">
                    {tier.name}
                  </h3>
                  <p className="mt-1.5 text-xs text-[#D8B26E]/90">{tier.subtitle}</p>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#B8B5AD]">{tier.idealFor}</p>

                  {/* Primary Events / Coverage List */}
                  <div className="mt-5 pt-5 border-t border-white/[0.08]">
                    {tier.outputs && (
                      <p className="text-[11px] font-medium tracking-wide text-[#9C9A93] mb-2.5">
                        Events Covered
                      </p>
                    )}
                    <ul className="space-y-2.5">
                      {tier.includes.map((line) => (
                        <li
                          key={line}
                          className="flex items-start gap-2.5 text-sm text-[#E5E3DC] leading-snug"
                        >
                          <Check
                            className="w-4 h-4 text-[#D8B26E] shrink-0 mt-0.5"
                            aria-hidden="true"
                          />
                          <span>{line}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Structured Outputs (Double Side Package) */}
                  {tier.outputs && tier.outputs.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-white/[0.07]">
                      <p className="text-[11px] font-medium tracking-wide text-[#9C9A93] mb-2">
                        Outputs
                      </p>
                      <ul className="space-y-1.5">
                        {tier.outputs.map((output) => (
                          <li key={output} className="text-xs leading-relaxed text-[#C8C5BD]">
                            {output}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Complements from Deer Stories (Double Side Package) */}
                  {tier.complements && tier.complements.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-white/[0.07]">
                      <p className="text-[11px] font-medium tracking-wide text-[#D8B26E] mb-1.5">
                        Complements from Deer Stories
                      </p>
                      <p className="text-xs leading-relaxed text-[#B8B5AD]">
                        {tier.complements.join(' · ')}
                      </p>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => onSelectCollection(tier)}
                  className={`mt-7 w-full min-h-[44px] px-5 py-2.5 text-sm font-semibold rounded-lg transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B26E] ${
                    tier.featured
                      ? 'bg-[#D8B26E] text-[#070709] hover:bg-[#E4C284]'
                      : tier.dashed
                        ? 'bg-[#D8B26E]/12 text-[#D8B26E] hover:bg-[#D8B26E] hover:text-[#070709] border border-[#D8B26E]/45'
                        : 'bg-white/[0.06] text-[#F5F4F0] hover:bg-white/[0.12] border border-white/10'
                  }`}
                >
                  {tier.ctaLabel}
                </button>
              </div>
            );
          })}
        </div>

        {/* Interactive Booking & Direct Studio Desk */}
        <div
          id="booking"
          className="mt-16 md:mt-24 pt-16 border-t border-white/[0.09] grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start"
        >
          {/* Left Direct Studio Contact Info */}
          <div className="lg:col-span-5">
            <p className="text-xs text-[#D8B26E] font-medium mb-2">Reserve Your Date</p>
            <h2 className="font-serif font-normal text-3xl sm:text-4xl leading-[1.14] text-[#F5F4F0]">
              Tell us about your story.
            </h2>

            {/* Direct Call & WhatsApp Contacts */}
            <div className="mt-8 space-y-5 pt-6 border-t border-white/[0.08]">
              <div>
                <p className="text-xs text-[#9C9A93] mb-2">Call or WhatsApp Our Booking Desk</p>
                <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5">
                  {BRAND.phones.map((phoneItem) => (
                    <a
                      key={phoneItem.raw}
                      href={`tel:+${phoneItem.raw}`}
                      className="inline-flex items-center gap-3 min-h-[44px] px-4 py-2.5 rounded-xl bg-[#101014] border border-white/[0.08] hover:border-[#D8B26E]/60 text-[#F5F4F0] transition-colors"
                    >
                      <Phone className="w-4 h-4 text-[#D8B26E] shrink-0" aria-hidden="true" />
                      <span className="font-mono tabular-nums text-sm">{phoneItem.display}</span>
                    </a>
                  ))}
                </div>
              </div>

              <div className="pt-2 text-xs text-[#9C9A93] space-y-1.5">
                <p className="text-[#E5E3DC] font-medium">Serving All of Kerala</p>
                <p>
                  Ernakulam / Kochi · Thiruvananthapuram · Thrissur · Kottayam · Kozhikode ·
                  Alappuzha · Kannur &amp; Destination Weddings
                </p>
              </div>
            </div>
          </div>

          {/* Right Interactive Date Inquiry Form */}
          <div className="lg:col-span-7 bg-[#101014] border border-white/[0.09] rounded-2xl p-6 sm:p-8">
            {submittedDossier ? (
              <div className="space-y-6">
                <div>
                  <p className="text-xs font-medium text-[#D8B26E]">Inquiry Ready</p>
                  <h3 className="mt-2 font-serif text-3xl text-[#F5F4F0]">
                    Thank you, {name}. Your story brief is prepared.
                  </h3>
                  <p className="mt-2 text-sm text-[#B8B5AD] leading-relaxed">
                    Send this summary directly to our WhatsApp booking desk for immediate date
                    availability confirmation, or copy it for your records.
                  </p>
                </div>

                <pre className="p-4 sm:p-5 rounded-xl bg-[#070709] border border-white/[0.08] text-xs sm:text-sm font-mono text-[#E5E3DC] whitespace-pre-wrap leading-relaxed">
                  {submittedDossier}
                </pre>

                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 py-2.5 text-sm font-semibold text-[#070709] bg-[#D8B26E] hover:bg-[#E4C284] rounded-lg transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    <span>Send via WhatsApp</span>
                  </a>

                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-2.5 text-sm font-medium text-[#F5F4F0] bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 rounded-lg transition-colors whitespace-nowrap cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-4 h-4 text-[#D8B26E]" aria-hidden="true" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" aria-hidden="true" />
                        <span>Copy Summary</span>
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => setSubmittedDossier(null)}
                    className="min-h-[44px] px-4 py-2 text-sm text-[#9C9A93] hover:text-[#F5F4F0] transition-colors cursor-pointer"
                  >
                    Edit Details
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="booking-name" className="block text-xs text-[#C7C4BC] mb-2">
                      Your Name *
                    </label>
                    <input
                      id="booking-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Ananya & Rohith"
                      className="w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-[#070709] border border-white/[0.12] text-sm text-[#F5F4F0] placeholder:text-[#66645F] focus:outline-none focus:border-[#D8B26E]"
                    />
                  </div>

                  <div>
                    <label htmlFor="booking-phone" className="block text-xs text-[#C7C4BC] mb-2">
                      Phone / WhatsApp Number *
                    </label>
                    <input
                      id="booking-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98470 00000"
                      className="w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-[#070709] border border-white/[0.12] text-sm font-mono tabular-nums text-[#F5F4F0] placeholder:font-sans placeholder:text-[#66645F] focus:outline-none focus:border-[#D8B26E]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="booking-service" className="block text-xs text-[#C7C4BC] mb-2">
                      Celebration / Shoot Type
                    </label>
                    <select
                      id="booking-service"
                      value={service}
                      onChange={(e) => setService(e.target.value as ServiceCategoryId | 'custom')}
                      className="w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-[#070709] border border-white/[0.12] text-sm text-[#F5F4F0] focus:outline-none focus:border-[#D8B26E]"
                    >
                      {SERVICE_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value} className="bg-[#0D0D11]">
                          {opt.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="booking-collection"
                      className="block text-xs text-[#C7C4BC] mb-2"
                    >
                      Preferred Collection
                    </label>
                    <select
                      id="booking-collection"
                      value={collection}
                      onChange={(e) => setCollection(e.target.value)}
                      className="w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-[#070709] border border-white/[0.12] text-sm text-[#F5F4F0] focus:outline-none focus:border-[#D8B26E]"
                    >
                      {COLLECTIONS.map((tier) => (
                        <option key={tier.id} value={tier.name} className="bg-[#0D0D11]">
                          {tier.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="booking-date" className="block text-xs text-[#C7C4BC] mb-2">
                      Tentative Date
                    </label>
                    <input
                      id="booking-date"
                      type="date"
                      value={eventDate}
                      onChange={(e) => setEventDate(e.target.value)}
                      className="w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-[#070709] border border-white/[0.12] text-sm font-mono text-[#F5F4F0] focus:outline-none focus:border-[#D8B26E]"
                    />
                  </div>

                  <div>
                    <label htmlFor="booking-location" className="block text-xs text-[#C7C4BC] mb-2">
                      City / Venue in Kerala
                    </label>
                    <input
                      id="booking-location"
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="e.g. Kochi, Thrissur, Trivandrum"
                      className="w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-[#070709] border border-white/[0.12] text-sm text-[#F5F4F0] placeholder:text-[#66645F] focus:outline-none focus:border-[#D8B26E]"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="booking-notes" className="block text-xs text-[#C7C4BC] mb-2">
                    Tell Us About Your Events &amp; Vision
                  </label>
                  <textarea
                    id="booking-notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Share ceremony schedule (e.g., Betrothal + Wedding Eve + Muhurtham, or Seemantham / Baby Shoot preferences)..."
                    className="w-full px-4 py-3 rounded-lg bg-[#070709] border border-white/[0.12] text-sm text-[#F5F4F0] placeholder:text-[#66645F] focus:outline-none focus:border-[#D8B26E] resize-y"
                  />
                </div>

                {errorMessage && (
                  <p role="alert" className="text-xs text-[#F4A6A6]">
                    {errorMessage}
                  </p>
                )}

                <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-2 min-h-[48px] px-7 py-3 text-sm font-semibold text-[#070709] bg-[#D8B26E] hover:bg-[#E4C284] rounded-lg transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5F4F0]"
                  >
                    <Send className="w-4 h-4" aria-hidden="true" />
                    <span>Check Date Availability</span>
                  </button>

                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 min-h-[44px] text-sm text-[#C7C4BC] hover:text-[#D8B26E] transition-colors whitespace-nowrap"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                    <span>Direct WhatsApp Chat</span>
                  </a>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
