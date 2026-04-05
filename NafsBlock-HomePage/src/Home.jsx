import React from 'react';

import HeroSection from './components/HeroSection';
import IslamicDivider from './components/IslamicDivider';
import MissionSection from './components/MissionSection';
import QuranSection from './components/QuranSection';
import ReflectionVideoSection from './components/ReflectionVideoSection';
import FeaturesSection from './components/FeaturesSection';
import MotivationSection from './components/MotivationSection';
import HowItWorks from './components/HowItWorks';
import InstallSection from './components/InstallSection';
import ReflectionSection from './components/ReflectionSection';

export default function Home() {
  return (
    <main className="relative">
      <HeroSection />
      <IslamicDivider />
      <MissionSection />
      <IslamicDivider />
      <QuranSection />
      <IslamicDivider />
      <ReflectionVideoSection />
      <IslamicDivider />
      <FeaturesSection />
      <IslamicDivider />
      <MotivationSection />
      <IslamicDivider />
      <HowItWorks />
      <IslamicDivider />
      <InstallSection />
      <IslamicDivider />
      <ReflectionSection />
    </main>
  );
}
