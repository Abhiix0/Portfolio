import { useLayoutEffect, useRef, type RefObject } from 'react';
import gsap from 'gsap';

function pulse(timeline: gsap.core.Timeline, word: HTMLElement) {
  return timeline
    .to(word, { scale: 1.009, opacity: 1, duration: 0.16 })
    .to(word, { scale: 1, opacity: 0.88, duration: 0.22 })
    .to(word, { scale: 1.005, opacity: 0.98, duration: 0.13 })
    .to(word, { scale: 1, opacity: 0.84, duration: 0.42 });
}

function breathe(
  timeline: gsap.core.Timeline,
  word: HTMLElement,
  deep = false,
) {
  return timeline
    .to(word, {
      scale: deep ? 1.019 : 1.012,
      y: -1.3,
      opacity: 1,
      duration: 2.65,
    })
    .to(word, { scale: 1, y: 0, opacity: 0.84, duration: 3.15 }, '+=0.28');
}

function animateWord(word: HTMLElement, alive: boolean) {
  const defaults = { ease: 'sine.inOut' };
  const idle = gsap.timeline({ paused: true, repeat: -1, defaults });
  if (alive) pulse(idle.to({}, { duration: 4.6 }), word);
  else breathe(idle, word);
  const sweep = word.querySelector('i');
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  let interaction: gsap.core.Timeline | undefined;
  let enabled = false;
  let started = false;

  function settle() {
    interaction?.kill();
    interaction = gsap.timeline({
      defaults,
      onComplete: () => {
        interaction = undefined;
        idle.restart();
      },
    });
    interaction.to(word, { scale: 1, y: 0, opacity: 0.84, duration: 0.55 });
    if (sweep) interaction.to(sweep, { opacity: 0, duration: 0.2 }, 0);
  }

  function enter(event: PointerEvent) {
    if (!enabled || !fine.matches || event.pointerType !== 'mouse') return;
    idle.pause();
    interaction?.kill();
    const tl = gsap.timeline({ defaults });
    interaction = tl;
    if (alive) {
      tl.to(word, { opacity: 0.6, duration: 0.22 })
        .to(word, { opacity: 1, duration: 0.24 })
        .fromTo(
          sweep,
          { opacity: 1, backgroundPosition: '100% 50%' },
          { backgroundPosition: '0% 50%', duration: 0.55 },
          0.16,
        );
      pulse(tl, word);
      tl.call(() => {
        interaction = undefined;
        idle.restart();
      });
    } else {
      tl.to(word, { opacity: 0.61, scale: 1.018, duration: 0.4 })
        .to(word, { opacity: 1, duration: 0.85 })
        .to(word, { scale: 1, y: 0, opacity: 0.84, duration: 3 });
      tl.add(breathe(gsap.timeline({ repeat: -1, defaults }), word, true));
    }
  }

  function leave() {
    if (enabled && interaction) settle();
  }
  word.addEventListener('pointerenter', enter);
  word.addEventListener('pointerleave', leave);
  return {
    update(play: boolean) {
      enabled = play;
      // Capture the resting opacity before the first repeating tween.
      if (play && (!started || (interaction && !word.matches(':hover')))) {
        started = true;
        settle();
      }
      (interaction ?? idle).paused(!play);
    },
    dispose() {
      interaction?.kill();
      idle.kill();
      word.removeEventListener('pointerenter', enter);
      word.removeEventListener('pointerleave', leave);
    },
  };
}

export function useLivingTypography(
  hero: RefObject<HTMLElement>,
  running: boolean,
  still: boolean,
) {
  const update = useRef<() => void>();
  const entered = useRef(false);
  useLayoutEffect(() => {
    const node = hero.current!;
    const words = Array.from(node.querySelectorAll<HTMLElement>('.living'));
    if (still) {
      entered.current = true;
      return;
    }
    const effects = words.map((word, i) => animateWord(word, i === 1));
    let ready = entered.current;
    const sync = () =>
      effects.forEach((effect) =>
        effect.update(ready && node.classList.contains('running')),
      );
    update.current = sync;
    const context = gsap.context(() => {
      if (ready) return;
      gsap.from('h1 > span:not(:first-child)', {
        duration: 0.75,
        ease: 'power2.out',
        clipPath: 'inset(0 0 100% 0)',
        stagger: 0.16,
        clearProps: 'clipPath',
        onComplete() {
          entered.current = ready = true;
          sync();
        },
      });
    }, node);
    return () => {
      update.current = undefined;
      context.revert();
      effects.forEach((effect) => effect.dispose());
      words.forEach((word) => {
        word.removeAttribute('style');
        word.querySelector('i')?.removeAttribute('style');
      });
    };
  }, [hero, still]);
  useLayoutEffect(() => {
    update.current?.();
  }, [running, still]);
}
