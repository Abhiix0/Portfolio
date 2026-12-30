import { useContext, useLayoutEffect, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Still } from './motion';

// Object-position is the entrance in each source image. Keep the corresponding
// point fixed during cover cropping and align the lighting to that same crop.
function frameShrine(stage: HTMLElement) {
  const camera = stage.querySelector<HTMLElement>('.gate-camera')!;
  const image = camera.querySelector<HTMLImageElement>('.shrine')!;
  const details = camera.querySelector<HTMLElement>('.gate-details')!;
  let active = true;
  let decoded = '';

  function measure() {
    if (!decoded || decoded !== image.currentSrc || !image.naturalWidth) return;
    const { clientWidth: w, clientHeight: h } = camera;
    const cover = Math.max(w / image.naturalWidth, h / image.naturalHeight);
    const width = image.naturalWidth * cover;
    const height = image.naturalHeight * cover;
    const [fx, fy] = getComputedStyle(image)
      .objectPosition.split(' ')
      .map((v) => parseFloat(v) / 100);
    const left = (w - width) * fx;
    const top = (h - height) * fy;
    Object.assign(details.style, {
      width: width + 'px',
      height: height + 'px',
      left: left + 'px',
      top: top + 'px',
      visibility: 'visible',
    });
    // Bias the pivot beyond the doorway to draw it inward. A pivot inside
    // the viewport guarantees coverage for every scale >= 1, including reverse.
    const pivot = (point: number, extent: number) =>
      gsap.utils.clamp(0, extent, point + (point - extent / 2));
    const x = pivot(left + width * fx, w);
    const y = pivot(top + height * fy, h);
    camera.style.transformOrigin = x + 'px ' + y + 'px';
  }

  async function decode() {
    const src = image.currentSrc;
    if (!src) return;
    try {
      await image.decode();
    } catch {
      // A responsive source swap can cancel the previous decode.
      if (!image.complete || !image.naturalWidth) return;
    }
    if (!active || image.currentSrc !== src) return;
    decoded = src;
    measure();
  }

  const observer = new ResizeObserver(measure);
  observer.observe(camera);
  image.addEventListener('load', decode);
  if (image.complete) void decode();
  return () => {
    active = false;
    observer.disconnect();
    image.removeEventListener('load', decode);
  };
}

const pushEase = (t: number) => t * t;

function atmosphere(stage: HTMLElement, light: boolean) {
  const q = gsap.utils.selector(stage);
  const ambient = gsap.timeline({ paused: true, defaults: { repeat: -1 } });
  ambient.to(
    q('.moon-shadow i'),
    {
      xPercent: 32,
      duration: 27,
      ease: 'sine.inOut',
      yoyo: true,
    },
    0,
  );
  q('.forest-fog i').forEach((el, i) => {
    ambient.fromTo(
      el,
      { xPercent: -12 },
      {
        xPercent: 18,
        duration: 21 - i * 6,
        yoyo: true,
        ease: 'sine.inOut',
      },
      0,
    );
  });
  q('.lantern-halo i').forEach((el, i) => {
    ambient.to(
      el,
      {
        keyframes: {
          opacity: [0.83, 0.98, 0.74, 0.92, 0.86, 0.99, 0.83],
          easeEach: 'sine.inOut',
        },
        duration: 3.7 + i * 0.87,
        ease: 'none',
      },
      0,
    );
  });
  q('.lantern-halo b').forEach((el, i) => {
    if (light && i % 2) return;
    ambient.fromTo(
      el,
      { x: 0, y: 0, opacity: 0 },
      {
        keyframes: {
          x: [0, 5, -2, 12 + i],
          y: [0, -18, -36, -59 - i * 2],
          opacity: [0, 0.7, 0.35, 0],
        },
        duration: 3 + (i % 4),
        ease: 'none',
        repeatDelay: 1,
      },
      (i * 0.71) % 3,
    );
  });
  q('.falling-maples > div').forEach((el, i) => {
    if (light && i % 2) return;
    const leaf = el.firstElementChild;
    const duration = 11 + ((i * 7) % 10);
    gsap.set(el, {
      left: ((i * 37) % 91) + '%',
      width: (light ? 8 : 12) + ((i * 13) % 18),
      opacity: 0.3 + (i % 5) * 0.07,
    });
    ambient.fromTo(
      leaf,
      { y: '-8svh', rotation: i * 53 },
      {
        y: '108svh',
        rotation: 360 + i * 89,
        duration,
        ease: 'none',
      },
      0,
    );
    ambient.fromTo(
      leaf,
      { x: '-3vw', rotationY: -52 },
      {
        x: '5vw',
        rotationY: 71,
        duration: 2.6 + i * 0.23,
        yoyo: true,
        ease: 'sine.inOut',
      },
      0,
    );
  });
  ambient.time(19);
  return ambient;
}

