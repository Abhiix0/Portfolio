const folders = [
  [320, 48, -1],
  [148, 155, 0],
  [275, 166, 0],
  [427, 169, 0],
  [524, 141, 0],
  [64, 251, 1],
  [220, 252, 1],
  [375, 266, 3],
  [507, 259, 3],
  [588, 227, 4],
];
export function Terminal() {
  return (
    <div
      className="consoleArt"
      role="img"
      aria-label="spawn create builds a repository tree"
    >
      <div>
        <i />
        <i />
        <i />
        ~/projects/spawn
      </div>
      <p>
        ❯{' '}
        <em aria-hidden />
        {Array.from('spawn create').map((c, i) => (
          <span key={i}>{c}</span>
        ))}
        <b>│</b>
      </p>
      <svg
        viewBox="0 0 640 320"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
      >
        {folders.map(([x, y, parent], i) => {
          const [a, b] = folders[parent] ?? [x, y];
          const mid = (b + y) / 2;
          return (
            <g key={i}>
              {i > 0 && (
                <path
                  className="branch"
                  pathLength="1"
                  d={`M${a} ${b + 14} C${a} ${mid} ${x} ${mid} ${x} ${y - 10}`}
                />
              )}
              <path
                className={'folder ' + ([0, 5, 7].includes(i) ? 'mint' : '')}
                transform={`translate(${x} ${y})`}
                d="M-21 -11Q-21 -15 -17 -15H-6L0 -10H18Q21 -10 21 -7V11Q21 14 18 14H-18Q-21 14 -21 10Z"
              />
            </g>
          );
        })}
      </svg>
    </div>
  );
}
export function Fault() {
  return (
    <svg
      className="fault"
      viewBox="0 0 600 420"
      role="img"
      aria-label="Illustration of a worker fault with Core and Engine healthy"
    >
      <g stroke="currentColor" strokeWidth="1.6" fill="none">
        <path
          className="wire"
          pathLength="1"
          d="M300 84V194 M90 194V150Q90 140 100 140H500Q510 140 510 150V194"
        />
        <path d="M12 345H588" opacity=".5" />
      </g>
      {['System', 'Core ✓', 'Engine ✓', 'Worker ×'].map((label, i) => (
        <g
          className={i === 3 ? 'failure' : ''}
          key={label}
          transform={`translate(${i ? 90 + (i - 1) * 210 : 300} ${i ? 229 : 49})`}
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
          <text y="8">{label}</text>
        </g>
      ))}
      {['Init', 'Run', 'Fault', 'Recover'].map((label, i) => (
        <g
          key={label}
          className={i === 2 ? 'failure' : ''}
          transform={`translate(${74 + i * 151} 345)`}
        >
          <circle r="7" fill="#111" stroke="currentColor" strokeWidth="3" />
          <text y="42" fontSize="18">
            {label}
          </text>
        </g>
      ))}
    </svg>
  );
}
export function Evidence() {
  return (
    <div className="trails" aria-hidden>
      <span>BEFORELIFE</span>
      <span>AFTERLIFE</span>
      <svg viewBox="0 0 1000 563">
        <circle className="core" cx="669" cy="289" r="15" fill="#ffdda4" />
      </svg>
      <i />
      <i />
    </div>
  );
}
