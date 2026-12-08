import { BRAND } from '../data/studioData';

interface FooterProps {
  onOpenAdmin: () => void;
}

export function Footer({ onOpenAdmin }: FooterProps) {
  return (
    <footer className="border-t border-white/[0.08] bg-[#070709] py-14">
      <div className="max-w-[1360px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-10 border-b border-white/[0.08]">
          {/* Brand Identity */}
          <div className="md:col-span-5">
            <a href="#top" className="inline-flex items-center gap-2.5 text-[#F5F4F0]">
              <img
                src={BRAND.logoSrc}
                alt="Deer Stories emblem"
                referrerPolicy="no-referrer"
                className="w-8 h-8 object-contain mix-blend-screen"
              />
              <span className="font-serif text-2xl font-medium tracking-tight">{BRAND.name}</span>
            </a>
            <p className="mt-3 font-serif italic text-lg text-[#C7C4BC]">
              &ldquo;{BRAND.tagline}&rdquo;
            </p>
            <p className="mt-2 text-xs text-[#9C9A93]">
              Wedding Photography · {BRAND.location} · Candid · Traditional · Cinematic
            </p>
          </div>

          {/* Services Quick Links */}
          <div className="md:col-span-3">
            <p className="text-xs font-medium text-[#E5E3DC] mb-3">Services</p>
            <ul className="space-y-2 text-sm text-[#9C9A93]">
              <li>
                <a href="#services" className="hover:text-[#F5F4F0] transition-colors">
                  Weddings &amp; Muhurtham
                </a>
              </li>
              <li>
                <a href="#services" className="hover:text-[#F5F4F0] transition-colors">
                  Betrothal &amp; Engagement
                </a>
              </li>
              <li>
                <a href="#services" className="hover:text-[#F5F4F0] transition-colors">
                  Wedding Eve Celebrations
                </a>
              </li>
              <li>
                <a href="#services" className="hover:text-[#F5F4F0] transition-colors">
                  Baby Showers &amp; Baby Shoots
                </a>
              </li>
              <li>
                <a href="#services" className="hover:text-[#F5F4F0] transition-colors">
                  Model &amp; Editorial Shoots
                </a>
              </li>
            </ul>
          </div>

          {/* Direct Contact */}
          <div className="md:col-span-4">
            <p className="text-xs font-medium text-[#E5E3DC] mb-3">Studio Desk</p>
            <div className="space-y-2 text-sm text-[#9C9A93]">
              <p>
                <a
                  href={`tel:+${BRAND.phones[0].raw}`}
                  className="font-mono tabular-nums text-[#E5E3DC] hover:text-[#D8B26E] transition-colors"
                >
                  {BRAND.phones[0].display}
                </a>
              </p>
              <p>
                <a
                  href={`tel:+${BRAND.phones[1].raw}`}
                  className="font-mono tabular-nums text-[#E5E3DC] hover:text-[#D8B26E] transition-colors"
                >
                  {BRAND.phones[1].display}
                </a>
              </p>
              <p className="pt-1">
                <a
                  href={BRAND.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-[#D8B26E] transition-colors"
                >
                  Instagram {BRAND.handle}
                </a>
              </p>
            </div>
          </div>
        </div>

        <div className="pt-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#76746E]">
          <p>© {new Date().getFullYear()} {BRAND.name}. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <span>Kerala, India · Available Worldwide</span>
            <span aria-hidden="true" className="text-white/20">
              ·
            </span>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="text-[#9C9A93] hover:text-[#D8B26E] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D8B26E] rounded-sm"
            >
              Studio Admin
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
