import { StackModal } from './StackModal';
import { Leaves } from './Plate';
export function ManifestoSection() {
  return (
    <section className="scene identity">
      <img
        width={1672}
        height={941}
        className="plate portrait"
        decoding="async"
        loading="lazy"
        src="/asg/art/02-portrait.webp"
        alt=""
      />
      <Leaves />
      <div className="stack">
        <h2>Technical Stack</h2>
        <p>
          Tools and systems I use to build,
          <br /> break and understand things deeply.
        </p>
        <ul>
          {['Rust', 'Python', 'TypeScript', 'Tauri', 'Docker', 'Linux'].map(
            (term) => (
              <li key={term}>{term}</li>
            ),
          )}
        </ul>
        <StackModal />
      </div>
    </section>
  );
}
