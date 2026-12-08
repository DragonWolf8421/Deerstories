import { useState } from 'react';
import { IntroLoader } from './components/IntroLoader';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { ServicesShowcase } from './components/ServicesShowcase';
import { PortfolioGallery } from './components/PortfolioGallery';
import { CraftAndProof } from './components/CraftAndProof';
import { CollectionsAndBooking } from './components/CollectionsAndBooking';
import { Footer } from './components/Footer';
import type { CollectionTier, ServiceCategoryId } from './data/studioData';

export default function App() {
  const [selectedService, setSelectedService] = useState<ServiceCategoryId | 'custom'>('weddings');
  const [selectedCollectionName, setSelectedCollectionName] = useState<string>('Signature Wedding');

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

  return (
    <div className="min-h-screen bg-[#070709] text-[#F5F4F0] flex flex-col">
      <IntroLoader />
      <Navbar onBookClick={() => scrollToSection('booking')} />

      <main className="flex-1">
        <HeroSection
          onReserveDate={() => scrollToSection('booking')}
          onExploreServices={() => scrollToSection('services')}
        />

        <ServicesShowcase onSelectServiceForBooking={handleSelectServiceForBooking} />

        <PortfolioGallery onInquireStyle={handleSelectServiceForBooking} />

        <CraftAndProof />

        <CollectionsAndBooking
          selectedService={selectedService}
          selectedCollectionName={selectedCollectionName}
          onSelectCollection={handleSelectCollection}
        />
      </main>

      <Footer />
    </div>
  );
}