function crossing(tl: gsap.core.Timeline, stage: HTMLElement, light: boolean) {
  const leaves = Array.from(
    stage.querySelectorAll<SVGElement>('.crossing svg'),
  );
  leaves.forEach((leaf, i) => {
    const near = i >= leaves.length - 3;
    if (light && i % 2 === 0) return;
    const at = near ? 78 + (i - 15) * 1.35 : 74 + ((i * 7) % 13) * 0.6;
    const flight = near ? 6.5 : 7.75 + (i % 3) * 0.8;
    const size = near ? (light ? 42 : 29) + (i - 15) * 9 : 3 + ((i * 7) % 12);
    const y = near ? 27 + (i - 15) * 28 : 18 + ((i * 41) % 91);
    gsap.set(leaf, {
      width: size + 'vmax',
      top: y + '%',
      xPercent: -50,
      yPercent: -50,
    });
    tl.fromTo(
      leaf,
      { x: '-36vw', y: '9vh', rotation: 35 * i, rotationY: -58 },
      {
        x: '136vw',
        y: -((i % 5) * 7 + 5) + 'vh',
        rotation: 35 * i + 230,
        rotationY: 65,
        duration: flight,
        ease: 'power1.inOut',
      },
      at,
    )
      .to(leaf, { opacity: near ? 0.86 : 0.76, duration: flight * 0.27 }, at)
      .to(leaf, { opacity: 0, duration: flight * 0.4 }, at + flight * 0.55);
  });
}

const approachStart = 15;
const approachDuration = 70;
const emberStart = 76;
const controlsStart = 97.4;

function awaken(
  tl: gsap.core.Timeline,
  stage: HTMLElement,
  project: HTMLElement,
  zoom: number,
) {
  const q = gsap.utils.selector(project);
  const terminal = project.querySelector<HTMLElement>('.consoleArt')!;
  const marker = terminal.querySelector('em')!;
  const panel = project.querySelector('.showcase')!;
  const lamp = stage.querySelector<HTMLElement>('.lamp-2')!;
  const camera = stage.querySelector<HTMLElement>('.gate-camera')!;
  const ember = stage.querySelector<HTMLElement>('.last-ember')!;
  // Project the stair lantern at the same cue as the existing ember handoff.
  const source = () => {
    const [x, y] = getComputedStyle(camera)
      .transformOrigin.split(' ')
      .map(parseFloat);
    const details = lamp.parentElement!;
    const scale =
      1 +
      (zoom - 1) * pushEase((emberStart - approachStart) / approachDuration);
    return {
      x: x + (details.offsetLeft + lamp.offsetLeft - x) * scale,
      y: y + (details.offsetTop + lamp.offsetTop - y) * scale,
    };
  };
  // Measure the prompt in its final perspective, independently of typing and pin position.
  const cursor = () => {
    const rect = marker.getBoundingClientRect();
    const viewport = panel.getBoundingClientRect();
    return {
      x: rect.left - viewport.left + 1,
      y: rect.top - viewport.top + rect.height / 2,
      h: rect.height,
    };
  };
  gsap.set(q('.spawn-meta, .spawn-tools'), { opacity: 0 });
  gsap.set(q('.consoleArt b'), { visibility: 'hidden' });
  gsap.set(q('.consoleArt p > span'), { display: 'none' });
  tl.fromTo(
    ember,
    { x: () => source().x, y: () => source().y, opacity: 0 },
    { opacity: 1, duration: 2 },
    emberStart,
  )
    .to(
      ember,
      {
        x: () => stage.clientWidth * 0.5,
        y: () => stage.clientHeight * 0.48,
        duration: 8.5,
        ease: 'sine.inOut',
      },
      77.5,
    )
    .to(
      ember,
      {
        x: () => cursor().x,
        y: () => cursor().y,
        color: '#aef7bf',
        duration: 6,
        ease: 'sine.inOut',
      },
      86,
    )
    .to(
      ember,
      { width: 2, height: () => cursor().h, borderRadius: 0, duration: 2.5 },
      89.5,
    )
    .fromTo(terminal, { opacity: 0 }, { opacity: 1, duration: 3.4 }, 89.3)
    .set(q('.consoleArt b'), { visibility: 'visible' }, 92)
    .to(ember, { opacity: 0, duration: 0.6 }, 92);
  const typing = [
    0, 0.23, 0.48, 0.68, 0.93, 1.05, 1.44, 1.74, 1.92, 2.16, 2.39, 2.6,
  ];
  q('.consoleArt p > span').forEach((letter, i) => {
    tl.set(letter, { display: 'inline' }, 92.5 + typing[i]);
  });
  tl.to(
    q('.consoleArt b'),
    { opacity: 0, yoyo: true, repeat: 3, duration: 0.2 },
    95.15,
  );
  const folders = q('.folder');
  const branches = q('.branch');
  gsap.set(folders, { opacity: 0 });
  gsap.set(branches, { strokeDashoffset: 1 });
  gsap.set(q('.file-row'), { opacity: 0 });
  gsap.set(terminal, { '--reflection': 0 });
  tl.to(folders[0], { opacity: 1, duration: 0.48 }, 95.95);
  branches.forEach((branch, i) => {
    const start = i < 4 ? 96.36 + i * 0.15 : 97.65 + (i - 4) * 0.16;
    tl.to(branch, { strokeDashoffset: 0, duration: 0.76 }, start).to(
      folders[i + 1],
      { opacity: 1, duration: 0.32 },
      start + 0.72,
    );
  });
  tl.to(q('.file-row'), { opacity: 1, duration: 0.4, stagger: 0.06 }, 99)
    .to(terminal, { '--reflection': 1, duration: 0.88 }, 99.1)
    .fromTo(
      q('.showcase header'),
      { opacity: 0, y: 20 },
      { opacity: 1, y: 0, duration: 2.2, ease: 'power2.out' },
      97.8,
    )
    .fromTo(
      q('.spawn-meta, .spawn-tools'),
      { opacity: 0 },
      { opacity: 1, duration: 100 - controlsStart },
      controlsStart,
    );
}

