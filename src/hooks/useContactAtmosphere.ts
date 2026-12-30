import { useLayoutEffect, useRef, type RefObject } from 'react';
import gsap from 'gsap';

// Object-fit: cover. The landscape plate is right aligned, portrait is centered.
export function lampPosition(width: number, height: number) {
  const portrait = matchMedia('(max-aspect-ratio: 1/1)').matches;
  const ratio = portrait ? 941 / 1672 : 1672 / 941;
  const w = Math.max(width, height * ratio),
    h = w / ratio;
  return {
    x: (width - w) * (portrait ? 0.5 : 1) + w * (portrait ? 0.856 : 0.928),
    y: (height - h) * 0.5 + h * (portrait ? 0.765 : 0.553),
  };
}

export function useContactAtmosphere(
  ref: RefObject<HTMLElement>,
  still: boolean,
) {
  const elapsed = useRef(0);
  useLayoutEffect(() => {
    const scene = ref.current!;
    const contact = scene.closest<HTMLElement>('#contact')!;
    const q = gsap.utils.selector(scene);
    const bubble = q('.last-bubble')[0] as HTMLElement;
    const desktop = matchMedia('(min-aspect-ratio: 1/1)');
    let active = false;
    let inside = false;
    let lamp = { x: 0, y: 0 };
    const flight = { t: 0 };
    let rise = 0;
    function positionBubble() {
      const t = flight.t;
      const sway = Math.sin(t * 6.28) * 0.011;
      bubble.style.transform =
        'translate3d(' +
        (sway - 0.022 * Math.sin(t * 3.14)) * 100 +
        'vw,' +
        -rise * t +
        'px,0)';
    }
    function resize() {
      const box = scene.getBoundingClientRect();
      lamp = lampPosition(box.width, box.height);
      scene.style.setProperty('--lamp-x', lamp.x + 'px');
      scene.style.setProperty('--lamp-y', lamp.y + 'px');
      const row = q('.social-row')[0].getBoundingClientRect();
      const end = desktop.matches
        ? box.height * 0.15
        : row.bottom - box.top + 21;
      rise = Math.max(0, lamp.y - end);
      positionBubble();
    }
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(scene);
    observer.observe(q('.social-row')[0]);
    if (still) return () => observer.disconnect();

    const leaves = Array.from(scene.querySelectorAll<HTMLElement>('.falling'));
    const cycles: gsap.core.Animation[] = [];
    const ctx = gsap.context(() => {
      for (const [i, leaf] of leaves.entries()) {
        const duration = 14 + i * 2.13;
        const fall = gsap
          .timeline({
            repeat: -1,
            paused: true,
            defaults: { ease: 'sine.inOut' },
          })
          .fromTo(
            leaf,
            { y: '-7svh', rotation: i * 29 },
            { y: '109svh', rotation: 235 + i * 61, duration, ease: 'none' },
            0,
          )
          .fromTo(
            leaf,
            { x: '-2vw' },
            {
              x: (i % 2 ? -1 : 1) * (3 + i * 0.47) + 'vw',
              duration: duration / 4,
              repeat: 3,
              yoyo: true,
            },
            0,
          )
          .fromTo(
            leaf,
            { opacity: 0 },
            { opacity: i === 4 ? 0.21 : 0.47, duration: 2 },
            0,
          )
          .to(leaf, { opacity: 0, duration: 2 }, duration - 2);
        fall.progress([0.27, 0.68, 0.88, 0.05, 0.48][i]);
        cycles.push(fall);
      }
      cycles.push(
        gsap.to('.valley', {
          xPercent: 13,
          opacity: 0.45,
          duration: 24,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          paused: true,
        }),
      );
      cycles.push(
        gsap.to('.flame', {
          opacity: () => gsap.utils.random(0.38, 0.84),
          scale: () => gsap.utils.random(0.88, 1.13),
          duration: 1.32,
          ease: 'sine.inOut',
          repeat: -1,
          repeatRefresh: true,
          paused: true,
        }),
      );
      cycles.push(
        gsap.fromTo(
          '.coal:nth-of-type(-n+4):not(.flame)',
          { opacity: 0, x: 0, y: 0 },
          {
            keyframes: [
              { opacity: 0.76, duration: 0.8 },
              { opacity: 0, duration: 2.8 },
            ],
            x: (i) => (i - 1) * 23,
            y: -64,
            repeat: -1,
            repeatDelay: 6,
            stagger: 2.4,
            paused: true,
          },
        ),
      );
    }, scene);

    const greeting = gsap
      .timeline({ paused: true })
      .fromTo(
        q('.coal:nth-of-type(n+5)'),
        { x: 0, y: 0, opacity: 0 },
        {
          x: (i) => -23 + i * 18,
          y: (i) => -37 - i * 10,
          keyframes: [
            { opacity: 0.9, duration: 0.25 },
            { opacity: 0, duration: 1.3 },
          ],
          stagger: 0.12,
        },
        0,
      )
      .fromTo(
        q('.lamp-leaf'),
        { opacity: 0, x: 0, y: -42, rotation: 0 },
        {
          keyframes: [
            { opacity: 0.6, duration: 0.35 },
            { opacity: 0, duration: 1.64 },
          ],
          x: (i) => -60 - i * 34,
          y: 51,
          rotation: 195,
          stagger: 0.19,
        },
        0,
      );

    const callback = gsap
      .timeline({ paused: true })
      .to(
        flight,
        { t: 1, duration: 8.6, ease: 'sine.inOut', onUpdate: positionBubble },
        13,
      )
      .fromTo(
        bubble,
        { opacity: 0, filter: 'sepia(.58) saturate(1.25)' },
        { opacity: 0.85, duration: 1.65 },
        13,
      )
      .to(bubble, { filter: 'sepia(0) saturate(1)', duration: 3.5 }, 14.65)
      .to(bubble, { opacity: 0, duration: 1.4 }, 20.2);
    callback.time(elapsed.current);
    const target = q('.lantern-target')[0];
    function greet() {
      if (active && !greeting.isActive()) greeting.restart();
    }
    target.addEventListener('pointerenter', greet);
    target.addEventListener('focus', greet);
    function sync() {
      active =
        inside && contact.classList.contains('landed') && !document.hidden;
      scene.classList.toggle('awake', active);
      cycles.forEach((cycle, i) =>
        cycle.paused(
          !active || (!desktop.matches && i >= 2 && i < leaves.length),
        ),
      );
      if (callback.progress() < 1) callback.paused(!active);
      if (!active) greeting.pause(0);
    }
    const visible = new IntersectionObserver(
      ([entry]) => {
        inside = entry.intersectionRatio > 0.75;
        sync();
      },
      { threshold: [0, 0.75, 1] },
    );
    visible.observe(contact);
    const changes = new MutationObserver(sync);
    changes.observe(contact, { attributes: true, attributeFilter: ['class'] });
    document.addEventListener('visibilitychange', sync);
    desktop.addEventListener('change', sync);
    const fine = matchMedia('(hover:hover) and (pointer:fine)');
    const nudge = leaves.map((leaf) =>
      gsap.quickTo(leaf.firstElementChild!, 'x', {
        duration: 0.62,
        ease: 'sine.out',
      }),
    );
    let pointerFrame = 0;
    function pointer(e: PointerEvent) {
      if (!active || !fine.matches || e.pointerType === 'touch') return;
      if (pointerFrame) return;
      pointerFrame = requestAnimationFrame(() => {
        pointerFrame = 0;
        leaves.forEach((leaf, i) => {
          const r = leaf.getBoundingClientRect();
          const dx = r.left + r.width / 2 - e.clientX,
            dy = r.top + r.height / 2 - e.clientY;
          nudge[i](
            Math.sign(dx) * Math.max(0, 1 - Math.hypot(dx, dy) / 92) * 10,
          );
        });
      });
    }
    window.addEventListener('pointermove', pointer, { passive: true });
    return () => {
      cancelAnimationFrame(pointerFrame);
      elapsed.current = callback.time();
      observer.disconnect();
      visible.disconnect();
      changes.disconnect();
      window.removeEventListener('pointermove', pointer);
      document.removeEventListener('visibilitychange', sync);
      desktop.removeEventListener('change', sync);
      target.removeEventListener('pointerenter', greet);
      target.removeEventListener('focus', greet);
      nudge.forEach((move) => move.tween.kill());
      scene.classList.remove('awake');
      callback.revert();
      greeting.revert();
      ctx.revert();
    };
  }, [ref, still]);
}
