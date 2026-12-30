import { useLayoutEffect, useContext, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Still } from './motion';

export function useEvidenceTransition(ref: RefObject<HTMLDivElement>) {
  const still = useContext(Still);
  useLayoutEffect(() => {
    if (still) return;
    const scene = ref.current!;
    const chapter = scene.closest<HTMLElement>('#havoc')!;
    const next = chapter.nextElementSibling as HTMLElement;
    const q = gsap.utils.selector(scene);
    const dest = gsap.utils.selector(next);
    const context = gsap.context(() => {
      const pages = q('.rediscovery g');
      const trails = q('.rediscovery > path');
      const spark = q('.rediscovery circle')[0];
      const diagram = q('.fault')[0];
      // Read the same cover-sized box used by the painted evidence plate.
      function measure() {
        const origin = scene.getBoundingClientRect();
        const plate = dest('.trails')[0].getBoundingClientRect();
        const frame = dest('.showcase')[0].getBoundingClientRect();
        const mobile = matchMedia('(max-aspect-ratio: 1/1)').matches;
        const x =
          plate.left - frame.left + plate.width * (mobile ? 0.514 : 0.667);
        const y =
          plate.top - frame.top + plate.height * (mobile ? 0.663 : 0.511);
        const w = origin.width,
          h = origin.height;
        const box = diagram.getBoundingClientRect();
        const from = [300, 90, 300, 510].map((cx, i) => ({
          x: box.left - origin.left + (box.width * cx) / 600,
          y: box.top - origin.top + (box.height * (i ? 229 : 49)) / 420,
        }));
        for (const [i, path] of trails.entries()) {
          const dx = w * (i ? 0.34 : -0.55);
          path.setAttribute(
            'd',
            'M' +
              (x + dx) +
              ' ' +
              (y - h * 0.24) +
              ' Q' +
              (x + dx * 0.42) +
              ' ' +
              (y - h * 0.18) +
              ' ' +
              x +
              ' ' +
              y,
          );
        }
        spark.setAttribute('cx', String(x));
        spark.setAttribute('cy', String(y));
        return { from, w, h, x, y, mobile };
      }
      let view = measure();
      const tl = gsap.timeline({
        paused: true,
        defaults: { ease: 'sine.inOut' },
      });
      const controls = q('.settings,.actions,.feedback,.havoc-intro p');
      const reveal = dest('.showcase header,.life-labels,.evidence-entry');
      tl.to(controls, { opacity: 0, duration: 13 }, 4)
        .to(q('.drift,.steam'), { opacity: 0.25, duration: 18 }, 2)
        .to(
          q('.fault'),
          { scale: 1.04, transformOrigin: '50% 50%', duration: 24 },
          0,
        )
        .to(q('.wire'), { strokeDashoffset: 1, duration: 16, stagger: 1.5 }, 20)
        .to(
          q('.fault text,.phase-mark,.packet,.detour,.queue'),
          { opacity: 0, duration: 13 },
          19,
        )
        .to(q('.havoc-intro'), { opacity: 0, duration: 21 }, 20)
        .to(q('.network'), { opacity: 0, duration: 6 }, 38)
        .to(q('.room'), { opacity: 0, duration: 30 }, 18)
        .to(q('.component rect'), { strokeDasharray: '12 16', duration: 9 }, 25)
        .to(q('.component'), { opacity: 0, duration: 10, stagger: 1 }, 31)
        .to(scene, { backgroundColor: 'rgba(10,9,13,0)', duration: 22 }, 66)
        .fromTo(
          dest('.evidence'),
          { opacity: 0 },
          { opacity: 1, duration: 20 },
          73,
        )
        .fromTo(
          dest('#re-exist-title'),
          { clipPath: 'inset(0 100% 0 0)' },
          { clipPath: 'inset(0 0% 0 0)', duration: 9 },
          86,
        )
        .fromTo(
          dest('.arrival-glow'),
          { opacity: 0 },
          { opacity: 0.6, duration: 4, yoyo: true, repeat: 1 },
          89,
        )
        .fromTo(
          reveal,
          { opacity: 0, y: 9 },
          { opacity: 1, y: 0, stagger: 1.5, duration: 10.5 },
          85,
        );
      pages.forEach((page, i) => {
        const sign = i % 2 ? 1 : -1;
        const start = (key: 'x' | 'y') => {
          const center = (view.from[1][key] + view.from[3][key]) / 2;
          return (
            view.from[i][key] * 1.04 -
            (key === 'x'
              ? center
              : view.from[0].y +
                ((view.from[1].y - view.from[0].y) * 161) / 180) *
              0.04
          );
        };
        tl.fromTo(
          page,
          {
            x: () => start('x'),
            y: () => start('y'),
            opacity: 0,
            scale: () => (view.mobile ? 0.52 : 0.86),
            rotation: 0,
          },
          { opacity: 0.86, duration: 9 },
          30 + i,
        )
          .to(
            page,
            {
              x: () => view.w * (0.23 + i * 0.17),
              y: () => view.h * (0.31 + (i % 2) * 0.31 + i * 0.034),
              rotation: sign * (12 + i * 5),
              duration: 29 + i,
            },
            33 + i,
          )
          .to(page, { stroke: '#ba9de6', duration: 15 }, 44 + i)
          .to(
            page,
            {
              x: () => view.x + sign * view.w * 0.14,
              y: () => view.y - view.h * (0.07 + i * 0.023),
              rotation: sign * 8,
              stroke: sign > 0 ? '#ffbc72' : '#c9aff5',
              duration: 11,
            },
            63 + i,
          )
          .to(
            page,
            {
              x: () => view.x,
              y: () => view.y,
              scale: 0.14,
              opacity: 0,
              duration: 9,
            },
            74 + i,
          );
      });
      tl.fromTo(
        trails,
        { strokeDasharray: 1, strokeDashoffset: 1, opacity: 0 },
        { strokeDashoffset: 0, opacity: 0.58, duration: 21, stagger: 3 },
        55,
      )
        .to(trails, { opacity: 0, duration: 9 }, 80)
        .fromTo(
          spark,
          { opacity: 0, scale: 0.2, transformOrigin: 'center' },
          { opacity: 1, scale: 1, duration: 15 },
          65,
        )
        .to(spark, { opacity: 0, duration: 11 }, 82);
      function sync() {
        chapter.classList.toggle('receding', tl.time() > 12);
      }
      tl.eventCallback('onUpdate', sync);
      ScrollTrigger.create({
        trigger: chapter,
        start: 'top top',
        endTrigger: next,
        end: 'top top',
        animation: tl,
        scrub: 1.3,
        onRefreshInit: () => {
          tl.progress(0, true);
          view = measure();
          tl.invalidate();
        },
        onRefresh: (self) => {
          tl.progress(self.progress);
          sync();
        },
        onLeave: (self) => self.getTween()?.progress(1),
        onLeaveBack: (self) => self.getTween()?.progress(1),
      });
    }, scene);
    return () => {
      context.revert();
      chapter.classList.remove('receding');
    };
  }, [ref, still]);
}
