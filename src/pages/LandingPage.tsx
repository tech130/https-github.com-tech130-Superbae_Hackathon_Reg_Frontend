import { useState } from 'react';
import type { HackathonCategory } from '../types';
import { HeroSection } from '../components/HeroSection';
import { AboutSection } from '../components/AboutSection';
import { CategoriesSection } from '../components/CategoriesSection';
import { PrizesSection } from '../components/PrizesSection';
import { SponsorsSection } from '../components/SponsorsSection';
import { RegistrationSection } from '../components/RegistrationSection';
import { RegistrationModal } from '../components/RegistrationModal';
import { Footer } from '../components/Footer';

export function LandingPage() {
  const [selectedCategory, setSelectedCategory] = useState<HackathonCategory | null>(null);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <main style={{ flex: 1 }}>
        <HeroSection />
        <CategoriesSection onSelectCategory={setSelectedCategory} />
        <AboutSection />
        <PrizesSection />
        <RegistrationSection selectedCategory={selectedCategory} />
        <SponsorsSection />
      </main>
      <Footer />
      <RegistrationModal selectedCategory={selectedCategory} />
    </div>
  );
}
