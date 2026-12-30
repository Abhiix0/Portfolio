import { useLayoutEffect, type RefObject } from 'react';
import gsap from 'gsap';

export function useCinema(root: RefObject<HTMLElement>, still: boolean) {
  useLayoutEffect(() => {
    if (still) return;
    const context = gsap.context(() => {
      const hero = root.current!.querySelector<HTMLElement>('.listener')!;
      const bubbles = hero.querySelector('.bubbles');
      const move = (e: PointerEvent) => {
        if (e.pointerType === 'mouse')
          hero.style.setProperty(
            '--shine',
            String(1 + (e.clientX / innerWidth) * 0.32),
          );
      };
      hero.addEventListener('pointermove', move);
      const reveal = {
        duration: 0.75,
        ease: 'power2.out',
        clipPath: 'inset(0 0 100% 0)',
      };
      gsap.from('h1 span:not(:first-child)', { ...reveal, stagger: 0.16 });
      gsap.to('.intro h1, .intro p', {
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
        const q = gsap.utils.selector(scene);
        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: scene,
            start: 'top 85%',
            end: 'bottom top',
            toggleActions: 'play pause resume reset',
          },
        });
        if (scene === hero) {
          tl.to(bubbles, {
            y: -14,
            duration: 12,
            ease: 'sine.inOut',
            repeat: 1,
            yoyo: true,
          })
            .to(
              q('.bubbles img'),
              {
                y: (i) => -18 - i * 8,
                x: (i) => (i % 2 ? 16 : -10),
                rotation: 14,
                stagger: 0.6,
                duration: 10,
                repeat: 1,
                yoyo: true,
                ease: 'sine.inOut',
              },
              0,
            )
            .fromTo(
              q('h1 span:nth-child(2)'),
              { opacity: 1 },
              { opacity: 0.78, duration: 3, yoyo: true, repeat: 5 },
              1,
            );
        }
        if (q('h2').length) tl.from(q('h2'), { ...reveal }, 0);
        if (q('.portrait').length)
          tl.from(
            q('.portrait'),
            { clipPath: 'ellipse(10% 15% at 26% 32%)', duration: 1.35 },
            0,
          ).from(
            q('li'),
            { opacity: 0, backgroundSize: '0% 1px', stagger: 0.08 },
            0.45,
          );
        if (q('.mist').length)
          tl.to(q('.mist'), { xPercent: 17, duration: 18 }, 0);
        if (q('.light').length)
          tl.from(
            q('.light'),
            { opacity: 0.2, repeat: 5, yoyo: true, duration: 2.4 },
            0,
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
        if (q('.consoleArt').length) {
          const nodes = q('.folder');
          tl.from(
            q('.consoleArt'),
            { opacity: 0, rotateY: 16, duration: 0.8 },
            0,
          )
            .from(q('.consoleArt b'), { opacity: 0, duration: 0.18 }, 0.5)
            .from(
              q('.consoleArt span'),
              { display: 'none', duration: 0.05, stagger: 0.065 },
              0.65,
            )
            .from(nodes[0], { opacity: 0, duration: 0.32 }, 1.5)
            .from(
              q('.branch'),
              { strokeDashoffset: 1, duration: 0.45, stagger: 0.11 },
              1.72,
            )
            .from(
              nodes.slice(1),
              { opacity: 0, duration: 0.32, stagger: 0.11 },
              2.05,
            )
            .from(q('.mint'), { filter: 'none', duration: 0.45 }, 3);
        }
        if (q('.wire').length)
          tl.from(
            q('.wire'),
            { strokeDasharray: 1, strokeDashoffset: 1, duration: 1 },
            0.3,
          )
            .from(
              q('.failure'),
              {
                color: '#eeeae4',
                filter: 'none',
                stagger: 0.22,
                duration: 0.35,
              },
              1.45,
            )
            .to(
              q('.failure'),
              {
                filter: 'none',
                color: '#c6ebd6',
                duration: 0.45,
                yoyo: true,
                repeat: 1,
              },
              2.65,
            );
        if (q('.trails').length) {
          q('.trails i').forEach((el, i) =>
            tl
              .to(
                el,
                { offsetDistance: '100%', duration: 1.55, ease: 'sine.inOut' },
                i * 1.55,
              )
              .to(el, { opacity: 1, duration: 0.32 }, i * 1.55)
              .to(el, { opacity: 0, duration: 0.32 }, i * 1.55 + 1.23),
          );
          tl.to(
            q('.core'),
            { opacity: 0.85, duration: 0.45, repeat: 1, yoyo: true },
            1.25,
          );
        }
      }
      return () => {
        hero.removeEventListener('pointermove', move);
        hero.style.removeProperty('--shine');
      };
    }, root);
    return () => context.revert();
  }, [root, still]);
}
