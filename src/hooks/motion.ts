import { createContext } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
export const Still = createContext(false);

// Finish skipped chapters immediately. At an adjacent boundary let the scrub
// catch up briefly so a small wheel reversal can still change its direction.
function settle(trigger: ScrollTrigger) {
  const tween = trigger.getTween();
  if (!tween) return;
  const distance = Math.abs(
    trigger.scroll() - (trigger.progress === 1 ? trigger.end : trigger.start),
  );
  const skipped =
    Math.abs(trigger.progress - (trigger.animation?.progress() ?? 0)) > 0.52;
  if (distance > innerHeight * 0.25 || skipped) tween.progress(1);
  else tween.timeScale(Math.max(1, tween.duration() / 0.32));
}
function resume(trigger: ScrollTrigger) {
  trigger.getTween()?.timeScale(1);
}
// Section offsets can be fractional while the scroller and ScrollTrigger
// round independently. Resolve only the terminal pixel, after scrubbing.
export function chapterProgress(trigger: ScrollTrigger) {
  const { start, end, progress } = trigger;
  const distance = end - start;
  if (distance > 2) {
    if (progress * distance <= 1) return 0;
    if ((1 - progress) * distance <= 1) return 1;
  }
  return progress;
}

export const handoff = {
  onScrubComplete(trigger: ScrollTrigger) {
    if (!trigger.vars.endTrigger) return;
    const progress = chapterProgress(trigger);
    if (progress !== trigger.progress) trigger.animation?.progress(progress);
  },
  onLeave: settle,
  onLeaveBack: settle,
  onEnter: resume,
  onEnterBack: resume,
};

// ScrollTrigger caches these bounds between refreshes. Avoid a layout read
// and a React state dispatch on each scroll event in the interactive scenes.
export function observeChapter(
  chapter: Element,
  before: number,
  after: number,
  change: (active: boolean) => void,
) {
  let last: boolean | undefined;
  const sync = (trigger: ScrollTrigger) => {
    const active = !!trigger.isActive && !document.hidden;
    if (active !== last) {
      last = active;
      change(active);
    }
  };
  const trigger = ScrollTrigger.create({
    trigger: chapter,
    start: 'top ' + before + '%',
    end: 'top -' + after + '%',
    onToggle: sync,
    onRefresh: sync,
  });
  const visibility = () => sync(trigger);
  visibility();
  document.addEventListener('visibilitychange', visibility);
  return () => {
    trigger.kill();
    document.removeEventListener('visibilitychange', visibility);
  };
}
