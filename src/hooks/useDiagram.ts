import { useContext, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { Still } from './motion';
export function useDiagram(manual: boolean, replay = 0) {
  const ref = useRef<HTMLDivElement>(null);
  const still = useContext(Still);
  useLayoutEffect(() => {
    if (still || manual) return;
    const node = ref.current!;
    const context = gsap.context(() => {
      const timeline = gsap.timeline(
        replay
          ? {}
          : {
              scrollTrigger: {
                trigger: node,
                start: 'top 96%',
                end: 'center 58%',
                scrub: true,
              },
            },
      );
      timeline
        .from('.draw', {
          strokeDashoffset: 1,
          duration: 0.65,
          stagger: 0.035,
          ease: 'none',
        })
        .from(
          '.reveal',
          { opacity: 0.12, y: 5, stagger: 0.06, duration: 0.4 },
          '-=.24',
        );
    }, node);
    return () => context.revert();
  }, [manual, replay, still]);
  return ref;
}
