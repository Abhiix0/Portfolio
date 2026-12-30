import { useContext, useLayoutEffect, useRef, useState } from 'react';
import { Still } from '@/hooks/motion';
import { BubbleField } from './BubbleField';
import { PlayButton } from './PlayButton';
export function HeroSection() {
  const hero = useRef<HTMLElement>(null);
  const still = useContext(Still);
  const [visible, setVisible] = useState(false);
  const running = visible && !still;
  useLayoutEffect(() => {
    let inView = false;
    const update = () => setVisible(inView && !document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    });
    observer.observe(hero.current!);
    document.addEventListener('visibilitychange', update);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', update);
    };
  }, []);

  return (
    <section ref={hero} className="scene listener">
      <img
        className="pose"
        alt=""
        src="/asg/art/01-listener.webp"
        fetchPriority="high"
      />
      <BubbleField running={running} />
      <div className="intro">
        <h1 aria-label="Hello, I’m Abhi. Breathing. Exhausted. Alive.">
          {['Hello, I’m Abhi.', 'Breathing.', 'Exhausted.', 'Alive.'].map(
            (line) => (
              <span key={line}>{line}</span>
            ),
          )}
        </h1>
        <PlayButton />
      </div>
      <a className="cue" href="#about">
        ↓ SCROLL
      </a>
    </section>
  );
}
