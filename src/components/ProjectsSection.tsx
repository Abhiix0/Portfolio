import { useSpawnTransition } from '@/hooks/useSpawnTransition';
import { ReexistChapter } from './ReexistChapter';
import { HavocChapter } from './HavocChapter';
import { SpawnChapter, SpawnIntro } from './SpawnChapter';
import { type PropsWithChildren, useRef } from 'react';
import { projects } from '@/data/projects';
import './chapters.css';
function Showcase({ id, children }: PropsWithChildren<{ id: string }>) {
  const scene = <div className="scene showcase">{children}</div>;
  return <div className={id + '-stage'}>{scene}</div>;
}

export function ProjectsSection() {
  const root = useRef<HTMLDivElement>(null);
  useSpawnTransition(root);
  return (
    <div className="work" ref={root}>
      {projects.map((project) => (
        <section
          id={project.id}
          key={project.id}
          className="project"
          aria-labelledby={project.id + '-title'}
        >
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
            {project.id === 'havoc' && <HavocChapter />}
            {project.id === 're-exist' && <ReexistChapter />}
          </Showcase>
        </section>
      ))}
    </div>
  );
}