export function useForest(track: RefObject<HTMLDivElement>) {
  const still = useContext(Still);
  useLayoutEffect(() => frameShrine(track.current!), [track]);
  useLayoutEffect(() => {
    if (still) return;
    const node = track.current!;
    const project = document.getElementById('spawn')!;
    const stage = node.querySelector<HTMLElement>('.passage')!;
    const terminal = project.querySelector<HTMLElement>('.consoleArt')!;
    node.classList.add('live');
    const media = gsap.matchMedia();
    media.add(
      {
        light: '(max-width: 820px), (max-aspect-ratio: 1/1)',
        all: 'all',
      },
      (context) => {
        const light = !!context.conditions?.light;
        const q = gsap.utils.selector(node);
        const ambient = atmosphere(stage, light);
        const zoom = light ? 1.58 : 1.82;
        const tl = gsap.timeline({
          paused: true,
          defaults: { ease: 'sine.inOut' },
        });
        tl.fromTo(
          q('a'),
          { opacity: 0.95, y: 8 },
          { opacity: 1, y: 0, duration: 10 },
          0,
        )
          .to(q('a'), { autoAlpha: 0, duration: 20 }, 30)
          .fromTo(
            q('.gate-camera'),
            { scale: 1, x: 0, y: 0 },
            {
              scale: zoom,
              duration: approachDuration,
              ease: pushEase,
              force3D: true,
            },
            approachStart,
          )
          .fromTo(
            q('.lantern-halo'),
            { opacity: 0.45, scale: 0.75 },
            { opacity: 0.76, scale: 1.12, duration: 51 },
            24,
          )
          .to(
            q('.forest-fog'),
            { xPercent: 10, opacity: 0.56, duration: 28, ease: 'power2.in' },
            54,
          )
          .to(
            q('.falling-maples > div'),
            { x: '34vw', rotation: 62, duration: 28, ease: 'power2.in' },
            53,
          )
          .to(q('.forest-vignette'), { opacity: 0.58, duration: 20 }, 64)
          .to(q('.forest-world'), { opacity: 0, duration: 10 }, 76.5);
        crossing(tl, stage, light);
        awaken(tl, stage, project, zoom);

        let forestVisible = false,
          terminalVisible = false;
        const sync = () => {
          ambient.paused(
            !forestVisible || document.hidden || tl.time() >= 86.5,
          );
          terminal.classList.toggle(
            'caret-live',
            terminalVisible && !document.hidden && tl.time() >= 99.95,
          );
        };
        const observer = new IntersectionObserver((entries) => {
          for (const entry of entries) {
            if (entry.target === stage) forestVisible = entry.isIntersecting;
            else terminalVisible = entry.isIntersecting;
          }
          sync();
        });
        observer.observe(stage);
        observer.observe(terminal);
        document.addEventListener('visibilitychange', sync);
        tl.eventCallback('onUpdate', sync);
        ScrollTrigger.create({
          trigger: node,
          animation: tl,
          start: 'top top',
          end: () => '+=' + (node.offsetHeight - stage.offsetHeight),
          scrub: 1.35,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            project.classList.toggle(
              'approaching',
              self.progress * 100 < controlsStart,
            );
          },
          onRefresh: (self) => {
            project.classList.toggle(
              'approaching',
              self.progress * 100 < controlsStart,
            );
            if (self.progress >= 0.999) tl.progress(1);
            sync();
          },
          onLeave: (self) => {
            self.getTween()?.progress(1);
            tl.progress(1);
            sync();
          },
          onLeaveBack: (self) => self.getTween()?.progress(1),
        });
        return () => {
          observer.disconnect();
          document.removeEventListener('visibilitychange', sync);
          terminal.classList.remove('caret-live');
          project.classList.remove('approaching');
        };
      },
      node,
    );
    return () => {
      media.revert();
      node.classList.remove('live');
    };
  }, [still, track]);
}
