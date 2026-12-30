import { useCinema } from '@/hooks/useCinema';
import { startTransition, useLayoutEffect, useRef, useState } from 'react';

import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { CustomCursor } from '@/components/CustomCursor';
import { HeroSection } from '@/components/HeroSection';
import { ManifestoSection } from '@/components/ManifestoSection';
import { QuoteSection } from '@/components/QuoteSection';
import { ProjectsSection } from '@/components/ProjectsSection';
import { ContactSection } from '@/components/ContactSection';
import './cinema.css';
import { MobileMenu } from '@/components/MobileMenu';

import { Still } from '@/hooks/motion';
function Index() {
  const [paused, setPaused] = useState(false);
  const [reduce, setReduce] = useState(
    () => matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const still = paused || reduce;
  // Paint the opening before measuring the distant SVG scenes. Restored pages
  // and deep links need the entire track immediately for native scroll recovery.
  const [ready, setReady] = useState(
    () =>
      still ||
      !!location.hash ||
      window.scrollY > 0 ||
      (
        performance.getEntriesByType('navigation')[0] as
          PerformanceNavigationTiming | undefined
      )?.type !== 'navigate',
  );
  useLayoutEffect(() => {
    if (ready) return;
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() =>
        startTransition(() => setReady(true)),
      );
    });
    return () => cancelAnimationFrame(frame);
  }, [ready]);
  const main = useRef<HTMLElement>(null);
  useCinema(main, still);
  const resumeAt = useRef<Element | null>(null);
  function rememberChapter() {
    const chapters = main.current!.querySelectorAll(
      '#about,#projects,.project,#contact',
    );
    resumeAt.current =
      Array.from(chapters)
        .reverse()
        .find((el) => el.getBoundingClientRect().top <= innerHeight * 0.15) ??
      null;
  }
  useLayoutEffect(() => {
    if (resumeAt.current) {
      resumeAt.current.scrollIntoView({ behavior: 'instant' });
      resumeAt.current = null;
    }
    if (ready) ScrollTrigger.refresh();
  }, [still, ready]);
  useLayoutEffect(() => {
    if (!ready) return;
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const change = () => {
      rememberChapter();
      setReduce(media.matches);
    };
    media.addEventListener('change', change);
    setReduce(media.matches);
    // The chapters have fixed viewport geometry. ScrollTrigger already debounces
    // resizes. A second main-element observer used to refresh the same layout again.
    let active = true;
    // Keep a parked chapter at the top across orientation changes. During
    // ordinary scrolling and browser-chrome height changes leave scrollY alone.
    const chapters = Array.from(
      main.current!.querySelectorAll<HTMLElement>('.project,#contact'),
    );
    let width = innerWidth,
      parked: HTMLElement | undefined,
      frame = 0;
    let offsets: number[] = [];
    function track() {
      if (width === innerWidth)
        parked = chapters[offsets.findIndex((y) => Math.abs(y - scrollY) < 2)];
    }
    function cache() {
      if (width !== innerWidth) return;
      offsets = chapters.map((el) => el.getBoundingClientRect().top + scrollY);
      track();
    }
    function rotate() {
      cancelAnimationFrame(frame);
      if (width === innerWidth) return;
      const url = location.href;
      frame = requestAnimationFrame(() => {
        if (!active) return;
        width = innerWidth;
        if (url === location.href)
          parked?.scrollIntoView({ behavior: 'instant' });
        cache();
      });
    }
    cache();
    ScrollTrigger.addEventListener('refresh', cache);
    window.addEventListener('scroll', track, { passive: true });
    window.addEventListener('resize', rotate);
    function jump() {
      // The URL can change before WebKit delivers hashchange or resize.
      // Invalidate the old parking spot even when the new hash is empty.
      cancelAnimationFrame(frame);
      parked = undefined;
      const resized = width !== innerWidth;
      width = innerWidth;
      const destination = document.getElementById(location.hash.slice(1));
      if (destination) destination.scrollIntoView({ behavior: 'instant' });
      if (resized) cache();
      else track();
    }
    const navigation = performance.getEntriesByType('navigation')[0] as
      PerformanceNavigationTiming | undefined;
    // WebKit can restore against the empty root before React commits. Keep a
    // fallback on this history entry only; native restoration takes priority.
    function savePosition() {
      const portfolio = {
        y: scrollY,
        width: innerWidth,
        height: innerHeight,
        still: !!main.current?.closest('.still'),
      };
      history.replaceState({ ...history.state, portfolio }, '');
    }
    const saved = history.state?.portfolio;
    if (navigation?.type !== 'back_forward' && scrollY === 0) {
      if (
        navigation?.type === 'reload' &&
        saved?.width === innerWidth &&
        saved.height === innerHeight &&
        saved.still === !!main.current?.closest('.still')
      ) {
        window.scrollTo({ top: saved.y, behavior: 'instant' });
        track();
      } else jump();
    }
    window.addEventListener('pagehide', savePosition);
    if (document.fonts.status === 'loading')
      document.fonts.ready.then(() => {
        if (active) ScrollTrigger.refresh();
      });
    window.addEventListener('hashchange', jump);
    return () => {
      active = false;
      window.removeEventListener('pagehide', savePosition);
      cancelAnimationFrame(frame);
      ScrollTrigger.removeEventListener('refresh', cache);
      window.removeEventListener('scroll', track);
      window.removeEventListener('resize', rotate);
      media.removeEventListener('change', change);
      window.removeEventListener('hashchange', jump);
    };
  }, [ready]);
  return (
    <Still.Provider value={still}>
      <CustomCursor />
      <div className={still ? 'still' : ''}>
        <a
          className="sr-only focus:not-sr-only focus:fixed focus:z-50 focus:bg-black"
          href="#projects"
        >
          Skip to work
        </a>
        {!reduce && (
          <button
            className="motion-choice"
            onClick={() => {
              rememberChapter();
              setPaused(!paused);
            }}
          >
            {paused ? 'Resume motion' : 'Pause motion'}
          </button>
        )}
        <header className="topbar">
          <a href="#">ASG</a>
          <nav className="hidden sm:flex">
            <a href="#about">About</a>
            <a href="#projects">Work</a>
            <a href="#contact">Contact</a>
          </nav>
          <MobileMenu />
        </header>
        <main ref={main}>
          <HeroSection />
          <div id="about">
            <ManifestoSection />
          </div>
          {ready ? (
            <>
              <QuoteSection />
              <div id="projects">
                <ProjectsSection />
              </div>
              <div id="contact">
                <ContactSection />
              </div>
            </>
          ) : (
            <div className="chapter-reserve" aria-hidden />
          )}
        </main>
      </div>
    </Still.Provider>
  );
}
export default Index;
