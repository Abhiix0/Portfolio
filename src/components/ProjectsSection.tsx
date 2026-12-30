import study from '@/assets/study.webp';
import { ReexistChapter } from './ReexistChapter';
import { HavocChapter } from './HavocChapter';
import { SpawnChapter } from './SpawnChapter';
import { useLayoutEffect, useRef, useContext } from 'react';
import gsap from 'gsap';
import { Still } from '@/hooks/motion';
import { projects } from '@/data/projects';
import { ArrowUpRight } from 'lucide-react';
import './chapters.css';
// The shared x coordinates carry the eye across consecutive chapter cuts.
const signals = {
  spawn: ['M150 1 Q150 44 520 52 T720 100', 'M520 52 Q640 56 610 94'],
  havoc: [
    'M720 0 Q720 50 560 50 H590 L600 44 L610 63 L620 29 L630 50 H800 Q840 50 840 100',
  ],
  're-exist': [
    'M840 0 Q840 50 540 50 T300 100',
    'M840 0 Q840 50 550 54 T420 100',
  ],
  contact: ['M300 0 C300 80 900 20 900 100'],
};
function Bridge({ to }: { to: keyof typeof signals }) {
  return (
    <svg
      aria-hidden
      className={'bridge to-' + to}
      viewBox="0 0 1000 100"
      preserveAspectRatio="none"
    >
      {signals[to].map((path) => (
        <path key={path} d={path} pathLength="1" className="draw" />
      ))}
    </svg>
  );
}
export function ProjectsSection() {
  const root = useRef<HTMLDivElement>(null);
  const still = useContext(Still);
  useLayoutEffect(() => {
    if (still) return;
    const context = gsap.context(() => {
      for (const bridge of gsap.utils.toArray<SVGSVGElement>(
        '.bridge',
        root.current,
      )) {
        const paths = bridge.querySelectorAll('path');
        gsap
          .timeline({
            scrollTrigger: {
              trigger: bridge,
              start: 'center 94%',
              end: 'center 12%',
              scrub: true,
            },
          })
          .fromTo(bridge, { opacity: 0 }, { opacity: 1, duration: 0.18 })
          .fromTo(
            paths,
            { strokeDashoffset: 1 },
            {
              strokeDashoffset: 0,
              duration: 0.52,
              ease: 'none',
              stagger: 0.04,
            },
            0,
          )
          .to(
            paths,
            { strokeDashoffset: -1, duration: 0.4, ease: 'power1.in' },
            0.62,
          )
          .to(bridge, { opacity: 0, duration: 0.18 }, 0.88);
      }
    }, root);
    return () => context.revert();
  }, [still]);
  return (
    <div className="work" ref={root}>
      {projects.map((project) => (
        <section
          id={project.id}
          key={project.id}
          className="chapter"
          aria-labelledby={project.id + '-title'}
        >
          {project.id === 'havoc' && (
            <img className="study" loading="lazy" alt="" src={study} />
          )}
          <Bridge to={project.id} />
          <nav aria-label={project.title + ' project navigation'}>
            {projects.map((item) => (
              <a
                key={item.id}
                aria-label={item.act + ' · ' + item.title}
                href={'#' + item.id}
                aria-current={item.id === project.id ? 'location' : undefined}
              >
                {item.act}.
              </a>
            ))}
          </nav>
          <header>
            <h2 id={project.id + '-title'}>{project.title}</h2>
            <p className="opening">{project.line}</p>
            <p>{project.purpose}</p>
            <p className="decision">{project.decision}</p>
          </header>
          <div className="demo">
            {project.id === 're-exist' && <ReexistChapter />}
            {project.id === 'havoc' && <HavocChapter />}
            {project.id === 'spawn' && <SpawnChapter />}
          </div>
          <footer>
            <details>
              <summary>Engineering notes</summary>
              <p>{project.notes}</p>
              <a href={project.links.Source}>
                Read the source <ArrowUpRight size={16} />
              </a>
            </details>
            <div className="links">
              {Object.entries(project.links).map(([label, url]) => (
                <a key={label} href={url}>
                  {label}
                  <ArrowUpRight size={15} />
                </a>
              ))}
            </div>
          </footer>
        </section>
      ))}
      <Bridge to="contact" />
    </div>
  );
}
