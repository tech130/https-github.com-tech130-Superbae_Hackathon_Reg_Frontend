import { useState } from 'react';
import type { HackathonCategory } from '../types';
import { Navbar } from '../components/Navbar';
import { HeroSection } from '../components/HeroSection';
import { AboutSection } from '../components/AboutSection';
import { CategoriesSection } from '../components/CategoriesSection';
import { PrizesSection } from '../components/PrizesSection';
import { SponsorsSection } from '../components/SponsorsSection';
import { RegistrationSection } from '../components/RegistrationSection';
import { Footer } from '../components/Footer';

export function LandingPage() {
  const [selectedCategory, setSelectedCategory] = useState<HackathonCategory | null>(null);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main style={{ flex: 1 }}>
        <HeroSection />
        <AboutSection />
        <CategoriesSection onSelectCategory={setSelectedCategory} />
        <PrizesSection />
        <SponsorsSection />
        <RegistrationSection selectedCategory={selectedCategory} />
      </main>
      <Footer />
    </div>
  );
}
