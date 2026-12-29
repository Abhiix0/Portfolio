import { useEffect, useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';

import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { HeroSection } from '@/components/HeroSection';
import { ManifestoSection } from '@/components/ManifestoSection';
import { QuoteSection } from '@/components/QuoteSection';
import { ProjectsSection } from '@/components/ProjectsSection';
import { ContactSection } from '@/components/ContactSection';
import { CustomCursor } from '@/components/CustomCursor';
import { MobileMenu } from '@/components/MobileMenu';

import { Pause, Play } from 'lucide-react';
import { Still } from '@/hooks/motion';
function Index() {
  const [paused, setPaused] = useState(false);
  const [reduce, setReduce] = useState(
    () => matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const still = paused || reduce;
  const main = useRef<HTMLElement>(null);
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const change = () => setReduce(media.matches);
    media.addEventListener('change', change);
    let frame = 0,
      active = true;
    function refresh() {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => ScrollTrigger.refresh());
    }
    const observer = new ResizeObserver(refresh);
    observer.observe(main.current!);
    function jump() {
      document.getElementById(location.hash.slice(1))?.scrollIntoView();
    }
    document.fonts.ready.then(() => {
      if (active) {
        refresh();
        jump();
      }
    });
    window.addEventListener('hashchange', jump);
    return () => {
      active = false;
      observer.disconnect();
      cancelAnimationFrame(frame);
      media.removeEventListener('change', change);
      window.removeEventListener('hashchange', jump);
    };
  }, []);
  return (
    <Still.Provider value={still}>
      <MotionConfig reducedMotion={still ? 'always' : 'never'}>
        <div className={still ? 'still' : ''}>
          {!still && matchMedia('(hover:hover) and (pointer:fine)').matches && (
            <CustomCursor />
          )}
          <a
            className="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:bg-black"
            href="#projects"
          >
            Skip to work
          </a>
          <header className="topbar">
            <a href="#">ASG</a>
            <nav className="hidden sm:flex">
              <a href="#about">About</a>
              <a href="#projects">Work</a>
              <a href="#contact">Contact</a>
            </nav>
            {!reduce && (
              <button
                aria-label={paused ? 'Resume motion' : 'Pause motion'}
                onClick={() => setPaused(!paused)}
              >
                {paused ? <Play size={16} /> : <Pause size={16} />}
              </button>
            )}
            <MobileMenu isModalOpen={false} />
          </header>
          <main
            ref={main}
            onLoad={(e) => {
              if (e.target instanceof HTMLImageElement) ScrollTrigger.refresh();
            }}
          >
            <HeroSection />
            <div id="about">
              <ManifestoSection />
            </div>
            <QuoteSection />
            <div id="projects">
              <ProjectsSection />
            </div>
            <div id="contact">
              <ContactSection />
            </div>
          </main>
        </div>
      </MotionConfig>
    </Still.Provider>
  );
}
export default Index;
