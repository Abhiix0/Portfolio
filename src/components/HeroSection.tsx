import { useLivingTypography } from '@/hooks/useLivingTypography';
import { useContext, useLayoutEffect, useRef, useState } from 'react';
import { Still } from '@/hooks/motion';
import { BubbleField } from './BubbleField';
import { PlayButton } from './PlayButton';
export function HeroSection() {
  const hero = useRef<HTMLElement>(null);
  const still = useContext(Still);
  const [visible, setVisible] = useState(false);
  const running = visible && !still;
  useLivingTypography(hero, running, still);
  useLayoutEffect(() => {
    let inView = false;
    const update = () => setVisible(inView && !document.hidden);
    const section = hero.current!;
    const nav = document.querySelector('.topbar')!;
    let observer: IntersectionObserver;
    // Anchors can leave a strip of the previous section behind the fixed bar.
    function observeViewport() {
      observer?.disconnect();
      const bar = nav.getBoundingClientRect().bottom;
      observer = new IntersectionObserver(
        ([entry]) => {
          inView = entry.intersectionRatio >= 0.001;
          update();
        },
        { rootMargin: `-${bar}px 0px 0px`, threshold: 0.001 },
      );
      observer.observe(section);
    }
    const resize = new ResizeObserver(observeViewport);
    resize.observe(nav);
    observeViewport();
    document.addEventListener('visibilitychange', update);
    return () => {
      resize.disconnect();
      observer.disconnect();
      document.removeEventListener('visibilitychange', update);
    };
  }, []);

  return (
    <section
      ref={hero}
      className={running ? 'scene listener running' : 'scene listener'}
    >
      <img
        width={1672}
        height={941}
        className="pose"
        alt=""
        src="/asg/art/01-listener.webp"
        fetchPriority="high"
      />
      <BubbleField visible={visible} running={running} />
      <div className="intro">
        <h1 aria-label="Hello, I’m Abhi. Breathing. Exhausted. Alive.">
          {['Hello, I’m Abhi.', 'Breathing.', 'Exhausted.', 'Alive.'].map(
            (line, index) => (
              <span key={line}>
                {index === 1 || index === 3 ? (
                  <span className="living">
                    {line}
                    {index === 3 && <i aria-hidden>{line}</i>}
                  </span>
                ) : (
                  line
                )}
              </span>
            ),
          )}
        </h1>
        <PlayButton />
      </div>
      <a className="cue" href="#about">
        <span aria-hidden>
          <i>&darr;</i>
        </span>{' '}
        SCROLL
      </a>
    </section>
  );
}
