import { PlayButton } from './PlayButton';
export function HeroSection() {
  return (
    <section className="scene listener">
      <img
        className="pose"
        alt=""
        src="/asg/art/01-listener.webp"
        fetchPriority="high"
      />
      <div className="bubbles" aria-hidden>
        {[
          [49, 8, 3],
          [60, 24, 6],
          [64, 35, 1.5],
          [55, 44, 2.3],
          [67, 42, 0.9],
          [54, 16, 0.7],
        ].map(([x, y, w]) => (
          <img
            key={x}
            alt=""
            src="/asg/bubble.svg"
            style={{ left: x + '%', top: y + '%', width: w + '%' }}
          />
        ))}
      </div>
      <div className="intro">
        <h1 aria-label="Hello, I’m Abhi. Breathing. Exhausted. Alive.">
          {['Hello, I’m Abhi.', 'Breathing.', 'Exhausted.', 'Alive.'].map(
            (line) => (
              <span key={line}>{line}</span>
            ),
          )}
        </h1>
        <p>Watching clouds. Solving problems.</p>
        <PlayButton />
      </div>
      <a className="cue" href="#about">
        ↓ SCROLL
      </a>
    </section>
  );
}
