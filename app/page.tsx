import HeroSection from '@/components/sections/HeroSection';
import CountdownSection from '@/components/sections/CountdownSection';
import DomainsSection from '@/components/sections/DomainsSection';
import StatsSection from '@/components/sections/StatsSection';
import AboutSection from '@/components/sections/AboutSection';

export default function Home() {
  return (
    <>
      <HeroSection />
      <CountdownSection />
      <StatsSection />
      <DomainsSection />
      <AboutSection />
    </>
  );
}
