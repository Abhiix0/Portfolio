import { useContext, useLayoutEffect, type RefObject } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Still, chapterProgress, handoff } from './motion';

const mix = (a: number, b: number, t: number) => a + (b - a) * t;
type Box = { x: number; y: number; w: number; h: number };

function bounds(element: Element, origin: DOMRect): Box {
  const b = element.getBoundingClientRect();
  return {
    x: b.left - origin.left + b.width / 2,
    y: b.top - origin.top + b.height / 2,
    w: b.width / 2,
    h: b.height / 2,
  };
}

// Flatten the folder tab as the rest of the outline grows into a system node.
function outline({ x, y, w, h }: Box, t: number) {
  const l = x - w,
    r = x + w,
    top = y - h,
    bottom = y + h;
  const radius = Math.min(w, h) * mix(0.2, 0.09, t);
  const lip = top + h * 0.34 * (1 - t);
  return `M${l} ${top + radius}Q${l} ${top} ${l + radius} ${top}H${x - w * 0.3}L${x} ${lip}H${r - radius}Q${r} ${lip} ${r} ${lip + radius}V${bottom - radius}Q${r} ${bottom} ${r - radius} ${bottom}H${l + radius}Q${l} ${bottom} ${l} ${bottom - radius}Z`;
}

function connection(root: Box, child: Box, t: number) {
  const x = root.x,
    y = root.y + root.h;
  const a = child.x,
    b = child.y - child.h * mix(0.7, 1, t);
  const mid = mix((y + b) / 2, y + (b - y) * 0.51, t);
  const bend = (x - a) * 0.05 * t;
  return `M${x} ${y}V${mix(y, mid, t)}C${x} ${mid} ${a + bend} ${mid} ${a + bend} ${mix(b, mid, t)}Q${a} ${mix(b, mid, t)} ${a} ${mix(b, mid + child.h * 0.29, t)}V${b}`;
}

function topology(spawn: HTMLElement, havoc: HTMLElement) {
  const overlay = spawn.querySelector<SVGSVGElement>('.topology')!;
  const boxes = overlay.querySelectorAll('.morph-node');
  const paths = overlay.querySelectorAll('.morph-line');
  const source = spawn.querySelectorAll('.directory .folder');
  const target = havoc.querySelectorAll('.fault rect');
  let pairs: { from: Box; to: Box }[] | undefined;
  return {
    reset() {
      pairs = undefined;
    },
    render(t: number) {
      if (!pairs) {
        const start = spawn.getBoundingClientRect();
        const end = havoc.getBoundingClientRect();
        pairs = Array.from(target, (rect, i) => ({
          from: bounds(source[i], start),
          to: bounds(rect, end),
        }));
      }
      const nodes = pairs.map(({ from, to }) => ({
        x: mix(from.x, to.x, t),
        y: mix(from.y, to.y, t),
        w: mix(from.w, to.w, t),
        h: mix(from.h, to.h, t),
      }));
      nodes.forEach((node, i) => {
        boxes[i].setAttribute('d', outline(node, t));
        if (i) paths[i - 1].setAttribute('d', connection(nodes[0], node, t));
      });
    },
  };
}

