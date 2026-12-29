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
const icons = [Code, Brain, Cylinder, Monitor, Terminal, Cloud, ShieldCheck];
export function ManifestoSection() {
  return (
    <section ref={useScene()} className="identity">
      <picture>
        <source media="(max-width: 850px)" srcSet={narrow} />
        <img src={wide} alt="" width="1672" height="941" />
      </picture>
      <div className="stack">
        <h2>Technical Stack</h2>
        <p>I build developer tools, resilience experiments and AI systems.</p>
        {skills.map(([group, terms], index) => {
          const Icon = icons[index];
          return (
            <div className="skill" key={group}>
              <h3>
                <Icon size={17} />
                {group}
              </h3>
              <p>{terms.split(', ').join('  ·  ')}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
