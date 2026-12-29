import narrowWeb from '@/assets/quote-mobile.webp';
import wideWeb from '@/assets/Quote.webp';
import { useScene } from '@/hooks/motion';
import wide from '@/assets/Quote.png';
import narrow from '@/assets/quote-mobile.png';
import './passage.css';
export function QuoteSection() {
  return (
    <section className="passage" ref={useScene()}>
      <picture>
        <source
          media="(max-width: 700px)"
          type="image/webp"
          srcSet={narrowWeb}
        />
        <source type="image/webp" srcSet={wideWeb} />
        <source media="(max-width: 700px)" srcSet={narrow} />
        <img
          loading="lazy"
          className="push"
          width="1672"
          height="941"
          alt=""
          src={wide}
        />
      </picture>
      <div className="mist" />
      {Array.from({ length: 17 }, (_, i) => (
        <i
          aria-hidden
          key={i}
          className={i < 4 ? 'leaf' : 'spark'}
          style={{
            left: ((i * 37 + 10) % 98) + '%',
            top: ((i * 19 + 30) % 83) + '%',
            animationDelay: -i * 2 + 's',
            animationDuration: 12 + (i % 7) + 's',
          }}
        />
      ))}
      <a href="#projects">Selected work ↓</a>
    </section>
  );
}
