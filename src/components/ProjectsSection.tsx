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
export function ProjectsSection() {
  const root = useRef<HTMLDivElement>(null);
  const still = useContext(Still);
  useLayoutEffect(() => {
    if (still) return;
    const context = gsap.context(() => {
      const sections = gsap.utils.toArray<HTMLElement>(
        '.chapter',
        root.current,
      );
      for (const section of sections) {
        const thread = section.querySelector('.thread');
        gsap
          .timeline({
            scrollTrigger: {
              trigger: section,
              start: 'top bottom',
              end: 'top 8%',
              scrub: true,
            },
          })
          .fromTo(
            thread,
            { scaleY: 0.08, opacity: 0 },
            { scaleY: 1, opacity: 1, duration: 0.48 },
          )
          .to(thread, { y: 45, scaleY: 0.05, opacity: 0, duration: 0.52 });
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
          <i className="thread" aria-hidden />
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
    </div>
  );
}
