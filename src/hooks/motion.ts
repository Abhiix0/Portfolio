import { createContext, useContext, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
const timing = {
  line: 0.56,
  interval: 0.115,
  settle: 'power2.out',
  group: 0.38,
};
export const Still = createContext(false);
export function useScene() {
  const root = useRef<HTMLElement>(null);
  const still = useContext(Still);
  useLayoutEffect(() => {
    const node = root.current!;
    let visible = false;
    const update = () =>
      node.classList.toggle('rest', !visible || document.hidden);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      update();
    });
    observer.observe(node);
    document.addEventListener('visibilitychange', update);
    const media = gsap.matchMedia();
    if (!still)
      media.add(
        '(prefers-reduced-motion: no-preference)',
        () => {
          const select = gsap.utils.selector(node);
          const lines = select('.line i');
          if (lines.length)
            gsap
              .timeline()
              .from(lines, {
                yPercent: 103,
                duration: timing.line,
                stagger: timing.interval,
                ease: timing.settle,
              })
              .from('.down', { opacity: 0, y: -4, duration: 0.25 }, 0.8);
          for (const group of select('.skill')) {
            gsap.from(group, {
              opacity: 0.7,
              y: 4,
              duration: timing.group,
              ease: timing.settle,
              scrollTrigger: { trigger: group, start: 'top 95%', once: true },
            });
          }
          const art = select('.push');
          if (art.length)
            gsap.to(art, {
              scale: 1.065,
              ease: 'none',
              scrollTrigger: {
                trigger: node,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            });
        },
        node,
      );
    return () => {
      media.revert();
      observer.disconnect();
      document.removeEventListener('visibilitychange', update);
    };
  }, [still]);
  return root;
}
