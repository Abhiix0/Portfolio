import { useContext, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Still } from '@/hooks/motion';
import { projects } from '@/data/projects';
import { Plate } from './Plate';
import { Evidence } from './Visuals';
import { useLastEmber } from '@/hooks/useLastEmber';
import './evidence.css';

const previews = [
  'Recurring complaints',
  'Manual workarounds',
  'Maintenance history',
  'Reuse risks',
];
const examples = [
  {
    subject: 'Private log redaction',
    decision: 'BUILD',
    demand: 'Support teams repeatedly request local secret removal.',
    manual:
      'Staff copy logs into a text editor and replace tokens by hand before sharing.',
    history: 'No matching offline redactor appears in this example collection.',
    risk: 'Hosted alternatives require uploading sensitive logs.',
    why: 'Repeated manual redaction and no suitable offline match.',
    unknown: 'Which secrets must never leave the device?',
    next: 'Prototype local filtering with synthetic logs.',
  },
  {
    subject: 'Offline trace viewer',
    decision: 'REVIVE',
    demand: 'Field teams still ask for an offline trace viewer.',
    manual: 'Engineers rebuild request timelines from exported spans.',
    history:
      'A dormant local viewer already parses spans. Its last release predates the new schema.',
    risk: 'An unresolved importer issue blocks recent traces. A small adapter looks feasible under the sample permissive license.',
    why: 'The dormant viewer fits the workflow and has a localized importer gap.',
    unknown: 'Can the old parser handle mixed schemas?',
    next: 'Verify licensing and run importer fixtures before a fork.',
  },
  {
    subject: 'Offline log search',
    decision: 'INCONCLUSIVE',
    demand:
      'Issue threads describe missing offline search and overly complex hosted tools.',
    manual:
      'We still export logs manually every morning. Field teams repeat the same searches.',
    history:
      'A dormant log indexer supports offline search. It has stale dependencies and unresolved indexing bugs.',
    risk: 'The license is unclear. The upgrade path has not been tested.',
    why: 'The old indexer matches repeated demand, but reuse rights are unclear.',
    unknown: 'Can the code be reused and maintained?',
    next: 'Verify the license and reproduce the indexing bug.',
  },
];
const stages = ['Discover', 'Investigate', 'Correlate', 'Reason', 'Recommend'];
const project = projects[2];
export function ReexistChapter() {
  const root = useRef<HTMLDivElement>(null);
  const notes = useRef<HTMLDetailsElement>(null);
  const still = useContext(Still);
  const [subject, setSubject] = useState(2);
  const [mode, setMode] = useState(-1);
  const [paper, setPaper] = useState<number>();
  const [phase, setPhase] = useState(-1);
  const [run, setRun] = useState(0);
  const [opened, setOpened] = useState(false);
  const [active, setActive] = useState(false);
  const play = useRef<gsap.core.Timeline>();
  const ambient = useRef<gsap.core.Timeline>();
  const item = examples[subject];
  const busy = phase >= 0 && phase < 4;
  useLastEmber(root, ambient, setActive);
  function cancel() {
    setRun(0);
    setPhase(-1);
  }
  function explore(side: number, index?: number) {
    cancel();
    setMode(side);
    setPaper(index);
    notes.current!.open = true;
  }
  function investigate() {
    if (busy) return;
    setPaper(undefined);
    setMode(-1);
    notes.current!.open = false;
    setPhase(0);
    setRun((n) => n + 1);
  }
  function reset() {
    cancel();
    setPaper(undefined);
    setMode(-1);
    notes.current!.open = false;
  }
  useLayoutEffect(() => {
    if (still) return;
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true, repeat: -1 });
      ambient.current = tl;
      gsap.utils
        .toArray<SVGPathElement>('.life-signal', root.current)
        .forEach((path, i) => {
          tl.fromTo(
            path,
            { strokeDashoffset: gsap.utils.random(0.05, 0.88) },
            {
              strokeDashoffset: '-=1',
              duration: 20 / (3 + i),
              repeat: 2 + i,
              ease: 'none',
            },
            0,
          );
        });
      tl.to(
        '.pool-glint',
        {
          opacity: 0.38,
          duration: 2.5,
          repeat: 7,
          yoyo: true,
          ease: 'sine.inOut',
        },
        0,
      );
    }, root);
    return () => {
      ctx.revert();
      ambient.current = undefined;
    };
  }, [still]);
  useLayoutEffect(() => {
    if (!run) return;
    if (still) {
      setPhase(4);
      setRun(0);
      return;
    }
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ paused: true });
      play.current = tl;
      [1.1, 2.45, 3.95, 5.7].forEach((t, i) =>
        tl.call(() => setPhase(i + 1), [], t),
      );
      tl.fromTo(
        '.paper-light',
        { opacity: 0 },
        { opacity: 0.54, duration: 0.39, yoyo: true, repeat: 1, stagger: 0.22 },
        0,
      )
        .fromTo(
          '.scan-evidence',
          { xPercent: -100, opacity: 0 },
          { xPercent: 100, opacity: 0.38, duration: 1.2 },
          0,
        )
        .to('.scan-evidence', { opacity: 0, duration: 0.45 }, 1.2)
        .fromTo(
          '.life-match',
          { strokeDashoffset: 1, opacity: 0 },
          {
            strokeDashoffset: subject === 2 ? 0.38 : 0,
            opacity: 0.72,
            duration: 1.5,
            stagger: 0.13,
          },
          2.25,
        )
        .to('.life-match', { opacity: 0, duration: 1 }, 4.58)
        .fromTo(
          '.reason-pulse',
          { scale: 0.55, opacity: 0 },
          { scale: 1.6, opacity: 0.86, duration: 1.1 },
          3.82,
        )
        .to('.reason-pulse', { scale: 2.4, opacity: 0, duration: 1.05 }, 4.92);
    }, root);
    return () => {
      ctx.revert();
      play.current = undefined;
    };
  }, [run, still, subject]);
  useLayoutEffect(() => {
    ambient.current?.paused(!active);
    play.current?.paused(!active);
  }, [active, run, still]);
  const reading = mode < 0 ? 0 : mode;
  const entries = [item.demand, item.manual, item.history, item.risk];
  return (
    <div
      className="dossier"
      ref={root}
      data-active={active}
      data-phase={phase}
      data-bias={phase === 4 ? subject : mode}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && opened) {
          notes.current!.open = false;
          notes
            .current!.querySelector('summary')!
            .focus({ preventScroll: true });
        }
      }}
    >
      <div className="case-art">
        <Plate name="06-evidence" />
        <i className="scan-evidence" />
      </div>
      <div className="streams-exit">
        <Evidence
          previews={previews}
          mode={mode}
          open={explore}
          run={investigate}
          busy={busy}
        />
      </div>
      <div className="case-copy">
        <header>
          <h2 id="re-exist-title" aria-label="RE:EXIST">
            RE<span>:</span>EXIST
          </h2>
          <p>{project.line}</p>
          <div className="case-actions">
            <button onClick={investigate} aria-disabled={busy}>
              {busy
                ? stages[phase]
                : phase === 4
                  ? 'Replay'
                  : 'Run Investigation'}{' '}
              <span aria-hidden>&#8599;</span>
            </button>
            {phase >= 0 && <button onClick={reset}>Reset</button>}
            <details
              ref={notes}
              onToggle={(e) => {
                setOpened(e.currentTarget.open);
                if (!e.currentTarget.open) {
                  setPaper(undefined);
                  setMode(-1);
                }
              }}
            >
              <summary>Explore</summary>
              <section className="evidence-panel">
                <div className="case-options">
                  <select
                    aria-label="Illustrative investigation"
                    value={subject}
                    onChange={(e) => {
                      cancel();
                      setSubject(Number(e.target.value));
                      setPaper(undefined);
                    }}
                  >
                    {examples.map((example, i) => (
                      <option key={i} value={i}>
                        {example.subject}
                      </option>
                    ))}
                  </select>
                  <button aria-pressed={mode === 2} onClick={() => explore(2)}>
                    Compare
                  </button>
                  <button
                    aria-label="Close evidence"
                    onClick={() => {
                      notes.current!.open = false;
                      notes
                        .current!.querySelector('summary')!
                        .focus({ preventScroll: true });
                    }}
                  >
                    &#215;
                  </button>
                </div>
                <div role="status">
                  <small>
                    Illustrative &middot;{' '}
                    {paper !== undefined
                      ? previews[paper]
                      : ['Demand', 'Dormant project', 'Revival decision'][
                          reading
                        ]}
                  </small>
                  {paper !== undefined
                    ? entries[paper]
                    : reading === 2
                      ? (subject === 2
                          ? 'Inconclusive. '
                          : item.decision + '. ') +
                        item.why +
                        ' ' +
                        item.next
                      : reading === 0
                        ? item.demand + ' ' + item.manual
                        : item.history + ' ' + item.risk}
                </div>
                <div className="links">
                  {Object.entries(project.links).map(([label, url]) => (
                    <a href={url} key={label}>
                      {label === 'Source' ? 'Read the source' : label} &#8599;
                    </a>
                  ))}
                </div>
                <p>{project.notes}</p>
              </section>
            </details>
          </div>
          {phase >= 0 && !opened && (
            <section className="case-result" role="status">
              <small>Illustrative &middot; {item.subject}</small>
              {busy ? (
                stages[phase] + ' ...'
              ) : (
                <>
                  <strong>{item.decision}</strong> {item.why} {item.unknown}{' '}
                  {item.next}
                </>
              )}
            </section>
          )}
        </header>
      </div>
    </div>
  );
}
