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
import { DEFAULT_STUDIO_CONTENT, type StudioContent } from './lib/studioStore';
import {
  fetchRemoteStudioContent,
  saveRemoteStudioContent,
  subscribeToStudioContent,
} from './lib/supabase';

export default function App() {
  const [selectedService, setSelectedService] = useState<ServiceCategoryId | 'custom'>('weddings');
  const [selectedCollectionName, setSelectedCollectionName] = useState<string>('Signature Wedding');
  const [studioContent, setStudioContent] = useState<StudioContent>(DEFAULT_STUDIO_CONTENT);
  const [adminOpen, setAdminOpen] = useState(false);
  const [introDone, setIntroDone] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadLiveStudioContent() {
      const remote = await fetchRemoteStudioContent();
      if (active && remote) {
        setStudioContent(remote);
      }
    }

    void loadLiveStudioContent();

    const unsubscribe = subscribeToStudioContent((updated) => {
      if (active) {
        setStudioContent(updated);
      }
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
    setStudioContent(saved);
  };

  return (
    <div className="min-h-screen bg-[#070709] text-[#F5F4F0] flex flex-col">
      <IntroLoader onComplete={() => setIntroDone(true)} />
      <Navbar onBookClick={() => scrollToSection('booking')} />

      <main className="flex-1">
        <HeroSection
          heroMedia={studioContent.hero}
          startTyping={introDone}
          onReserveDate={() => scrollToSection('booking')}
          onExploreServices={() => scrollToSection('services')}
        />

        <ServicesShowcase
          services={studioContent.services}
          onSelectServiceForBooking={handleSelectServiceForBooking}
        />

        <PortfolioGallery
          items={studioContent.gallery}
          onInquireStyle={handleSelectServiceForBooking}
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
        content={studioContent}
        onSaveContent={handleSaveContent}
      />
    </div>
  );
}
