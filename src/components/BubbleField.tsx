import gsap from 'gsap';
import { useLayoutEffect, useRef } from 'react';

const random = (min: number, max: number) => min + Math.random() * (max - min);
const clamp = gsap.utils.clamp(0, 1);
const sizes = [
  // diameter, rise time and lateral drift
  [8, 18, 10, 15, 6, 15],
  [20, 38, 11, 16, 10, 22],
  [40, 68, 13, 20, 14, 30],
  [72, 110, 16, 24, 18, 36],
];

function slot(node: HTMLElement) {
  return {
    node,
    film: node.querySelector('img')!,
    ring: node.querySelector('i')!,
    drops: Array.from(node.querySelectorAll('b')),
    active: false,
    pop: -1,
    atNav: false,
    age: 0,
    duration: 0,
    size: 0,
    tier: 0,
    phase: 0,
    frequency: 0,
    amplitude: 0,
    opacity: 0,
    lane: 0,
    angle: 0,
    offset: 0,
    start: 0,
    destination: 0,
    x: 0,
    y: 0,
  };
}

type Bubble = ReturnType<typeof slot>;

function rupture(b: Bubble) {
  const t = b.pop;
  const burst = clamp((t - 0.07) / 0.1);
  b.film.style.opacity = String(1 - burst);
  b.film.style.scale = String(1 + 0.045 * clamp(t / 0.07) + 0.09 * burst);
  b.film.style.filter = 'brightness(1.24)';
  b.ring.style.opacity = String(0.46 * burst * (1 - t / 0.42));
  b.ring.style.scale = String(1 + 0.38 * (1 - (1 - t / 0.42) ** 2));
  const p = clamp((t - 0.14) / 0.28);
  const count = 3 + b.tier;
  for (let i = 0; i < count; i++) {
    const angle = b.phase + (i * Math.PI * 2) / count;
    const distance = 100 * (0.43 + 0.32 * p * (2 - p));
    const drop = b.drops[i];
    drop.style.transform = `translate(${Math.cos(angle) * distance}px, ${Math.sin(angle) * distance + p * p * 7}px)`;
    drop.style.opacity = String(0.68 * clamp(p * 6) * (1 - p));
  }
}

