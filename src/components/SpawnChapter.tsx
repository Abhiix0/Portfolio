import { useState } from 'react';
import { Folder, FileCode, Copy, RotateCcw } from 'lucide-react';
import { useDiagram } from '@/hooks/useDiagram';
import './spawn.css';
const previews = [
  [
    'Create',
    'create',
    'Backend API → app/main.py + tests/test_health.py',
    'Next: inspect the generated project.',
  ],
  [
    'Inspect',
    'inspect .',
    'FastAPI entry point → app/main.py',
    'Read-only · follow the route imports.',
  ],
  [
    'Onboard',
    'onboard .',
    'Start with app/api/routes/health.py',
    'Next: read tests/test_health.py.',
  ],
  [
    'Diagnose',
    'diagnose .',
    'Missing .env · example available',
    'Review .env.example before configuring locally.',
  ],
  [
    'Doctor',
    'doctor .',
    'Health check → tests/test_health.py found',
    'Report only · fixes require --fix.',
  ],
];
const files = [
  'main.py',
  'api/routes/health.py',
  '.env.example',
  'test_health.py',
];
export function SpawnChapter() {
  const [choice, setChoice] = useState<number | null>(null);
  const [copy, setCopy] = useState('');
  const [run, setRun] = useState(0);
  const [, command, result, next] = previews[choice ?? 0];
  const ref = useDiagram(choice !== null, run);
  async function install() {
    try {
      await navigator.clipboard.writeText('pip install spawnio');
      setCopy('Copied');
    } catch {
      setCopy('Copy unavailable — select the command instead.');
    }
  }
  return (
    <>
      <div className="terminal" ref={ref}>
        <div className="titlebar">
          <i /> ~/projects/api · Example
        </div>
        <pre aria-live="polite">
          <b>› spawn {command}</b>
        </pre>
        <div
          className="branches"
          role="img"
          aria-label="Backend API project with app/main.py, app/api/routes/health.py, .env.example and tests/test_health.py"
        >
          <div className="root-folder">
            <Folder /> api
          </div>
          <svg aria-hidden viewBox="0 0 400 56" preserveAspectRatio="none">
            {[100, 250, 350].map((x) => (
              <path
                key={x}
                className="draw"
                pathLength="1"
                d={'M200 0 C200 36 ' + x + ' 18 ' + x + ' 56'}
              />
            ))}
          </svg>
          <div className="folder reveal">
            <Folder />
            app
          </div>
          <div className="folder reveal">
            {choice === 3 ? 'Missing .env' : 'config'}
          </div>
          <div className="folder reveal">
            <Folder />
            tests
          </div>
          <svg aria-hidden viewBox="0 0 400 44" preserveAspectRatio="none">
            {[50, 150, 250, 350].map((x) => (
              <path
                key={x}
                className="draw"
                pathLength="1"
                d={x < 200 ? 'M100 0 Q100 20 ' + x + ' 44' : 'M' + x + ' 0v44'}
              />
            ))}
          </svg>
          {files.map((file, i) => (
            <span
              key={file}
              className="reveal"
              data-lit={choice === null || choice === 0 || choice === i + 1}
            >
              <FileCode />
              {file}
            </span>
          ))}
        </div>
        <pre className="transcript" aria-live="polite" aria-atomic="true">
          <span key={command}>
            {result}
            <br />
            {next}
          </span>
        </pre>
      </div>
      <div className="choices">
        {previews.map(([label], i) => (
          <button
            key={label}
            aria-pressed={(choice ?? 0) === i}
            onClick={() => setChoice(i)}
          >
            {label}
          </button>
        ))}
        <button
          onClick={() => {
            setChoice(null);
            setRun(run + 1);
          }}
        >
          <RotateCcw size={16} /> Replay
        </button>
      </div>
      <div className="install">
        <code>pip install spawnio</code>
        <button onClick={install}>
          <Copy size={16} />
          Copy
        </button>
        <span role="status">{copy}</span>
      </div>
    </>
  );
}
