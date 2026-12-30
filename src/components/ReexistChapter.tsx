import { useState } from 'react';
import { useDiagram } from '@/hooks/useDiagram';
import './evidence.css';
const modes = ['Beforelife', 'Afterlife', 'Compare'];
const findings = [
  'Issue threads describe teams exporting logs by hand. A request for offline search suggests an unmet need.',
  'A dormant log indexer supports offline search. Its dependencies are stale and its license is unclear.',
  'The old indexer fits the request, but the license is unclear. Inconclusive — verify reuse rights before planning a revival.',
];
export function ReexistChapter() {
  const [selection, select] = useState<number | null>(null);
  const mode = selection ?? 0;
  const ref = useDiagram(selection !== null);
  return (
    <>
      <small>Illustrative dossier · Offline log search</small>
      <div ref={ref} className="streams" data-mode={mode}>
        <div className="labels">
          <span>
            BEFORELIFE
            <br />
            <strong>Issue threads</strong>
          </span>
          <span>
            AFTERLIFE
            <br />
            <strong>Repository</strong>
          </span>
        </div>
        <svg viewBox="0 0 600 300" aria-hidden>
          {[0, 1].map((side) => (
            <g
              key={side}
              transform={side ? 'translate(600 0) scale(-1 1)' : undefined}
              opacity={mode === 2 || mode === side ? 1 : 0.22}
              color={side ? '#ffb46b' : '#c2a1eb'}
            >
              {Array.from({ length: 11 }, (_, i) => {
                const y = side ? 60 + i * 17 : 9 + i * 27;
                const x = 16 + ((i * 79) % 225);
                const t = x / 300;
                const h = y + (150 - y) * t * t * (3 - 2 * t);
                const size = 5 + (i % 6) * 3;
                return (
                  <g key={i}>
                    <path
                      className="draw"
                      opacity={0.16 + (i % 4) * 0.12}
                      pathLength="1"
                      d={'M0 ' + y + ' C130 ' + y + ' 190 150 300 150'}
                    />
                    <g
                      transform={
                        'translate(' +
                        x +
                        ' ' +
                        h +
                        ') skewY(' +
                        (i % 2 ? 17 : -17) +
                        ')'
                      }
                    >
                      <g className="reveal">
                        <rect
                          width={size}
                          height={size * 1.22}
                          stroke="currentColor"
                          fill="currentColor"
                          fillOpacity=".16"
                        />
                        <path
                          d={'M2 4h' + size * 0.65 + 'm0 4h-' + size * 0.65}
                          stroke="currentColor"
                          opacity=".6"
                        />
                      </g>
                    </g>
                  </g>
                );
              })}
            </g>
          ))}
          <rect
            key={mode}
            className="ember"
            x="289"
            y="135"
            width="22"
            height="30"
            rx="2"
          />
        </svg>
      </div>
      <div className="choices">
        {modes.map((label, i) => (
          <button
            key={label}
            aria-pressed={mode === i}
            onClick={() => select(i)}
          >
            {label}
          </button>
        ))}
      </div>
      <p role="status">
        <strong>
          {['Demand', 'Dormant project', 'Revival decision'][mode]}
        </strong>
        {findings[mode]}
      </p>
    </>
  );
}