export function BubbleField({
  running,
  visible,
}: {
  running: boolean;
  visible: boolean;
}) {
  const field = useRef<HTMLDivElement>(null);
  const control = useRef<(play: boolean, visible: boolean) => void>();

  useLayoutEffect(() => {
    const layer = field.current!;
    const hero = layer.parentElement!;
    const nav = document.querySelector('.topbar')!;
    const pose = hero.querySelector<HTMLImageElement>('.pose')!;
    const obstacles = hero.querySelectorAll<HTMLElement>(
      'h1 > span, .listen, .cue',
    );
    const pool = Array.from(layer.querySelectorAll<HTMLElement>('.orb'), slot);
    const fine = matchMedia('(any-hover:hover) and (any-pointer:fine)');
    let left = 0,
      right = 0,
      floor = 0,
      ceiling = 0,
      scale = 1,
      limit = 0;
    let pointerX = Infinity,
      pointerY = Infinity,
      next = 2,
      playing = false;
    let top = 0,
      origin = 0,
      navBottom = 0;

    function spawn(b: Bubble, progress = 0, seed = -1) {
      const roll = Math.random();
      let tier = roll < 0.35 ? 0 : roll < 0.7 ? 1 : roll < 0.92 ? 2 : 3;
      if (seed >= 0) tier = [1, 3, 0, 2, 1, 0, 1][seed];
      if (tier === 3 && pool.some((other) => other.active && other.tier === 3))
        tier = 2;
      const [min, max, shortest, longest, low, high] = sizes[tier];
      b.active = true;
      b.pop = -1;
      b.tier = tier;
      b.size = random(min, max);
      b.duration = random(shortest, longest);
      b.age = progress * b.duration;
      b.start = random(0.82, 1);
      b.destination = navBottom;
      b.phase = random(0, Math.PI * 2);
      b.frequency = random(0.46, 0.86);
      b.amplitude = random(low, high);
      b.opacity = random(0.76, 0.99);
      b.lane =
        seed < 0
          ? Math.random()
          : [0.26, 0.72, 0.46, 0.19, 0.82, 0.55, 0.32][seed];
      b.angle = random(-24, 24);
      b.offset = 0;
      b.film.removeAttribute('style');
      b.ring.style.opacity = '0';
      for (const drop of b.drops) drop.style.opacity = '0';
    }

    function draw(b: Bubble, dt: number) {
      const size = Math.min(b.size * scale, Math.max(0, right - left) * 0.63);
      const wave = b.age * b.frequency + b.phase;
      const surface = 1 + 0.009 * Math.sin(wave);
      // bubble.svg has a 47-unit circle and a two-unit stroke in a 100-unit box.
      const radius = size * 0.48 * surface;
      if (b.pop < 0) {
        b.age += dt;
        const progress = b.age / b.duration;
        b.y =
          b.destination +
          radius +
          (floor * b.start - b.destination - radius) *
            (1 - progress * (0.94 + 0.06 * progress));
        const room = (right - left - size) / 2;
        const drift = Math.min(room * 0.55, b.amplitude * scale);
        const x =
          (left + right) / 2 +
          (2 * b.lane - 1) * (room - drift) +
          drift * (0.72 * Math.sin(wave) + 0.28 * Math.cos(wave * 0.53));
        const dx = x - pointerX;
        const force =
          Math.abs(dx) < 110
            ? clamp(1 - Math.hypot(dx, b.y + top - pointerY) / 110)
            : 0;
        b.offset +=
          ((force ? 12 * Math.tanh(dx / 18) * force : 0) - b.offset) *
          (1 - Math.exp(-5 * dt));
        b.x = x + b.offset;
        b.film.style.rotate = `${b.angle + 5 * Math.sin(wave * 0.6)}deg`;
        if (playing && ceiling < floor) {
          b.atNav = b.y - radius <= ceiling;
          if (
            b.atNav ||
            (force &&
              Math.hypot(b.x - pointerX, b.y + top - pointerY) <= radius + 4)
          )
            b.pop = 0;
        }
      }
      if (b.pop >= 0) {
        b.pop += dt;
        if (b.atNav) b.y = ceiling + radius;
        if (b.pop >= 0.42) {
          b.node.style.opacity = '0';
          b.active = false;
          return;
        }
        rupture(b);
      }
      b.node.style.transform = `translate3d(${b.x}px,${b.y}px,0) scale(${(size * surface) / 100})`;
      b.node.style.opacity = String(b.opacity * clamp(b.age / 0.85));
    }

    function tick(_: number, ms: number) {
      // A fast anchor jump can skip the entire visible flight area.
      if (ceiling >= floor) return;
      const dt = Math.min(ms, 64) / 1000;
      next -= dt;
      if (next <= 0) {
        const free = pool.find((b) => !b.active);
        if (
          free &&
          pool.filter((b) => b.active).length < limit &&
          ceiling < floor * 0.55
        )
          spawn(free);
        next =
          limit === 5
            ? random(2.2, 3.8)
            : limit === 6
              ? random(1.9, 3)
              : random(1.4, 2.8);
      }
      for (const b of pool) if (b.active) draw(b, dt);
    }

    function boundary() {
      top = origin - window.scrollY;
      ceiling = navBottom - top;
      layer.style.clipPath = `inset(${Math.max(0, ceiling)}px 0 0)`;
    }

    function measure() {
      const { width, height, top: layerTop } = layer.getBoundingClientRect();
      const art = pose.getBoundingClientRect();
      origin = layerTop + window.scrollY;
      navBottom = nav.getBoundingClientRect().bottom;
      const portrait = innerWidth <= innerHeight;
      // The right-bottom contained plate starts showing hair 72% up from its base.
      const ratio = pose.naturalWidth
        ? pose.naturalHeight / pose.naturalWidth
        : 941 / 1672;
      const artHeight = Math.min(art.height, art.width * ratio);
      const base = art.bottom - layerTop;
      const text = Math.max(
        ...Array.from(obstacles, (el) => el.offsetLeft + el.offsetWidth),
      );
      left = Math.max(width * (portrait ? 0.72 : 0.43), text + 12);
      right = width * (portrait ? 0.97 : 0.7);
      floor = Math.min(
        height * 0.79,
        base - artHeight * (portrait ? 0.76 : 0.49),
      );
      scale = portrait
        ? Math.min(0.72, width / 790)
        : Math.min(1, width / 1300);
      const capacity = width < 640 ? 5 : width < 1024 ? 6 : 9;
      if (capacity < limit) {
        const excess = pool.filter((b) => b.active).slice(capacity);
        for (const b of excess) {
          b.active = false;
          b.node.style.opacity = '0';
        }
      }
      limit = capacity;
      boundary();
      for (const b of pool) if (b.active) draw(b, 0);
    }

    function move(e: PointerEvent) {
      if (fine.matches && e.pointerType === 'mouse') {
        pointerX = e.clientX;
        pointerY = e.clientY;
      } else leave();
    }
    function leave() {
      pointerX = Infinity;
    }

    measure();
    const count = limit === 9 ? 6 : limit - 1;
    for (let i = 0; i < count; i++) {
      spawn(pool[i], 0.78 - (i * 0.72) / (count - 1), i);
      draw(pool[i], 0);
    }
    const observer = new ResizeObserver(measure);
    for (const el of [layer, nav, pose, ...obstacles]) observer.observe(el);
    pose.addEventListener('load', measure);
    control.current = (play, inView) => {
      playing = play;
      if (inView) {
        boundary();
        window.addEventListener('scroll', boundary, { passive: true });
      } else window.removeEventListener('scroll', boundary);
      if (play) {
        gsap.ticker.add(tick);
        hero.addEventListener('pointermove', move);
        hero.addEventListener('pointerleave', leave);
      } else {
        gsap.ticker.remove(tick);
        hero.removeEventListener('pointermove', move);
        hero.removeEventListener('pointerleave', leave);
        leave();
      }
    };
    return () => {
      control.current?.(false, false);
      observer.disconnect();
      pose.removeEventListener('load', measure);
    };
  }, []);

  useLayoutEffect(() => {
    control.current?.(running, visible);
  }, [running, visible]);

  return (
    <div className="bubbles" aria-hidden ref={field}>
      {Array.from({ length: 9 }, (_, i) => (
        <div className="orb" key={i}>
          <img width="100" height="100" alt="" src="/asg/bubble.svg" />
          <i />
          {Array.from({ length: 6 }, (_, j) => (
            <b key={j} />
          ))}
        </div>
      ))}
    </div>
  );
}
