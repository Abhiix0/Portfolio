import { useSpawnTransition } from '@/hooks/useSpawnTransition';
import { Plate } from './Plate';
import { Fault, Evidence } from './Visuals';
import { ReexistChapter } from './ReexistChapter';
import { HavocChapter } from './HavocChapter';
import { SpawnChapter, SpawnIntro } from './SpawnChapter';
import {
  type PropsWithChildren,
  useLayoutEffect,
  useRef,
  useContext,
} from 'react';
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
function Showcase({ id, children }: PropsWithChildren<{ id: string }>) {
  const scene = <div className="scene showcase">{children}</div>;
  return id === 're-exist' ? (
    scene
  ) : (
    <div className={id + '-stage'}>{scene}</div>
  );
}

export function ProjectsSection() {
  const root = useRef<HTMLDivElement>(null);
  const still = useContext(Still);
  useSpawnTransition(root);
  useLayoutEffect(() => {
    if (still) return;
    const context = gsap.context(() => {
      for (const bridge of gsap.utils.toArray<SVGSVGElement>(
        '.bridge:not(.to-spawn, .to-havoc)',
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
          className="project"
          aria-labelledby={project.id + '-title'}
        >
          <Bridge to={project.id} />
          <Showcase id={project.id}>
            {project.id === 'spawn' && (
              <>
                <div className="spawn-left">
                  <header>
                    <h2
                      id="spawn-title"
                      aria-label={project.title}
                      data-title={project.title}
                    >
                      {project.title}
                    </h2>
                    <p>{project.line}</p>
                    <SpawnIntro />
                  </header>
                </div>
                <SpawnChapter />
                <svg className="topology" aria-hidden>
                  {[1, 2, 3].map((i) => (
                    <path
                      key={i}
                      className={i === 3 ? 'morph-line damaged' : 'morph-line'}
                    />
                  ))}
                  {[0, 1, 2, 3].map((i) => (
                    <path
                      key={i}
                      className={i === 3 ? 'morph-node damaged' : 'morph-node'}
                    />
                  ))}
                </svg>
              </>
            )}
            {project.id === 'havoc' && (
              <>
                <Plate name="05-study" />
                <Fault />
              </>
            )}
            {project.id === 're-exist' && (
              <>
                <Plate name="06-evidence" />
                <Evidence />
              </>
            )}
            {project.id !== 'spawn' && (
              <header>
                <h2 id={project.id + '-title'}>{project.title}</h2>
                <p>{project.line}</p>
                {project.id === 'havoc' && <p>Rust · Tauri · Docker</p>}
              </header>
            )}
          </Showcase>
          {project.id !== 'spawn' && (
            <details
              className="explore"
              onToggle={(event) => {
                if (event.currentTarget.open)
                  event.currentTarget.scrollIntoView({ block: 'start' });
              }}
            >
              <summary aria-label={'Explore ' + project.title}>Explore</summary>
              <div className="chapter">
                <header>
                  <p>{project.purpose}</p>
                  <p className="decision">{project.decision}</p>
                </header>
                <div className="demo">
                  {project.id === 're-exist' && <ReexistChapter />}
                  {project.id === 'havoc' && <HavocChapter />}
                </div>
                <footer>
                  <h3>Engineering notes</h3>
                  <p>{project.notes}</p>
                  <a href={project.links.Source}>
                    Read the source <ArrowUpRight size={16} />
                  </a>

                  <div className="links">
                    {Object.entries(project.links).map(([label, url]) => (
                      <a key={label} href={url}>
                        {label}
                        <ArrowUpRight size={15} />
                      </a>
                    ))}
                  </div>
                  {project.id === 'havoc' && (
                    <a href="#re-exist">Next · RE:EXIST</a>
                  )}
                </footer>
              </div>
            </details>
          )}
        </section>
      ))}
      <Bridge to="contact" />
    </div>
  );
}
