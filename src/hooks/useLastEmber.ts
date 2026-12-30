import { useContext, useLayoutEffect, type RefObject } from 'react';
import { Still } from './motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function useLastEmber(
  ref: RefObject<HTMLDivElement>,
  ambient: RefObject<gsap.core.Timeline | undefined>,
  setActive: (active: boolean) => void,
) {
  const still = useContext(Still);
  useLayoutEffect(() => {
    if (still) return;
    const root = ref.current!;
    const section = root.closest<HTMLElement>('#re-exist')!;
    const contact = document.querySelector<HTMLElement>('#contact')!;
    const traveler = contact.querySelector<HTMLElement>('.traveler')!;
    const bloom = contact.querySelector<HTMLElement>('.light')!;
    const q = gsap.utils.selector(root),
      end = gsap.utils.selector(contact);
    contact.classList.add('arriving');
    const ctx = gsap.context(() => {
      // Cover crops from the right edge on desktop and the center on portrait artwork.
      function measure() {
        const frame = root.getBoundingClientRect();
        const source = q('.reasoning')[0].getBoundingClientRect();
        const portrait = matchMedia('(max-aspect-ratio: 1/1)').matches;
        const ratio = portrait ? 941 / 1672 : 1672 / 941;
        const w = Math.max(frame.width, frame.height * ratio),
          h = w / ratio;
        const x =
          (frame.width - w) * (portrait ? 0.5 : 1) +
          w * (portrait ? 0.856 : 0.928);
        const y = (frame.height - h) * 0.5 + h * (portrait ? 0.765 : 0.553);
        const startX = source.left - frame.left + source.width / 2,
          startY =
            source.top -
            frame.top +
            source.height / 2 -
            Number(gsap.getProperty(q('.evidence-entry')[0], 'y'));
        gsap.set(bloom, { left: x, top: y });
        root.style.setProperty('--origin', startX + 'px ' + startY + 'px');
        return {
          x,
          y,
          startX,
          startY,
          lift: Math.min(frame.height * 0.105, frame.width * 0.12),
        };
      }
      let layout = measure();
      const journey = { t: 0, speed: 1 };
      const setX = gsap.quickSetter(traveler, 'x', 'px'),
        setY = gsap.quickSetter(traveler, 'y', 'px');
      const tl = gsap.timeline({
        paused: true,
        defaults: { ease: 'sine.inOut' },
      });
      tl.to(
        q('.case-copy,.life-labels button'),
        { opacity: 0, duration: 16 },
        2,
      )
        .to(journey, { speed: 0.12, duration: 22 }, 0)
        .to(
          q(
            '.life-line,.life-signal,.simulation-ink,.paper,.focus-current,.glint-exit',
          ),
          { opacity: 0, duration: 18 },
          14,
        )
        .to(q('.case-art'), { '--iris': '0%', duration: 33 }, 17)
        .to(q('.case-art'), { opacity: 0, duration: 13 }, 40)
        .fromTo(
          q('.life-shard'),
          { strokeDashoffset: 0, opacity: 0 },
          { opacity: 0.9, duration: 5, stagger: 1.6 },
          20,
        )
        .to(
          q('.life-shard'),
          {
            strokeDashoffset: -0.975,
            stroke: '#ffbf73',
            duration: 21,
            stagger: 1.7,
          },
          24,
        )
        .to(q('.life-shard'), { opacity: 0, duration: 6 }, 46)
        .to(q('.reasoning'), { opacity: 0, duration: 9 }, 44)
        .fromTo(
          traveler,
          { opacity: 0, scale: 2.1 },
          { opacity: 1, scale: 1, duration: 10 },
          42,
        )
        .to(journey, { t: 1, duration: 22 }, 59)
        .fromTo(
          end('.lantern'),
          { opacity: 0 },
          { opacity: 0.22, duration: 16 },
          64,
        )
        .to(end('.lantern'), { opacity: 1, duration: 12 }, 80)
        .fromTo(
          end('.mountain-mist'),
          { opacity: 0, xPercent: -8 },
          { opacity: 0.34, xPercent: 0, duration: 12 },
          63,
        )
        .to(
          end('.mountain-mist'),
          { opacity: 0, xPercent: 9, duration: 14 },
          75,
        )
        .fromTo(
          end('.leaves svg'),
          { opacity: 0, xPercent: -220, yPercent: -240, rotation: -50 },
          {
            opacity: 0.66,
            xPercent: (i) => (i === 0 ? 360 : 100),
            yPercent: 270,
            rotation: (i) => 60 + i * 52,
            stagger: 2,
            duration: 24,
          },
          64,
        )
        .fromTo(
          bloom,
          { opacity: 0, scale: 0.35 },
          { opacity: 1, scale: 1.6, duration: 8 },
          79,
        )
        .to(bloom, { opacity: 0.65, scale: 1, duration: 8 }, 87)
        .to(traveler, { opacity: 0, scale: 0.4, duration: 6 }, 81)
        .fromTo(
          end('h2 b'),
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 4, stagger: 1.65 },
          91,
        )
        .fromTo(
          end('h2 span'),
          { color: '#eeeae4' },
          { color: '#ff9266', duration: 3 },
          94,
        )
        .fromTo(
          end('a'),
          { opacity: 0, y: 5 },
          { opacity: 1, y: 0, duration: 3, stagger: 0.75 },
          95,
        )
        .fromTo(end('small'), { opacity: 0 }, { opacity: 1, duration: 2 }, 98);

      function sync() {
        const { x, y, startX, startY, lift } = layout;
        const t = journey.t;
        setX(
          startX + (x - startX) * t + Math.sin(2 * Math.PI * t) * lift * 0.14,
        );
        setY(startY + (y - startY) * t - Math.sin(Math.PI * t) * lift);
        ambient.current?.timeScale(journey.speed);
        contact.classList.toggle('landed', tl.time() >= 95);
        section.classList.toggle('quiet', tl.time() > 14);
      }
      tl.eventCallback('onUpdate', sync);
      ScrollTrigger.create({
        trigger: section,
        start: 'top top',
        endTrigger: contact,
        end: 'top top',
        animation: tl,
        scrub: 1.3,
        onRefresh: (self) => {
          layout = measure();
          tl.progress(self.progress);
          sync();
        },
        onLeave: (self) => self.getTween()?.progress(1),
        onLeaveBack: (self) => self.getTween()?.progress(1),
      });
    }, root);
    const visible = () => {
      const top = section.getBoundingClientRect().top;
      setActive(
        !document.hidden &&
          top < innerHeight * 0.22 &&
          top > -innerHeight * 0.26,
      );
    };
    visible();
    window.addEventListener('scroll', visible, { passive: true });
    window.addEventListener('resize', visible);
    document.addEventListener('visibilitychange', visible);
    return () => {
      window.removeEventListener('scroll', visible);
      window.removeEventListener('resize', visible);
      document.removeEventListener('visibilitychange', visible);
      ctx.revert();
      section.classList.remove('quiet');
      contact.classList.remove('arriving', 'landed');
      root.style.removeProperty('--origin');
      traveler.style.removeProperty('transform');
      bloom.style.removeProperty('left');
      bloom.style.removeProperty('top');
    };
  }, [still, ref, ambient, setActive]);
}
