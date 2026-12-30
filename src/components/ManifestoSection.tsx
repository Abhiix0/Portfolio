import { skills } from '@/data/skills';
import { Leaves } from './Plate';
export function ManifestoSection() {
  return (
    <section className="scene identity">
      <img
        className="plate portrait"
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
        <details>
          <summary>Full stack</summary>
          {skills.map(([group, terms]) => (
            <div className="skill" key={group}>
              <h3>{group}</h3>
              <p>{terms}</p>
            </div>
          ))}
        </details>
      </div>
    </section>
  );
}
