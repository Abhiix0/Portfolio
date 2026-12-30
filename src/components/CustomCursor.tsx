import { useContext, useLayoutEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Still } from '@/hooks/motion';
import './cursor.css';

const interactive =
  'a[href],button,summary,select,[role="button"],.life-hit,[data-magnetic]';
const mouseQuery =
  '(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)';

function track(host: HTMLElement) {
  const html = document.documentElement;
  const dot = host.querySelector<HTMLElement>('.cinema-dot')!;
  const ring = host.querySelector<HTMLElement>('.cinema-ring')!;
  const sparks = host.querySelectorAll('i');
  const waves = host.querySelectorAll('b');
  const listeners = new AbortController();
  const options = { capture: true, passive: true, signal: listeners.signal };
  let active = false,
    ticking = false,
    selecting = false;
  let idle = 0,
    last = 0,
    emitted = 0,
    spark = 0,
    wave = 0;
  let x = 0,
    y = 0,
    rx = 0,
    ry = 0,
    vx = 0,
    vy = 0;
  let target: Element | null = null,
    control: Element | null = null;
  let center: { x: number; y: number } | undefined;
  let forest: ScrollTrigger | undefined;
  const place = (node: HTMLElement, a: number, b: number) => {
    node.style.translate = a + 'px ' + b + 'px';
  };

  // Exact critically damped spring step, independent of display refresh rate.
  function step(_: number, ms: number) {
    const dx = (center?.x ?? x) - x,
      dy = (center?.y ?? y) - y;
    const pull = center ? Math.min(0.18, 7 / (Math.hypot(dx, dy) || 1)) : 0;
    const tx = x + dx * pull,
      ty = y + dy * pull;
    const dt = ms / 1000,
      rate = 25,
      decay = Math.exp(-rate * dt);
    const ax = vx + rate * (rx - tx),
      ay = vy + rate * (ry - ty);
    rx = tx + (rx - tx + ax * dt) * decay;
    ry = ty + (ry - ty + ay * dt) * decay;
    vx = (vx - rate * ax * dt) * decay;
    vy = (vy - rate * ay * dt) * decay;
    if (
      Math.abs(tx - rx) + Math.abs(ty - ry) < 0.05 &&
      Math.abs(vx) + Math.abs(vy) < 1
    ) {
      rx = tx;
      ry = ty;
      vx = vy = 0;
      stop();
    }
    if (forest?.isActive) lantern();
    place(ring, rx, ry);
  }
  function stop() {
    if (ticking) gsap.ticker.remove(step);
    ticking = false;
  }
  function wake() {
    if (!ticking) gsap.ticker.add(step);
    ticking = true;
  }
  function hide() {
    if (!active) return;
    active = false;
    html.classList.remove('cinema-mouse');
    host.hidden = true;
    clearTimeout(idle);
    stop();
    target = control = null;
    center = undefined;
    host.classList.remove('resting', 'pressed', 'magnetic');
    for (const el of host.querySelectorAll('i,b,.cinema-ring'))
      el.getAnimations().forEach((a) => a.cancel());
  }
  function rest() {
    host.classList.add('resting');
    stop();
  }
  // The forest is transparent to hit testing. Follow its existing scrub.
  let tone = '';
  function cacheForest() {
    forest = ScrollTrigger.getAll().find(
      (t) => t.trigger?.classList.contains('forest-track') && t.animation,
    );
  }
  cacheForest();
  ScrollTrigger.addEventListener('refresh', cacheForest);
  function lantern() {
    const current = forest?.isActive ? 'forest' : tone;
    if (host.dataset.tone !== current) host.dataset.tone = current;
    if (!forest?.isActive) return;
    const p = forest.animation?.progress() ?? forest.progress;
    host.style.setProperty(
      '--warmth',
      String(
        Math.min(1, p * 1.4) * Math.min(1, Math.max(0, 1 - (p - 0.77) * 5)),
      ),
    );
  }
  function hover(el: Element) {
    target = el;
    const next = el.closest(interactive);
    if (active && next && control === next) return;
    if (!active || control !== next) {
      control = next;
      const rect = control?.getBoundingClientRect();
      center = rect
        ? { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 }
        : undefined;
      host.classList.toggle('magnetic', !!control);
    }
    tone = el.closest('#contact')
      ? 'gold'
      : el.closest('.reasoning,.side-1,.life-labels button:last-child')
        ? 'amber'
        : el.closest('.side-0,.life-labels button:first-child')
          ? 'violet'
          : control?.closest('#spawn')
            ? 'mint'
            : control?.closest('#havoc .resilience')
              ? 'red'
              : control?.closest('#about,.stack-modal')
                ? 'warm'
                : '';
    lantern();
  }
  function move(e: PointerEvent) {
    if (e.pointerType !== 'mouse' || selecting || document.hidden)
      return hide();
    const el = e.target;
    if (!(el instanceof Element)) return;
    if (el !== target) {
      if (
        el.closest('input,textarea,[contenteditable=true],pre,code') &&
        !el.closest('button')
      )
        return hide();
      hover(el);
    }
    if (
      active &&
      e.type === 'pointerover' &&
      x === e.clientX &&
      y === e.clientY
    ) {
      if (!host.classList.contains('resting')) wake();
      return;
    }
    if (host.classList.contains('resting')) lantern();
    const now = e.timeStamp;
    const distance = Math.hypot(e.clientX - x, e.clientY - y);
    if (
      active &&
      now - emitted > 34 &&
      now - last < 80 &&
      distance > Math.max(5, (now - last) * 1.1)
    ) {
      const particle = sparks[spark++ % sparks.length];
      place(particle, x, y);
      particle.getAnimations().forEach((a) => a.cancel());
      particle.animate(
        [
          { opacity: 0.26, scale: 1 },
          { opacity: 0, scale: 0.2 },
        ],
        215,
      );
      emitted = now;
    }
    last = now;
    x = e.clientX;
    y = e.clientY;
    place(dot, x, y);
    if (!active) {
      rx = x;
      ry = y;
      vx = vy = 0;
      place(ring, x, y);
      host.hidden = false;
      active = true;
      html.classList.add('cinema-mouse');
    }
    host.classList.remove('resting');
    clearTimeout(idle);
    idle = window.setTimeout(rest, 2000);
    wake();
  }
  function press(e: PointerEvent) {
    move(e);
    if (active) host.classList.add('pressed');
  }
  function release(e: PointerEvent) {
    selecting = false;
    if (!active || e.pointerType !== 'mouse') return;
    move(e);
    host.classList.remove('pressed');
    if (!active) return;
    const ripple = waves[wave++ % waves.length];
    place(ripple, x, y);
    ripple.getAnimations().forEach((a) => a.cancel());
    ripple.animate(
      [
        { opacity: 0.45, scale: 0.42 },
        { opacity: 0, scale: 1.65 },
      ],
      { duration: 570, easing: 'ease-out' },
    );
    if (control?.matches('.inject:enabled')) {
      ring
        .getAnimations()
        .filter((a) => a.id === 'fault')
        .forEach((a) => a.cancel());
      ring.animate(
        [
          { boxShadow: '0 0 0 transparent' },
          { boxShadow: '0 0 16px #ef625e80' },
          { boxShadow: '0 0 0 transparent' },
        ],
        { id: 'fault', duration: 480 },
      );
    }
  }
  function reset() {
    selecting = false;
    hide();
  }
  // Native dialogs live above every page z-index. Move the same portal host.
  function stack() {
    const parent = document.querySelector('dialog[open]') ?? document.body;
    parent.append(host);
    center = undefined;
    target = control = null;
    host.classList.remove('magnetic', 'pressed');
    if (active) {
      const hit = document.elementFromPoint(x, y);
      if (hit) hover(hit);
    }
  }
  const dialogs = new MutationObserver(stack);
  document
    .querySelectorAll('dialog')
    .forEach((d) =>
      dialogs.observe(d, { attributes: true, attributeFilter: ['open'] }),
    );
  stack();
  window.addEventListener('pointermove', move, options);
  window.addEventListener('pointerover', move, options);
  window.addEventListener('pointerdown', press, options);
  window.addEventListener('pointerup', release, options);
  window.addEventListener('pointercancel', reset, options);
  window.addEventListener(
    'pointerout',
    (e) => {
      if (!e.relatedTarget) reset();
    },
    options,
  );
  window.addEventListener('blur', reset);
  document.addEventListener('visibilitychange', reset, options);
  document.addEventListener(
    'selectionchange',
    () => {
      if (
        !host.classList.contains('pressed') ||
        document.getSelection()?.isCollapsed !== false
      )
        return;
      selecting = true;
      hide();
    },
    options,
  );
  window.addEventListener(
    'scroll',
    () => {
      if (!active || host.classList.contains('resting')) return;
      if (center) {
        center = undefined;
        control = target = null;
        wake();
      }
      lantern();
    },
    options,
  );
  return () => {
    ScrollTrigger.removeEventListener('refresh', cacheForest);
    listeners.abort();
    window.removeEventListener('blur', reset);
    dialogs.disconnect();
    hide();
    host.remove();
  };
}

export function CustomCursor() {
  const still = useContext(Still);
  const [host] = useState(() => {
    const node = document.createElement('div');
    node.className = 'cinema-cursor';
    node.setAttribute('aria-hidden', 'true');
    node.hidden = true;
    return node;
  });
  useLayoutEffect(() => {
    if (still) return;
    const media = matchMedia(mouseQuery);
    let cleanup: (() => void) | undefined;
    function sync() {
      cleanup?.();
      cleanup = media.matches ? track(host) : undefined;
    }
    sync();
    media.addEventListener('change', sync);
    return () => {
      media.removeEventListener('change', sync);
      cleanup?.();
    };
  }, [host, still]);
  return createPortal(
    <>
      <span className="cinema-ring" />
      <span className="cinema-dot" />
      {Array.from({ length: 7 }, (_, i) => (
        <i key={i} />
      ))}
      {Array.from({ length: 3 }, (_, i) => (
        <b key={i} />
      ))}
    </>,
    host,
  );
}
