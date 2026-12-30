import { useLayoutEffect, type RefObject } from 'react';
import gsap from 'gsap';

export function useCinema(root: RefObject<HTMLElement>, still: boolean) {
  useLayoutEffect(() => {
    if (still) return;
    const context = gsap.context(() => {
      const hero = root.current!.querySelector<HTMLElement>('.listener')!;
      const reveal = {
        duration: 0.75,
        ease: 'power2.out',
        clipPath: 'inset(0% 0% 0% 0%)',
      };
      gsap.to('.listener .cue', {
        autoAlpha: 0,
        ease: 'none',
        scrollTrigger: {
          trigger: hero,
          start: 'top top',
          end: '20% top',
          scrub: true,
        },
      });
      gsap.to('.intro h1', {
        opacity: 0.2,
        scrollTrigger: {
          trigger: hero,
          start: 'top top',
          end: 'bottom 30%',
          scrub: true,
        },
      });
      for (const scene of gsap.utils.toArray<HTMLElement>(
        '.scene',
        root.current,
      )) {
        if (
          scene === hero ||
          scene.matches(
            '.passage, #spawn .showcase, #havoc .showcase, #re-exist .showcase, .closing',
          )
        )
          continue;
        const q = gsap.utils.selector(scene);
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: scene,
            start: 'top 85%',
            end: 'bottom top',
            toggleActions: 'play pause resume reset',
          },
        });
        if (q('h2').length)
          tl.fromTo(q('h2'), { clipPath: 'inset(0% 0% 100% 0%)' }, reveal, 0);
        if (q('.portrait').length)
          tl.fromTo(
            q('.portrait'),
            { clipPath: 'ellipse(10% 15% at 26% 32%)' },
            {
              clipPath: 'ellipse(105% 105% at 26% 32%)',
              ease: 'power2.out',
              duration: 1.35,
            },
            0,
          ).from(
            q('li'),
            { opacity: 0, backgroundSize: '0% 1px', stagger: 0.08 },
            0.45,
          );
        if (q('.leaves').length)
          tl.to(
            q('.leaves svg'),
            {
              rotation: (i) => 90 + i * 70,
              xPercent: 210,
              yPercent: 480,
              duration: 13,
              stagger: 2,
              ease: 'sine.inOut',
            },
            0,
          );
      }
    }, root);
    return () => context.revert();
  }, [root, still]);
}