export function useSpawnTransition(root: RefObject<HTMLDivElement>) {
  const still = useContext(Still);
  useLayoutEffect(() => {
    if (still) return;
    const work = root.current!;
    const project = work.querySelector<HTMLElement>('#spawn')!;
    const spawn = project.querySelector<HTMLElement>('.showcase')!;
    const havoc = work.querySelector<HTMLElement>('#havoc .showcase')!;
    const stage = topology(spawn, havoc);
    const q = gsap.utils.selector(spawn);
    const destination = gsap.utils.selector(havoc);
    work.classList.add('handoff');
    const context = gsap.context(() => {
      const motion = { progress: 0 };
      const tl = gsap.timeline({
        paused: true,
        defaults: { ease: 'sine.inOut' },
      });
      const weak = q('.directory[data-index="7"]');
      const worker = q('.directory[data-index="3"]');
      const dim = q('.directory:nth-child(n+5):not([data-index="7"])');
      const live = q('.spawn-left, .tools-exit');
      const arrival = work.querySelector('#havoc .run-controls')!;
      const exit = q('.directory-tree');
      const labels = destination('.fault text');
      const timeline = destination('.fault .phase-mark');
      gsap.set([arrival, ...destination('header,.study,.fault,.readout')], {
        opacity: 0,
      });
      gsap.set(labels, { opacity: 0 });
      gsap.set(timeline, { opacity: 0 });

      tl.to(exit, { scale: 1.05, transformOrigin: '50% 48%', duration: 24 }, 0)
        .to(weak, { opacity: 0.48, duration: 1.3, yoyo: true, repeat: 3 }, 20)
        .to(weak, { '--alarm': '#ffb465', duration: 5 }, 20)
        .to(
          q('.signal'),
          { strokeDashoffset: 0, duration: 10, ease: 'none' },
          26,
        )
        .to(worker, { '--alarm': '#ffb465', duration: 6 }, 31)
        .to(live, { opacity: 0, duration: 16 }, 25)
        .to(dim, { opacity: 0.36, duration: 16 }, 30)
        .to([weak[0], worker[0]], { '--alarm': '#ff7669', duration: 8 }, 40)
        .to(
          q('.surge'),
          { strokeDashoffset: 0, duration: 11, ease: 'none' },
          44,
        )
        .to(
          spawn,
          {
            '--frame': 0,
            '--floor': '#c433334d',
            backgroundColor: '#100d0e',
            duration: 19,
          },
          41,
        )
        .to([...dim, ...weak], { opacity: 0, duration: 10 }, 50)
        .to(q('.file-row > g'), { opacity: 0, duration: 11 }, 50)
        .to(q('.topology'), { opacity: 1, duration: 3 }, 60)
        .to(exit, { opacity: 0, duration: 3 }, 60)
        .to(spawn, { '--floor': '#b2242400', duration: 13 }, 62)
        .to(motion, { progress: 1, duration: 21 }, 64)
        .to(spawn, { backgroundColor: 'rgba(16,13,14,0)', duration: 14 }, 82)
        .to(destination('.study'), { opacity: 1, duration: 11 }, 84)
        .to(destination('.fault'), { opacity: 1, duration: 4 }, 85)
        .to(q('.topology'), { opacity: 0, duration: 4 }, 85)
        .to(labels, { opacity: 1, duration: 3, stagger: 0.35 }, 87)
        .fromTo(
          destination('.worker rect'),
          { opacity: 1 },
          { opacity: 0.52, duration: 0.85, repeat: 3, yoyo: true },
          87,
        )
        .fromTo(
          destination('.workspace'),
          { opacity: 0 },
          { opacity: 1, duration: 8 },
          88,
        )
        .fromTo(
          destination('.fracture'),
          { opacity: 0 },
          { opacity: 0.65, duration: 2, repeat: 1, yoyo: true },
          90,
        )
        .fromTo(
          destination('h2'),
          { skewX: -1.8 },
          { skewX: 0, duration: 3 },
          91,
        )
        .fromTo(
          destination('.motto'),
          { clipPath: 'inset(100% 0 0)', y: 6 },
          { clipPath: 'inset(0% 0 0)', y: 0, duration: 6 },
          93,
        )
        .to(timeline, { opacity: 1, duration: 4, stagger: 0.75 }, 89)
        .fromTo(
          destination('header'),
          { y: 15 },
          { opacity: 1, y: 0, duration: 8 },
          91,
        )
        .to(destination('.readout'), { opacity: 1, duration: 5 }, 95)
        .to(arrival, { opacity: 1, duration: 5 }, 95);

      let rendered = -1;
      function sync() {
        const time = tl.time();
        project.classList.toggle('departing', time > 20);
        work.classList.toggle('at-havoc', time >= 95);
        if (time >= 59 && time <= 90 && rendered !== motion.progress) {
          stage.render(motion.progress);
          rendered = motion.progress;
        }
      }
      tl.eventCallback('onUpdate', sync);
      ScrollTrigger.create({
        trigger: project,
        start: 'top top',
        endTrigger: '#havoc',
        end: 'top top',
        animation: tl,
        scrub: 0.65,
        onRefresh: (self) => {
          stage.reset();
          rendered = -1;
          tl.progress(chapterProgress(self));
          sync();
        },
        ...handoff,
      });
    }, work);
    return () => {
      context.revert();
      project.classList.remove('departing');
      work.classList.remove('handoff', 'at-havoc');
    };
  }, [root, still]);
}
