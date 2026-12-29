import artWeb from '@/assets/silhouette-headphones.webp';
import art from '@/assets/silhouette-headphones.png';
import { ArrowDown } from 'lucide-react';
import { useScene } from '@/hooks/motion';
import { BubbleField } from './BubbleField';
import { ParticleField } from './ParticleField';
import { PlayButton } from './PlayButton';
import './hero.css';
export function HeroSection() {
  return (
    <section className="presence" ref={useScene()}>
      <ParticleField />
      <BubbleField />
      <picture className="contents">
        <source type="image/webp" srcSet={artWeb} />
        <img className="listener" width="1024" height="1024" src={art} alt="" />
      </picture>
      <div className="greeting">
        <h1>
          <span>Hello, I'm Abhi.</span>
          {['Breathing.', 'Exhausted.', 'Alive.'].map((word) => (
            <span className="line" key={word}>
              <i>{word}</i>
            </span>
          ))}
        </h1>
        <p>Watching clouds. Solving problems.</p>
        <PlayButton />
      </div>
      <a className="down" href="#about">
        <ArrowDown size={18} /> Scroll
      </a>
    </section>
  );
}
