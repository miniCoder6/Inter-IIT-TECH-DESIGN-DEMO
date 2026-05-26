import HeroSection from '@/components/sections/HeroSection';
import TimelineSection from '@/components/sections/TimelineSection';
import DomainsSection from '@/components/sections/DomainsSection';
import StatsSection from '@/components/sections/StatsSection';
import AboutSection from '@/components/sections/AboutSection';

export default function Home() {
  return (
    <>
      <HeroSection />
      <TimelineSection />
      <StatsSection />
      <DomainsSection />
      <AboutSection />
    </>
  );
}
