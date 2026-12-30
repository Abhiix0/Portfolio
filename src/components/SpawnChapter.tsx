import {
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { Copy, Check } from 'lucide-react';
import gsap from 'gsap';
import { Still } from '@/hooks/motion';
import { projects } from '@/data/projects';
import './spawn.css';

const commands = [
  'Create',
  'Inspect',
  'Diagnose',
  'Doctor',
  'Onboard',
] as const;
type Command = (typeof commands)[number];

// Coordinates in the original 640 x 320 terminal illustration.
const directories = [
  [320, 48, -1, 'api', 'Project root', 'pyproject.toml', 'README.md'],
  [148, 155, 0, 'app', 'Application entry point', 'main.py', '__init__.py'],
  [275, 166, 0, 'config', 'Local settings', '.env.example'],
  [427, 169, 0, 'tests', 'Service checks', 'test_health.py'],
  [524, 141, 0, 'docs', 'Developer guides', 'index.md'],
  [64, 251, 1, 'api/routes', 'HTTP endpoints', 'health.py'],
  [220, 252, 1, 'services', 'Application logic', 'health.py'],
  [375, 266, 3, 'unit', 'Isolated checks', 'test_service.py'],
  [507, 259, 3, 'integration', 'API checks', 'test_api.py'],
  [588, 227, 4, 'guides', 'Setup instructions', 'setup.md'],
] as const;

const tour = [
  [1, 'Start in app/main.py to see how FastAPI is initialized.'],
  [5, 'Follow app/api/routes/health.py to the health endpoint.'],
  [3, 'Read tests/test_health.py for the expected response.'],
] as const;

const messages = {
  Create: 'Example API created · app/main.py + tests/test_health.py',
  Inspect:
    'Backend API · app/main.py → api/routes/health.py → tests/test_health.py',
  Diagnose: 'Missing .env · .env.example is available.',
  Doctor:
    'Suggested · Review .env.example and create a local .env. No changes applied.',
  Onboard: tour[0][1],
};

export function SpawnIntro() {
  const { links, purpose, notes, decision } = projects[0];
  const [copy, setCopy] = useState('');
  const timer = useRef<number>();
  const request = useRef(0);
  useEffect(
    () => () => {
      request.current++;
      clearTimeout(timer.current);
    },
    [],
  );
  async function install() {
    const id = ++request.current;
    clearTimeout(timer.current);
    try {
      await navigator.clipboard.writeText('pip install spawnio');
      if (id !== request.current) return;
      setCopy('Copied');
      timer.current = window.setTimeout(() => setCopy(''), 2000);
    } catch {
      if (id === request.current)
        setCopy('Copy unavailable — select the command.');
    }
  }
  return (
    <div className="spawn-meta">
      <div className="spawn-install" data-copied={copy === 'Copied'}>
        <code>pip install spawnio</code>
        <button onClick={install} aria-label="Copy installation command">
          {copy === 'Copied' ? <Check size={16} /> : <Copy size={16} />}
        </button>
        <span role="status">{copy}</span>
      </div>
      <details className="spawn-disclosure">
        <summary>Engineering notes</summary>
        <div className="chapter spawn-notes">
          <p>{purpose}</p>
          <p>{decision}</p>
          <p>{notes}</p>
          <div className="links">
            <a href={links.Source}>Read the source ↗</a>
          </div>
        </div>
      </details>
      <div className="repos">
        <a href={links.Source}>GitHub ↗</a>
        <a href={links.PyPI}>PyPI ↗</a>
        <a href={links.Documentation}>Docs ↗</a>
        <a href={links.Website} aria-label="Open the interactive Spawn website">
          Spawn ↗
        </a>
      </div>
    </div>
  );
}

function filesPath(index: number, count: number) {
  const x = count === 1 ? 0 : index ? 15 : -15;
  return (
    <g key={index} className="spawn-file">
      <path d={`M0 14 V19 Q0 22 ${x} 22 V26`} strokeWidth="1.4" />
      <path
        transform={`translate(${x} 26)`}
        d="M-5 0H1L5 4V13H-5ZM1 0V4H5"
        strokeWidth="1.5"
      />
    </g>
  );
}

export function SpawnChapter() {
  const root = useRef<HTMLDivElement>(null);
  const still = useContext(Still);
  const [choice, setChoice] = useState<Command>('Create');
  const [run, setRun] = useState(0);
  const [step, setStep] = useState(0);
  const [fixed, setFixed] = useState(false);
  const [expanded, setExpanded] = useState<number[]>([]);
  const [hover, setHover] = useState<number | null>(null);
  const [focus, setFocus] = useState<number | null>(null);
  const selected = hover ?? focus;
  const path = new Set<number>();
  for (let i = selected ?? -1; i >= 0; i = directories[i][2]) path.add(i);
  const issue = choice === 'Diagnose' || choice === 'Doctor';
  const lit = (i: number) =>
    choice === 'Inspect'
      ? [0, 1, 5, 3].includes(i)
      : choice === 'Onboard'
        ? i === tour[step][0]
        : issue
          ? i === 2
          : [0, 5, 7].includes(i);

  function select(command: Command) {
    setStep(0);
    setFixed(false);
    setChoice(command);
    setRun((n) => n + 1);
  }

  useLayoutEffect(() => {
    if (!run || still) return;
    const machine = root.current!;
    const q = gsap.utils.selector(machine);
    const tl = gsap.timeline();
    const context = gsap.context(() => {
      if (choice === 'Create') {
        q('.directory').forEach((node, i) => {
          const start =
            i === 0 ? 0 : i < 5 ? 0.25 + i * 0.09 : 0.86 + (i - 5) * 0.08;
          if (i)
            tl.fromTo(
              node.querySelector('.branch'),
              { strokeDasharray: '0 1' },
              { strokeDasharray: '1 1', duration: 0.38 },
              start,
            );
          tl.from(
            node.querySelector('.glyph'),
            { opacity: 0, duration: 0.24 },
            start + (i ? 0.37 : 0),
          );
        });
        tl.fromTo(
          q('.spawn-file'),
          { opacity: 0 },
          { opacity: 1, duration: 0.35, stagger: 0.055 },
          1.55,
        ).from(q('.spawn-result'), { opacity: 0, duration: 0.3 }, 2.1);
      } else if (choice === 'Onboard') {
        tour.forEach((_, i) => tl.call(() => setStep(i), [], i * 2.3));
      } else {
        tl.fromTo(
          q('.scan'),
          { y: 0, opacity: 0.8 },
          { y: 310, opacity: 0.1, duration: 1.25, ease: 'sine.inOut' },
        ).set(q('.scan'), { opacity: 0 });
        if (choice === 'Inspect') {
          [0, 1, 5, 3].forEach((i, j) =>
            tl.fromTo(
              q('.glyph')[i],
              { opacity: 0.35 },
              { opacity: 1, duration: 0.36 },
              j * 0.29,
            ),
          );
        } else {
          const affected = q('.directory')[2];
          tl.fromTo(
            affected,
            { color: fixed ? '#ffbb6c' : '#dededb' },
            { color: fixed ? '#aef7bf' : '#ffbb6c', duration: 0.68 },
            0.5,
          );
        }
      }
    }, machine);
    let inView = true;
    const sync = () => {
      tl.paused(!inView || document.hidden);
    };
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      sync();
    });
    observer.observe(machine);
    document.addEventListener('visibilitychange', sync);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
      tl.kill();
      context.revert();
    };
  }, [run, choice, still, fixed]);

  const folder = selected === null ? null : directories[selected];
  return (
    <div className="spawn-machine" ref={root} data-manual={run > 0}>
      <div className="consoleArt">
        <div>
          <i />
          <i />
          <i />
          ~/projects/spawn
        </div>
        <p>
          ❯ <em aria-hidden />
          {Array.from('spawn create').map((c, i) => (
            <span key={i}>{c}</span>
          ))}
          {run > 0 && (
            <strong>
              spawn {choice.toLowerCase()}
              {choice === 'Create' ? '' : ' .'}
            </strong>
          )}
          <b aria-hidden>│</b>
        </p>
        <svg
          className="directory-tree"
          viewBox="0 0 640 320"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-label="Example Backend API project"
          role="group"
        >
          {directories.map(([x, y, parent, name, purpose, ...files], i) => {
            const [a, b] = directories[Math.max(parent, 0)];
            const mid = (b + y) / 2;
            const edge = `M${a} ${b + 14} C${a} ${mid} ${x} ${mid} ${x} ${y - 10}`;
            const open = expanded.includes(i);
            const toggle = () =>
              setExpanded((old) =>
                old.includes(i) ? old.filter((n) => n !== i) : [...old, i],
              );
            const contents = fixed && i === 2 ? [...files, '.env'] : files;
            return (
              <g
                key={name}
                className="directory"
                data-index={i}
                data-related={
                  selected === null ? '' : path.has(i) ? 'yes' : 'no'
                }
                data-lit={lit(i)}
                data-issue={issue && !fixed && i === 2}
              >
                {i > 0 && (
                  <g className="flow" strokeDasharray="1">
                    <path className="branch" pathLength="1" d={edge} />
                    {(i === 3 || i === 7) && (
                      <path
                        className={i === 7 ? 'signal' : 'surge'}
                        d={edge}
                        pathLength="1"
                      />
                    )}
                  </g>
                )}
                <g transform={`translate(${x} ${y})`}>
                  <g
                    role="button"
                    tabIndex={0}
                    aria-label={name + ' · ' + purpose}
                    aria-expanded={open}
                    className="glyph"
                    onPointerEnter={(e) => {
                      if (e.pointerType === 'mouse') setHover(i);
                    }}
                    onPointerLeave={() => setHover(null)}
                    onFocus={() => setFocus(i)}
                    onBlur={() => setFocus(null)}
                    onClick={(e) => {
                      e.currentTarget.focus({ preventScroll: true });
                      toggle();
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        if (!e.repeat) toggle();
                      }
                    }}
                  >
                    <rect
                      className="hit"
                      x="-31"
                      y="-25"
                      width="62"
                      height="50"
                      fill="transparent"
                      stroke="none"
                    />
                    <path
                      className="folder"
                      d="M-21 -11Q-21 -15 -17 -15H-6L0 -10H18Q21 -10 21 -7V11Q21 14 18 14H-18Q-21 14 -21 10Z"
                    />
                  </g>
                  <g className="file-row" aria-hidden>
                    <g className="file-contents" data-open={open}>
                      {contents.map((_, j) => filesPath(j, contents.length))}
                    </g>
                  </g>
                </g>
              </g>
            );
          })}
          <path className="scan" d="M26 0H614" stroke="#aef7bf" opacity="0" />
        </svg>
      </div>
      <div className="spawn-tools">
        <div
          className="spawn-commands"
          role="group"
          aria-label="Spawn examples"
        >
          {commands.map((command) => (
            <button
              key={command}
              aria-pressed={choice === command}
              onClick={() => select(command)}
            >
              {command}
            </button>
          ))}
        </div>
        <div className="spawn-result" aria-live="polite" data-choice={choice}>
          {folder ? (
            <span>
              {folder[3]} · {folder[4]} — {folder.slice(5).join(', ')}
              {selected === 2 && fixed && ', .env'}
            </span>
          ) : (
            run > 0 && (
              <>
                {choice === 'Onboard'
                  ? tour[step][1]
                  : fixed
                    ? 'Example repaired · .env added locally to this preview only.'
                    : messages[choice]}
                {choice === 'Doctor' && !fixed && (
                  <button onClick={() => setFixed(true)}>
                    Apply to example
                  </button>
                )}
                {choice === 'Onboard' && (
                  <button onClick={() => setStep((step + 1) % tour.length)}>
                    Next file
                  </button>
                )}
              </>
            )
          )}
        </div>
      </div>
    </div>
  );
}
