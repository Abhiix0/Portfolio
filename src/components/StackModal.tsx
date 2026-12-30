import { useContext, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { X } from 'lucide-react';
import { skills } from '@/data/skills';
import { Still } from '@/hooks/motion';
import { stackBubbles } from './stackBubbles';
import './stackModal.css';

export function StackModal() {
  const trigger = useRef<HTMLButtonElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const field = useRef<HTMLDivElement>(null);
  const shade = useRef<HTMLDivElement>(null);
  const timeline = useRef<gsap.core.Timeline>();
  const closing = useRef(false);
  const position = useRef(0);
  const still = useContext(Still);

  function stop() {
    timeline.current?.kill();
    timeline.current = undefined;
    field.current?.replaceChildren();
    trigger.current?.style.removeProperty('transform');
  }

  function finish() {
    stop();
    dialog.current!.close();
    closing.current = false;
    trigger.current!.focus({ preventScroll: true });
    window.scrollTo({ top: position.current, behavior: 'instant' });
  }

  useLayoutEffect(() => {
    if (still) timeline.current?.progress(1);
  }, [still]);

  useLayoutEffect(() => {
    const node = dialog.current!;
    return () => {
      stop();
      node.close();
    };
  }, []);

  function open() {
    const node = dialog.current!;
    if (node.open) return;
    const button = trigger.current!;
    const origin = button.getBoundingClientRect();
    position.current = window.scrollY;
    node.toggleAttribute(
      'data-gutter',
      window.innerWidth > document.documentElement.clientWidth,
    );
    node.showModal();
    card.current!.scrollTop = 0;
    if (still) return;
    const groups = node.querySelectorAll('.skill');
    const tl = gsap.timeline({
      onComplete: () => {
        stop();
        gsap.set([card.current, shade.current, ...groups], {
          clearProps: 'transform,opacity',
        });
      },
    });
    timeline.current = tl;
    tl.to(button, { scale: 0.96, duration: 0.075, repeat: 1, yoyo: true }, 0)
      .fromTo(
        shade.current,
        { opacity: 0 },
        { opacity: 1, duration: 0.4, ease: 'sine.inOut' },
        0.1,
      )
      .fromTo(
        card.current,
        { opacity: 0, scale: 0.94, y: 22 },
        { opacity: 1, scale: 1, y: 0, duration: 0.55, ease: 'power3.out' },
        0.35,
      )
      .fromTo(
        groups,
        { opacity: 0, y: 9 },
        { opacity: 1, y: 0, stagger: 0.05, duration: 0.2, ease: 'power2.out' },
        0.6,
      );
    stackBubbles(tl, field.current!, origin, false);
  }

  function close() {
    if (closing.current || !dialog.current!.open) return;
    closing.current = true;
    stop();
    const node = dialog.current!;
    const groups = node.querySelectorAll('.skill');
    const done = () => {
      gsap.set([card.current, shade.current, ...groups], {
        clearProps: 'transform,opacity',
      });
      finish();
    };
    if (still) return done();
    const tl = gsap.timeline({ onComplete: done });
    timeline.current = tl;
    tl.to(
      card.current,
      { opacity: 0, scale: 0.97, y: 10, duration: 0.3, ease: 'power2.in' },
      0,
    ).to(shade.current, { opacity: 0, duration: 0.35 }, 0.05);
    stackBubbles(
      tl,
      field.current!,
      card.current!.getBoundingClientRect(),
      true,
    );
  }

  return (
    <>
      <button
        ref={trigger}
        className="stack-trigger"
        aria-haspopup="dialog"
        onClick={open}
      >
        Full stack
      </button>
      <dialog
        ref={dialog}
        className="stack-modal"
        aria-labelledby="stack-title"
        onCancel={(event) => {
          event.preventDefault();
          close();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
      >
        <div ref={shade} className="stack-shade" aria-hidden />
        <div ref={field} className="stack-burst" aria-hidden />
        <div
          ref={card}
          className="stack-sheet"
          tabIndex={0}
          role="region"
          aria-labelledby="stack-title"
        >
          <header>
            <h3 id="stack-title">Full Stack</h3>
            <button
              type="button"
              aria-label="Close full stack"
              autoFocus
              onClick={close}
            >
              <X size={20} strokeWidth={1.4} />
            </button>
          </header>
          <div className="stack-groups">
            {skills.map(([group, terms]) => (
              <div className="skill" key={group}>
                <h4>{group}</h4>
                <p>
                  {terms.split(', ').map((term, index) => (
                    <span key={term}>
                      {index > 0 && ', '}
                      <span>{term}</span>
                    </span>
                  ))}
                </p>
              </div>
            ))}
          </div>
        </div>
      </dialog>
    </>
  );
}
