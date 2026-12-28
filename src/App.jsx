import { useCallback, useState } from 'react';
import { DubaiCityGate } from './components/dubaiCity/DubaiCityGate.jsx';
import { Navbar } from './components/layout/Navbar.jsx';
import { Footer } from './components/layout/Footer.jsx';
import { HeroSection } from './sections/HeroSection.jsx';
import { AboutSection } from './sections/AboutSection.jsx';
import { SkillsSection } from './sections/SkillsSection.jsx';
import { ProjectsSection } from './sections/ProjectsSection.jsx';
import { JourneySection } from './sections/JourneySection.jsx';
import { ContactSection } from './sections/ContactSection.jsx';

function App() {
  const [hasEntered, setHasEntered] = useState(false);
  const [transitionCount, setTransitionCount] = useState(0);

  const handleEnterComplete = useCallback(() => {
    setTransitionCount((prev) => prev + 1);
    setHasEntered(true);
  }, []);

  const handleReplayEntrance = useCallback(() => {
    setHasEntered(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  if (!hasEntered) {
    return (
      <div data-transition-count={transitionCount}>
        <DubaiCityGate onEnterComplete={handleEnterComplete} />
      </div>
    );
  }

  return (
    <div
      data-entered="true"
      data-transition-count={transitionCount}
      className="min-h-dvh bg-deep-black text-off-white"
    >
      <a href="#main-content" className="visually-hidden skip-link">
        Skip to content
      </a>

      <Navbar onReplayEntrance={handleReplayEntrance} />

      <main>
        <HeroSection />
        <AboutSection />
        <SkillsSection />
        <ProjectsSection />
        <JourneySection />
        <ContactSection onReplayEntrance={handleReplayEntrance} />
      </main>

      <Footer />
    </div>
  );
}

export default App;
