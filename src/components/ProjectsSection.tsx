import { ReexistChapter } from './ReexistChapter';
import { HavocChapter } from './HavocChapter';
import { SpawnChapter } from './SpawnChapter';
import { projects } from '@/data/projects';
import { ArrowUpRight } from 'lucide-react';
import './chapters.css';
export function ProjectsSection() {
  return (
    <div className="work">
      {projects.map((project) => (
        <section
          id={project.id}
          key={project.id}
          className="chapter"
          aria-labelledby={project.id + '-title'}
        >
          <nav aria-label={project.title + ' project navigation'}>
            {projects.map((item) => (
              <a
                key={item.id}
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
    </div>
  );
}
