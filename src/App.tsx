import { useEffect, useState } from 'react';
import { IntroLoader } from './components/IntroLoader';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ServicesShowcase } from './components/ServicesShowcase';
import { PortfolioGallery } from './components/PortfolioGallery';
import { CraftAndProof } from './components/CraftAndProof';
import { CollectionsAndBooking } from './components/CollectionsAndBooking';
import { Footer } from './components/Footer';
import { AdminStudioModal } from './components/AdminStudioModal';
import type { CollectionTier, ServiceCategoryId } from './data/studioData';
import {
  DEFAULT_STUDIO_CONTENT,
  preloadImageUrl,
  readCachedStudioContent,
  writeCachedStudioContent,
  type StudioContent,
} from './lib/studioStore';
import {
  fetchRemoteStudioContent,
  isSupabaseConfigured,
  saveRemoteStudioContent,
  subscribeToStudioContent,
} from './lib/supabase';

export default function App() {
  const [selectedService, setSelectedService] = useState<ServiceCategoryId | 'custom'>('weddings');
  const [selectedCollectionName, setSelectedCollectionName] = useState<string>(
    'Double Side Package'
  );

  // Never initialize with hardcoded default photos when a live backend is configured.
  // Hydrate immediately from versioned localStorage cache on repeat visits, or hold null while loading.
  const [studioContent, setStudioContent] = useState<StudioContent | null>(() => {
    if (!isSupabaseConfigured) {
      return DEFAULT_STUDIO_CONTENT;
    }
    return readCachedStudioContent();
  });
  const [isLoadingMedia, setIsLoadingMedia] = useState<boolean>(
    () => isSupabaseConfigured && readCachedStudioContent() === null
  );
  const [adminOpen, setAdminOpen] = useState(false);
  const [introDone, setIntroDone] = useState(false);

  useEffect(() => {
    let active = true;

    const cached = isSupabaseConfigured ? readCachedStudioContent() : null;
    if (cached?.hero.image) {
      void preloadImageUrl(cached.hero.image, true);
    }

    async function loadLiveStudioContent() {
      if (!isSupabaseConfigured) {
        if (active) {
          setStudioContent(DEFAULT_STUDIO_CONTENT);
          setIsLoadingMedia(false);
        }
        return;
      }

      const result = await fetchRemoteStudioContent();
      if (!active) return;

      if (result.status === 'ok') {
        void preloadImageUrl(result.content.hero.image, true);
        writeCachedStudioContent(result.content);
        setStudioContent((prev) => {
          if (
            prev &&
            prev.updatedAt === result.content.updatedAt &&
            prev.hero.image === result.content.hero.image
          ) {
            return prev;
          }
          return result.content;
        });
        setIsLoadingMedia(false);
        return;
      }

      // Only fall back to default images when the live database query completes
      // and explicitly returns empty or errors — never during initial loading.
      setStudioContent((prev) => prev ?? DEFAULT_STUDIO_CONTENT);
      setIsLoadingMedia(false);
    }

    void loadLiveStudioContent();

    const unsubscribe = subscribeToStudioContent((updated) => {
      if (!active) return;
      void preloadImageUrl(updated.hero.image, true);
      writeCachedStudioContent(updated);
      setStudioContent(updated);
      setIsLoadingMedia(false);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.shiftKey && event.key.toLowerCase() === 'a') {
        event.preventDefault();
        setAdminOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleShortcut);
    return () => window.removeEventListener('keydown', handleShortcut);
  }, []);

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectServiceForBooking = (serviceId: ServiceCategoryId) => {
    setSelectedService(serviceId);
    scrollToSection('booking');
  };

  const handleSelectCollection = (tier: CollectionTier) => {
    setSelectedCollectionName(tier.name);
    setSelectedService(tier.defaultService);
    scrollToSection('booking');
  };

  const handleSaveContent = async (next: StudioContent) => {
    const saved = await saveRemoteStudioContent(next);
    writeCachedStudioContent(saved);
    void preloadImageUrl(saved.hero.image, true);
    setStudioContent(saved);
    setIsLoadingMedia(false);
  };

  return (
    <div className="min-h-screen bg-[#070709] text-[#F5F4F0] flex flex-col">
      <IntroLoader onComplete={() => setIntroDone(true)} />
      <Navbar onBookClick={() => scrollToSection('booking')} />

      <main className="flex-1">
        <HeroSection
          heroMedia={studioContent?.hero ?? null}
          isLoading={isLoadingMedia}
          startTyping={introDone}
          onReserveDate={() => scrollToSection('booking')}
        />

        <PortfolioGallery
          items={studioContent?.gallery ?? null}
          isLoading={isLoadingMedia}
          onInquireStyle={handleSelectServiceForBooking}
        />

        <ServicesShowcase
          services={studioContent?.services ?? null}
          isLoading={isLoadingMedia}
          onSelectServiceForBooking={handleSelectServiceForBooking}
        />

        <CraftAndProof />

        <CollectionsAndBooking
          selectedService={selectedService}
          selectedCollectionName={selectedCollectionName}
          onSelectCollection={handleSelectCollection}
        />
      </main>

      <Footer onOpenAdmin={() => setAdminOpen(true)} />

      <AdminStudioModal
        open={adminOpen}
        onClose={() => setAdminOpen(false)}
        content={studioContent ?? DEFAULT_STUDIO_CONTENT}
        onSaveContent={handleSaveContent}
      />
    </div>
  );
}
