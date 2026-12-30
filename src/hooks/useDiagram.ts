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
                end: 'top 54%',
                scrub: true,
              },
            },
      );
      if (node.classList.contains('terminal')) {
        timeline
          .from('.branches > svg:first-of-type path', {
            strokeDashoffset: 1,
            duration: 0.3,
            ease: 'none',
          })
          .from('.folder', { opacity: 0.7, y: 4, duration: 0.18 }, '-=.08')
          .from('.branches > svg:last-of-type path', {
            strokeDashoffset: 1,
            duration: 0.3,
            stagger: 0.035,
            ease: 'none',
          })
          .from(
            '.branches span',
            { opacity: 0.72, y: 4, stagger: 0.05, duration: 0.18 },
            '-=.14',
          )
          .from('.transcript', { opacity: 0.75, duration: 0.16 });
      } else if (node.classList.contains('streams')) {
        timeline
          .from('.draw', { strokeDashoffset: 1, duration: 0.76, ease: 'none' })
          .from(
            '.reveal',
            { opacity: 0, stagger: 0.012, duration: 0.38 },
            0.15,
          );
      } else {
        timeline.from('.draw', {
          strokeDashoffset: 1,
          duration: 0.48,
          stagger: 0.16,
          ease: 'none',
        });
      }
    }, node);
    return () => context.revert();
  }, [manual, replay, still]);
  return ref;
}
