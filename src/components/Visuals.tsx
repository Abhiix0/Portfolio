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
