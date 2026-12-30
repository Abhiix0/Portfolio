import { useRef } from 'react';
import { Plate, Maple } from './Plate';
import { useForest } from '@/hooks/useForest';
import './forest.css';

function Lantern({ index }: { index: number }) {
  return (
    <div className={'lantern-halo lamp-' + index}>
      <i />
      {[0, 1, 2].map((n) => (
        <b key={n} />
      ))}
    </div>
  );
}

export function QuoteSection() {
  const track = useRef<HTMLDivElement>(null);
  useForest(track);

  return (
    <div className="forest-track" ref={track}>
      <section className="scene passage">
        <div className="forest-world" aria-hidden>
          <div className="gate-camera">
            <Plate name="03-shrine" />
            <div className="valley">
              <Plate name="03-shrine" />
            </div>
            <div className="gate-distance">
              <Plate name="03-shrine" />
            </div>
            <div className="near-stairs">
              <Plate name="03-shrine" />
            </div>
            <div className="canopy">
              <Plate name="03-shrine" />
            </div>
            <div className="moon-shadow">
              <i />
            </div>
            <div className="forest-fog">
              <i />
              <i />
            </div>
            {[0, 1, 2].map((i) => (
              <Lantern key={i} index={i} />
            ))}
          </div>
          <div className="falling-maples">
            {Array.from({ length: 11 }, (_, i) => (
              <div key={i}>
                <Maple />
              </div>
            ))}
          </div>
          <div className="forest-vignette" />
        </div>
        <div aria-hidden className="crossing">
          {Array.from({ length: 18 }, (_, i) => (
            <Maple key={i} detailed />
          ))}
        </div>
        <i className="last-ember" aria-hidden />
        <a href="#spawn">SELECTED WORK</a>
      </section>
    </div>
  );
}
