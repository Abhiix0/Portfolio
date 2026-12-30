import gsap from 'gsap';

// Use the hero's 100px orb, film and rim geometry in the dialog's top layer.
export function stackBubbles(
  tl: gsap.core.Timeline,
  layer: HTMLElement,
  origin: DOMRect,
  exit: boolean,
) {
  const { width, height } = layer.getBoundingClientRect();
  const mobile = width < 700;
  const count = exit ? 5 : mobile ? 12 : 21;
  const { random } = gsap.utils;
  for (let i = 0; i < count; i++) {
    const orb = document.createElement('div');
    orb.className = 'orb';
    orb.innerHTML =
      '<img alt="" src="/asg/bubble.svg"><i></i><b></b><b></b><b></b>';
    layer.append(orb);
    const [film, rim, ...drops] = Array.from(orb.children);
    const near = exit || i % 3 !== 0;
    const x = near ? origin.left + random(0, origin.width) : random(0, width);
    const y = near
      ? origin.top + random(0, origin.height)
      : random(0.48, 1) * height;
    const size = random(12, exit ? 34 : mobile ? 47 : 82);
    const dx = exit
      ? random(-45, 45)
      : width * ((i + Math.random()) / count) - x;
    const dy = -Math.min(y, height * random(0.12, exit ? 0.2 : 0.58));
    const start = exit ? 0 : 0.05 + (i / count) * 0.46;
    const pop = exit ? random(0.08, 0.17) : start + random(0.3, 0.33);
    const duration = pop - start;
    const fade = exit ? 0.2 : 0.14;
    const drift = random(-28, 28);
    const flight = { t: 0 };
    gsap.set(orb, { x, y, scale: size / 100, opacity: 0 });
    gsap.set(film, { rotation: random(-26, 26) });
    gsap.set([rim, ...drops], { opacity: 0 });
    const moveX = gsap.quickSetter(orb, 'x', 'px');
    const moveY = gsap.quickSetter(orb, 'y', 'px');
    tl.to(orb, { opacity: exit ? 0.48 : 0.84, duration: 0.09 }, start)
      .to(
        flight,
        {
          t: 1,
          duration,
          ease: 'sine.out',
          onUpdate: () => {
            const t = flight.t;
            moveX(x + dx * t + drift * Math.sin(Math.PI * t));
            moveY(y + dy * t * (0.65 + 0.35 * t));
          },
        },
        start,
      )
      .to(film, { scale: 1.08, opacity: 0, duration: fade * 0.58 }, pop)
      .fromTo(
        rim,
        { opacity: 0.52 },
        { opacity: 0, scale: 1.32, duration: fade, immediateRender: false },
        pop,
      );
    drops.forEach((drop, j) => {
      const angle = (j * 2 * Math.PI) / 3 + i;
      tl.fromTo(
        drop,
        { opacity: 0.65, x: 42 * Math.cos(angle), y: 42 * Math.sin(angle) },
        {
          opacity: 0,
          x: 76 * Math.cos(angle),
          y: 76 * Math.sin(angle) + 10,
          duration: fade,
          immediateRender: false,
          ease: 'power2.out',
        },
        pop + 0.02,
      );
    });
    tl.call(() => orb.remove(), [], pop + fade + 0.02);
  }
}
