import { createContext, useContext, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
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
                duration: 0.57,
                stagger: 0.08,
                ease: 'power3.out',
              });
          const groups = select('.skill');
          if (groups.length)
            gsap.from(groups, {
              opacity: 0.55,
              y: 8,
              duration: 0.45,
              stagger: 0.06,
              scrollTrigger: { trigger: node, start: 'top 75%', once: true },
            });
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
