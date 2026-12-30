import { useEffect, useState } from 'react';

// Thousandths of each uncropped illustration, measured at the painted documents.
const desktop = [
  [419, 298, 'M0 108 C490 242 510 504 667 511'],
  [478, 760, 'M0 816 C625 808 455 574 667 511'],
  [839, 312, 'M1000 208 C784 272 777 510 667 511'],
  [854, 707, 'M1000 826 C813 679 766 512 667 511'],
] as const;
// In near-square landscape windows the cover crop removes the outer papers.
const cropped = [
  desktop[0],
  desktop[1],
  [782, 367, desktop[2][2]],
  [762, 628, desktop[3][2]],
] as const;
const portrait = [
  [295, 568, 'M0 475 C399 567 321 651 514 663'],
  [301, 795, 'M0 810 C439 800 319 699 514 663'],
  [744, 562, 'M1000 505 C677 554 650 661 514 663'],
  [764, 772, 'M1000 835 C720 745 641 663 514 663'],
] as const;

type Props = {
  previews: string[];
  open: (side: number, index?: number) => void;
  run: () => void;
  mode: number;
  busy: boolean;
};
function selectDocuments() {
  return matchMedia('(max-aspect-ratio:1/1)').matches
    ? portrait
    : matchMedia('(max-aspect-ratio: 7/5)').matches
      ? cropped
      : desktop;
}
export function Evidence({ previews, open, run, mode, busy }: Props) {
  const [docs, setDocs] = useState(selectDocuments);
  const mobile = docs === portrait;
  const [hover, setHover] = useState<number | null>(null);
  const [focus, setFocus] = useState<number | null>(null);
  const highlighted = hover ?? focus;
  useEffect(() => {
    const change = () => setDocs(selectDocuments());
    window.addEventListener('resize', change);
    return () => window.removeEventListener('resize', change);
  }, []);
  const center = mobile ? '514 663' : '667 511';
  const interest = (i: number) => ({
    onPointerEnter: () => setHover(i),
    onPointerLeave: () => setHover(null),
    onFocus: () => setFocus(i),
    onBlur: () => setFocus(null),
  });
  return (
    <>
      <div
        className="evidence-entry"
        data-highlight={
          highlighted === null
            ? ''
            : highlighted === 6
              ? 'core'
              : highlighted >= 4
                ? highlighted - 4
                : Math.floor(highlighted / 2)
        }
      >
        <div className="trails streams">
          <svg
            viewBox="0 0 1000 1000"
            preserveAspectRatio="none"
            fill="none"
            aria-hidden
          >
            {[0, 1].map((side) => (
              <g key={side} className={'life-stream side-' + side}>
                {docs.slice(side * 2, side * 2 + 2).map(([x, y, d], i) => (
                  <g key={i}>
                    <path className="life-line" pathLength="1" d={d} />
                    <path className="life-signal" pathLength="1" d={d} />
                    <path className="focus-current" pathLength="1" d={d} />
                    <g className="simulation-ink">
                      <path className="life-match" pathLength="1" d={d} />
                      <ellipse
                        cx={x}
                        cy={y}
                        rx="30"
                        ry={mobile ? 24 : 52}
                        className="paper-light"
                      />
                    </g>
                    <path
                      className="life-shard"
                      pathLength="1"
                      d={
                        'M' +
                        x +
                        ' ' +
                        y +
                        ' Q' +
                        (mobile ? 514 : 667) +
                        ' ' +
                        y +
                        ' ' +
                        center
                      }
                    />
                    <path
                      d={d}
                      className="life-hit"
                      stroke="transparent"
                      strokeWidth={mobile ? 42 : 48}
                      onPointerEnter={() => setHover(4 + side)}
                      onPointerLeave={() => setHover(null)}
                      onClick={() => open(side)}
                    />
                  </g>
                ))}
              </g>
            ))}
          </svg>
          <div className="glint-exit">
            <div className="pool-glint" />
          </div>
          {docs.map(([x, y], i) => (
            <button
              key={i}
              type="button"
              className={'paper side-' + Math.floor(i / 2)}
              style={{ left: x / 10 + '%', top: y / 10 + '%' }}
              aria-label={previews[i]}
              {...interest(i)}
              onPointerMove={(e) => {
                if (e.pointerType !== 'mouse') return;
                const width = e.currentTarget.clientWidth;
                e.currentTarget.style.setProperty(
                  '--tilt',
                  (e.nativeEvent.offsetX / width - 0.5) * 8 + 'deg',
                );
              }}
              onClick={() => open(Math.floor(i / 2), i)}
            >
              <span>{previews[i]}</span>
            </button>
          ))}
          <button
            className="reasoning"
            aria-label="Run investigation from core"
            aria-disabled={busy}
            {...interest(6)}
            onClick={run}
          >
            <i className="arrival-glow" />
            <i className="reason-pulse" />
            <i className="orbit" />
          </button>
        </div>
      </div>
      <div className="life-labels">
        {['Beforelife', 'Afterlife'].map((name, i) => (
          <button
            key={name}
            {...interest(i + 4)}
            aria-pressed={mode === i}
            onClick={() => open(i)}
          >
            {name}
          </button>
        ))}
      </div>
    </>
  );
}
