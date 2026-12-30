import { useContext, useLayoutEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { Still } from '@/hooks/motion';
import { projects } from '@/data/projects';
import { Maple, Plate } from './Plate';
import { useEvidenceTransition } from '@/hooks/useEvidenceTransition';
import './havoc.css';

const scenarios = ['Network Timeout', 'Worker Crash', 'Dependency Failure'];
const names = ['System', 'Core', 'Engine', 'Worker'];
const roles = [
  'Routes work to Core, Engine and Worker',
  'Provides shared application data',
  'Processes incoming requests',
  'Runs background jobs',
];
const consequences = [
  'Upstream requests can fail',
  'Data can become unavailable',
  'Processing can stall',
  'Jobs can be interrupted',
];
const policies = ['Fragile', 'Resilient'];
const routes = [
  'M300 84 V140 H100 Q90 140 90 150 V194',
  'M300 84 V194',
  'M300 84 V140 H500 Q510 140 510 150 V194',
];
const phases = ['Init', 'Run', 'Fault', 'Recover'];
const project = projects[1];

function Workspace() {
  return (
    <>
      <Plate name="05-study" />
      <div className="workspace" aria-hidden>
        <svg className="desk" viewBox="0 0 600 338" preserveAspectRatio="none">
          <path className="screens" d="M0 0H330V136L0 65Z" />
          <g className="steam" transform="translate(226 240)">
            <path d="M0 0c-14 -15 12 -21 0 -42" />
            <path d="M9 0c10 -20 -11 -28 2 -49" />
          </g>
          <path
            className="crack"
            pathLength="1"
            d="M307 299L341 305 359 311 357 314 364 318 372 316 392 318 404 316 409 320 445 322 451 317 476 310 474 307 501 300 541 305 584 290"
          />
        </svg>
        <svg
          className="pocket"
          viewBox="0 0 190 338"
          preserveAspectRatio="none"
        >
          <path className="screens" d="M0 0H111V52L0 27Z" />
          <g className="steam" transform="translate(95 284)">
            <path d="M0 0c-6 -5 5 -10 0 -18" />
          </g>
          <path
            className="crack"
            pathLength="1"
            d="M122 313L133 319 138 324 150 322 160 325 162 319 171 314 169 312 182 314 190 309"
          />
        </svg>
        <div className="fracture" />
        <div className="drift">
          <Maple />
          <Maple />
        </div>
      </div>
    </>
  );
}

type Setup = { fault: number; policy: number; target: number; leak: boolean };
const initial: Setup = { fault: 1, policy: 0, target: 3, leak: false };
function outcome(s: Setup) {
  return (
    scenarios[s.fault] +
    ' / ' +
    names[s.target] +
    ' / ' +
    policies[s.policy] +
    ' \u00b7 Workload ' +
    (s.policy ? 'passed' : 'failed') +
    ' \u00b7 Recovery successful \u00b7 Cleanup ' +
    (s.leak ? 'failed' : 'verified')
  );
}
function explanation(s: Setup, phase: number) {
  const who = names[s.target];
  const cause = [
    who + ' timed out. Requests queued.',
    'Worker crashed. Job interrupted.',
    who + ' unavailable. Calls rejected.',
  ][s.fault];
  const impact = s.policy
    ? [
        'Deadline reached. Serving cached data.',
        'Standby worker accepted the job.',
        'Circuit open. Replica serving requests.',
      ]
    : [
        'Deadline exceeded. Request failed.',
        'No standby. Job lost.',
        'Failure reached System. Request failed.',
      ];
  return [
    'Initializing healthy services.',
    'Requests flowing.',
    cause,
    impact[s.fault],
    [
      'Connection restored.',
      'Worker restarted.',
      'Dependency online. Circuit closed.',
    ][s.fault],
  ][phase];
}

export function HavocChapter() {
  const ref = useRef<HTMLDivElement>(null);
  const still = useContext(Still);
  const [setup, setSetup] = useState(initial);
  const [phase, setPhase] = useState(-1);
  const [run, setRun] = useState(0);
  const [prior, setPrior] = useState<Setup>();
  const [hover, setHover] = useState<number | null>(null);
  const [focus, setFocus] = useState<number | null>(null);
  const [active, setActive] = useState(false);
  useEvidenceTransition(ref);
  const { fault, target, policy, leak } = setup;
  const preview = phase === -1;
  const busy = phase >= 0 && phase < 5;
  const broken = phase === 2 || phase === 3;
  const cascade = phase === 3 && !policy;
  const selected = hover ?? focus;
  const eligible = (i: number) =>
    i > 0 && (fault === 1 ? i === 3 : fault === 2 ? i !== 3 : true);
  const failed = (i: number) =>
    preview
      ? i === 3
      : broken && (i === target || (cascade && (i === 0 || fault === 2)));
  const health = (i: number) =>
    failed(i)
      ? preview
        ? 'Failed preview'
        : i === target
          ? 'Offline'
          : 'Degraded'
      : 'Healthy';
  function configure(next: Partial<Setup>) {
    if (phase === 5) setPrior(setup);
    setRun(0);
    setPhase(-2);
    setSetup({ ...setup, ...next });
  }
  function inject() {
    if (phase === 5) setPrior(setup);
    setPhase(0);
    setRun((n) => n + 1);
  }
  useLayoutEffect(() => {
    const el = ref.current!;
    const chapter = el.closest('#havoc')!;
    let previous: boolean | undefined;
    const sync = () => {
      const y = chapter.getBoundingClientRect().top;
      const visible =
        !document.hidden && Math.abs(y) < innerHeight * (y > 0 ? 0.12 : 0.22);
      if (previous !== visible) {
        previous = visible;
        setActive(visible);
      }
    };
    sync();
    window.addEventListener('scroll', sync, { passive: true });
    window.addEventListener('resize', sync);
    document.addEventListener('visibilitychange', sync);
    return () => {
      window.removeEventListener('scroll', sync);
      window.removeEventListener('resize', sync);
      document.removeEventListener('visibilitychange', sync);
    };
  }, []);
  const playback = useRef<gsap.core.Timeline>();
  useLayoutEffect(() => {
    if (!run) return;
    if (still) {
      setPhase(5);
      setRun(0);
      return;
    }
    const context = gsap.context(() => {
      const tl = gsap.timeline({ paused: true });
      playback.current = tl;
      [0.65, 2.1, 3.05, 4.65, 6].forEach((time, i) =>
        tl.call(() => setPhase(i + 1), [], time),
      );
      tl.fromTo(
        '.packet',
        { strokeDashoffset: 0 },
        { strokeDashoffset: -1, duration: 0.74, repeat: 1, ease: 'none' },
        0.35,
      )
        .to(
          '.packet',
          {
            strokeDashoffset: -2,
            duration: fault === 0 ? 1.85 : 0.8,
            ease: fault === 0 ? 'power3.out' : 'none',
          },
          1.85,
        )
        .fromTo(
          '.crack',
          { strokeDashoffset: 1, opacity: 0 },
          { strokeDashoffset: 0, opacity: 0.88, duration: 1.15 },
          2.1,
        )
        .to('.crack', { opacity: 0, duration: 1.3 }, 4.55)
        .fromTo(
          '.drift',
          { x: 0 },
          { x: 35, duration: 1.2, yoyo: true, repeat: 1 },
          2.15,
        )
        .fromTo(
          '.shock',
          { x: 0 },
          { x: 1.5, duration: 0.1, repeat: 1, yoyo: true },
          2.18,
        )
        .fromTo(
          '.packet',
          { strokeDashoffset: 0 },
          { strokeDashoffset: -1, duration: 0.85, stagger: 0.08 },
          4.75,
        );
      if (policy)
        tl.fromTo(
          '.detour',
          { strokeDashoffset: 0 },
          { strokeDashoffset: -1, duration: 0.72, repeat: 1, ease: 'none' },
          3.06,
        );
    }, ref);
    return () => {
      context.revert();
      playback.current = undefined;
    };
  }, [run, fault, policy, still]);
  useLayoutEffect(() => {
    playback.current?.paused(!active);
  }, [active, run, still]);
  const accent = preview ? 3 : target;
  return (
    <div
      ref={ref}
      className="resilience"
      data-phase={phase}
      data-scenario={fault}
      data-active={active}
      data-broken={broken}
      data-still={still}
    >
      <div className="room">
        <Workspace />
      </div>
      <div className="havoc-intro">
        <header>
          <h2 id="havoc-title" aria-label="HAVOC">
            <span className="shock">{project.title}</span>
          </h2>
          <p className="motto">{project.line}</p>
          <p>Rust &middot; Tauri &middot; Docker</p>
          <div className="run-controls">
            <div className="settings">
              <select
                aria-label="Failure scenario"
                value={fault}
                disabled={busy}
                onChange={(e) => {
                  const f = Number(e.target.value);
                  configure({ fault: f, target: [2, 3, 1][f] });
                }}
              >
                {scenarios.map((s, i) => (
                  <option key={s} value={i}>
                    {s}
                  </option>
                ))}
              </select>
              {policies.map((p, i) => (
                <button
                  key={p}
                  aria-pressed={i === policy}
                  disabled={busy}
                  onClick={() => configure({ policy: i })}
                >
                  {p}
                </button>
              ))}
            </div>
            <div className="actions">
              <button className="inject" disabled={busy} onClick={inject}>
                {phase === 5 ? 'Replay' : busy ? 'Running' : 'Inject Failure'}
              </button>
              <button
                onClick={() => {
                  setRun(0);
                  setSetup(initial);
                  setPhase(-2);
                  setPrior(undefined);
                }}
              >
                Reset
              </button>
              <details>
                <summary>Notes</summary>
                <div className="lab-notes">
                  <label>
                    <input
                      type="checkbox"
                      checked={leak}
                      disabled={busy}
                      onChange={(e) => configure({ leak: e.target.checked })}
                    />{' '}
                    Simulate cleanup failure
                  </label>
                  <p>{project.purpose}</p>
                  <p>{project.decision}</p>
                  <p>{project.notes}</p>
                  <div className="links">
                    {Object.entries(project.links).map(([key, url]) => (
                      <a href={url} key={key}>
                        {key === 'Source' ? 'Read the source' : key}
                      </a>
                    ))}
                    <a href="#re-exist">Next &middot; RE:EXIST</a>
                  </div>
                </div>
              </details>
            </div>
          </div>
        </header>
      </div>
      <div className="network">
        <svg
          className="fault"
          viewBox="0 0 600 420"
          role="group"
          aria-label="Simulation dependencies"
        >
          <g stroke="currentColor" strokeWidth="1.6" fill="none">
            {routes.map((d, j) => (
              <g
                key={d}
                className="route"
                data-dim={!!selected && selected !== j + 1}
                data-related={selected === 0 || selected === j + 1}
                data-cut={broken && target === j + 1}
                data-spread={cascade}
              >
                <path
                  className="wire"
                  strokeDasharray="1"
                  pathLength="1"
                  d={d}
                />
                <path className="packet" pathLength="1" d={d} />
              </g>
            ))}
            <path
              className="detour"
              pathLength="1"
              d={
                target === 2
                  ? 'M300 84 Q140 76 120 194'
                  : target === 1
                    ? 'M300 84 Q180 85 180 173 L220 229'
                    : 'M300 84 Q420 85 420 173 L380 229'
              }
              data-reroute={phase === 3 && !!policy}
            />
            <g className="queue">
              {fault === 0 &&
                broken &&
                [0, 1, 2].map((i) => (
                  <circle
                    key={i}
                    className="queued"
                    style={{ animationDelay: i * 0.18 + 's' }}
                    cx="300"
                    cy={98 + i * 13}
                    r="4"
                    fill="#ffb972"
                  />
                ))}
            </g>
            <path className="phase-mark" d="M12 345H588" opacity=".5" />
          </g>
          {names.map((name, i) => {
            const choose = () => {
              if (!busy && eligible(i)) configure({ target: i });
            };
            return (
              <g
                key={name}
                className={'component ' + (i === 3 ? 'worker' : '')}
                data-target={i === accent}
                data-failed={failed(i)}
                data-lit={selected === i}
                role="button"
                tabIndex={0}
                aria-label={name + ', ' + health(i)}
                aria-disabled={busy || !eligible(i)}
                aria-pressed={i === target && !preview}
                transform={
                  'translate(' +
                  (i ? 90 + (i - 1) * 210 : 300) +
                  ' ' +
                  (i ? 229 : 49) +
                  ')'
                }
                onPointerEnter={(e) => {
                  if (e.pointerType === 'mouse') setHover(i);
                }}
                onPointerLeave={() => setHover(null)}
                onFocus={() => setFocus(i)}
                onBlur={() => setFocus(null)}
                onClick={(e) => {
                  e.currentTarget.focus({ preventScroll: true });
                  choose();
                }}
                onKeyDown={(e) => {
                  if (e.key === ' ' || e.key === 'Enter') {
                    e.preventDefault();
                    choose();
                  }
                }}
              >
                <rect
                  x="-80"
                  y="-35"
                  width="160"
                  height="70"
                  rx="7"
                  fill="#0b0a0aaa"
                  stroke="currentColor"
                  strokeWidth="2"
                />
                <text y="8">
                  {name}
                  {failed(i) ? ' \u00d7' : i ? ' \u2713' : ''}
                </text>
              </g>
            );
          })}
          {phases.map((name, i) => (
            <g
              key={name}
              className="phase-mark"
              data-current={
                i === (preview ? 2 : phase === 3 ? 2 : phase >= 4 ? 3 : phase)
              }
              transform={'translate(' + (74 + i * 151) + ' 345)'}
            >
              <circle r="7" fill="#111" stroke="currentColor" strokeWidth="3" />
              <text y="42" fontSize="18">
                {name}
              </text>
            </g>
          ))}
        </svg>
        <div className="readout">
          <div className="feedback">
            <div role="status">
              {preview ? (
                'Simulation preview \u00b7 Worker offline'
              ) : phase === 5 ? (
                <>
                  {'Simulation \u00b7 ' + outcome(setup)}
                  {leak && (
                    <div>
                      A test container remains after teardown, even if requests
                      passed.
                    </div>
                  )}
                </>
              ) : phase === -2 ? (
                'Simulation ready \u00b7 ' + names[target]
              ) : (
                explanation(setup, phase)
              )}
              {prior && (
                <div className="prior">Previous &middot; {outcome(prior)}</div>
              )}
            </div>
            {selected !== null && (
              <div className="node-tip">
                {names[selected]} &middot; {health(selected)}. {roles[selected]}
                . {selected ? 'Used by System. ' : ''}
                {consequences[selected]}.
              </div>
            )}
          </div>
        </div>
      </div>
      <svg className="rediscovery" aria-hidden>
        <path pathLength="1" />
        <path pathLength="1" />
        {names.map((n) => (
          <g key={n}>
            <path d="M-13 -18H5L13 -10V18H-13ZM5 -18V-10H13M-7 -3H7M-7 3H7M-7 9H2" />
          </g>
        ))}
        <circle r="10" />
      </svg>
    </div>
  );
}
