import narrowWeb from '@/assets/about-mobile.webp';
import wideWeb from '@/assets/about.webp';
import {
  Code,
  Brain,
  Cylinder,
  Monitor,
  Terminal,
  Cloud,
  ShieldCheck,
} from 'lucide-react';
import { skills } from '@/data/skills';
import { useScene } from '@/hooks/motion';
import wide from '@/assets/about.png';
import narrow from '@/assets/about-mobile.png';
import './identity.css';
const used: Record<number, [string, string]> = {
  0: ['Python · RE:EXIST', 're-exist'],
  3: ['Tauri · HAVOC', 'havoc'],
  4: ['Typer · Spawn', 'spawn'],
};
const icons = [Code, Brain, Cylinder, Monitor, Terminal, Cloud, ShieldCheck];
export function ManifestoSection() {
  return (
    <section ref={useScene()} className="identity">
      <picture>
        <source
          media="(max-width: 850px)"
          type="image/webp"
          srcSet={narrowWeb}
        />
        <source type="image/webp" srcSet={wideWeb} />
        <source media="(max-width: 850px)" srcSet={narrow} />
        <img src={wide} alt="" width="1672" height="941" />
      </picture>

      <div className="stack">
        <span className="signature">Abhinav Sai G</span>
        <h2>Technical Stack</h2>
        <p>I build developer tools, resilience experiments and AI systems.</p>
        {skills.map(([group, terms], index) => {
          const Icon = icons[index];
          return (
            <div className="skill" key={group}>
              <h3>
                <Icon size={20} />
                {group}
                {used[index] && (
                  <a
                    className="ml-auto underline underline-offset-4 py-3"
                    href={'#' + used[index][1]}
                  >
                    {used[index][0]} ↗
                  </a>
                )}
              </h3>
              <p>
                {terms.split(', ').map((term) => (
                  <span key={term}>{term}</span>
                ))}
              </p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
