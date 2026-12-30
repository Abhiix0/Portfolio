import { useRef, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { useDiagram } from '@/hooks/useDiagram';
import './havoc.css';
const stages = ['Baseline', 'Fault', 'Response', 'Recovery'];
export function HavocChapter() {
  const reset = useRef<HTMLButtonElement>(null);
  const [fallback, setFallback] = useState(false);
  const [step, setStep] = useState(0);
  const [manual, setManual] = useState(false);
  const [previous, setPrevious] = useState('');
  function choosePolicy(next: boolean) {
    if (fallback === next) return;
    if (step > 0) {
      const outcome =
        step === 1
          ? 'waiting'
          : fallback
            ? 'served cached data'
            : 'request failed';
      setPrevious(
        (fallback ? 'Fallback' : 'Fragile') +
          ' · API timeout → ' +
          outcome +
          (step === 3 ? ' → recovered' : ''),
      );
    }
    setFallback(next);
    setStep(0);
    setManual(true);
  }
  const failed = step === 1 || step === 2;
  const app =
    step === 1
      ? 'Waiting'
      : step === 2
        ? fallback
          ? 'Cached result'
          : 'Request failed'
        : 'Live result';
  const ref = useDiagram(manual);
  return (
    <>
      <small>Simulation · Dependency timeout</small>
      <div className="console-actions">
        <div className="choices">
          {['Fragile', 'With fallback'].map((label, i) => (
            <button
              key={label}
              aria-pressed={fallback === !!i}
              onClick={() => {
                choosePolicy(!!i);
              }}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="choices">
          {step < 3 && (
            <button
              onClick={() => {
                setManual(true);
                if (step === 2) reset.current?.focus({ preventScroll: true });
                setStep(step + 1);
              }}
            >
              {['Inject timeout', 'Observe response', 'Recover'][step]} →
            </button>
          )}
          <button
            ref={reset}
            onClick={() => {
              setStep(0);
              setFallback(false);
              setPrevious('');
              setManual(false);
            }}
          >
            <RotateCcw size={16} />
            Reset
          </button>
        </div>
      </div>
      <div className="system" data-step={step} ref={ref}>
        <div className="service">Application · {app}</div>
        <svg viewBox="0 0 400 62" preserveAspectRatio="none" aria-hidden>
          <path
            className="draw"
            pathLength="1"
            d="M200 0 V30 H68 V62 M200 30 H332 V62"
          />
        </svg>
        <div className="nodes reveal">
          <span>Core ✓</span>
          <span className={failed ? 'fault' : ''}>
            API {failed ? '×' : '✓'}
          </span>
        </div>
        <svg
          key={step}
          className="signal"
          viewBox="0 0 400 64"
          preserveAspectRatio="none"
          aria-hidden
        >
          <path
            className="draw"
            pathLength="1"
            d={
              step
                ? 'M0 32 H119 L127 25 L133 55 L140 7 L149 40 L158 32 H400'
                : 'M0 32 H400'
            }
          />
        </svg>
        <div className="phases" aria-label="Run stages">
          {stages.map((label, i) => (
            <span aria-current={step === i ? 'step' : undefined} key={label}>
              {label}
            </span>
          ))}
        </div>
      </div>
      <div role="status" className="log">
        Baseline · API online → live result
        <br />
        {step > 0 && 'Fault · API timeout'}
        {step > 1 && (fallback ? ' → served cached data' : ' → request failed')}
        {step === 3 && (
          <>
            <br />
            Recovery · API online → live result verified
          </>
        )}
        {previous && <div className="prior">Prior run · {previous}</div>}
      </div>
    </>
  );
}
