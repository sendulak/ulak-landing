import { clamp01, lerp } from './spring';

const FULL_SECONDS = 3.6;
const SHORTEST_SECONDS = 0.7;
const DOWN_KEYS = new Set(['ArrowDown', 'PageDown']);
const UP_KEYS = new Set(['ArrowUp', 'PageUp']);

type Direction = 1 | -1;

/**
 * One scroll plays the whole pinned section, down or up.
 * It only answers a person's own wheel, swipe or key, so links and the scrollbar still work as usual.
 */
export function autoScroll(track: HTMLElement): void {
  let raf = 0;
  let heading: Direction | 0 = 0;
  /** Extra scrolling from the person while it plays, in seconds of playback. */
  let push = 0;
  let touchY = 0;
  let swipe = 0;

  const bounds = () => {
    const start = track.getBoundingClientRect().top + scrollY;
    return { start, end: start + track.offsetHeight - innerHeight };
  };

  const stop = (): void => {
    cancelAnimationFrame(raf);
    raf = 0;
    heading = 0;
    push = 0;
  };

  /** False when the section has nothing left to play in this direction. */
  const canPlay = (direction: Direction): boolean => {
    const { start, end } = bounds();
    if (end - start < 100) return false;
    return direction > 0 ? scrollY >= start - 1 && scrollY < end - 2 : scrollY > start + 2 && scrollY <= end + 1;
  };

  const play = (direction: Direction): void => {
    if (heading === direction) return;
    stop();
    heading = direction;
    const { start, end } = bounds();
    const from = scrollY;
    const to = direction > 0 ? end : start;
    const seconds = Math.max(SHORTEST_SECONDS, (FULL_SECONDS * Math.abs(to - from)) / (end - start));
    let elapsed = 0;
    let last = performance.now();
    const step = (now: number): void => {
      const dt = Math.min(0.05, Math.max(0, now - last) / 1000);
      last = now;
      const extra = push * (1 - Math.exp(-dt * 10));
      push -= extra;
      elapsed += dt + extra;
      const t = clamp01(elapsed / seconds);
      // Moves at full speed from the first frame and only slows down at the end.
      const eased = Math.sin((t * Math.PI) / 2);
      scrollTo({ top: lerp(from, to, eased), behavior: 'instant' });
      if (t < 1) raf = requestAnimationFrame(step);
      else stop();
    };
    raf = requestAnimationFrame(step);
  };

  addEventListener('wheel', (event) => {
    if (event.ctrlKey || Math.abs(event.deltaY) <= Math.abs(event.deltaX)) return;
    const direction: Direction = event.deltaY > 0 ? 1 : -1;
    if (!heading && !canPlay(direction)) return;
    event.preventDefault();
    if (!heading || (direction !== heading && Math.abs(event.deltaY) >= 4)) play(direction);
    // Scrolling harder makes it play faster, so the page never feels stuck.
    else if (direction === heading) push = Math.min(1, push + Math.abs(event.deltaY) / 1500);
  }, { passive: false });

  addEventListener('touchstart', (event) => {
    stop();
    touchY = event.touches[0].clientY;
    swipe = 0;
  }, { passive: true });
  addEventListener('touchmove', (event) => {
    swipe = event.touches.length === 1 ? touchY - event.touches[0].clientY : 0;
  }, { passive: true });
  addEventListener('touchend', () => {
    if (Math.abs(swipe) < 24) return;
    const direction: Direction = swipe > 0 ? 1 : -1;
    if (canPlay(direction)) play(direction);
  }, { passive: true });

  addEventListener('keydown', (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return stop();
    const onControl = event.target instanceof Element && event.target.closest('a, button, input, textarea, select, [contenteditable]');
    const space = event.key === ' ' && !onControl;
    const direction = DOWN_KEYS.has(event.key) || (space && !event.shiftKey) ? 1 : UP_KEYS.has(event.key) || space ? -1 : 0;
    if (!direction) return stop();
    if (heading !== direction && !canPlay(direction)) return stop();
    event.preventDefault();
    play(direction);
  });

  // Pressing the mouse, on the page or the scrollbar, hands control back.
  addEventListener('mousedown', stop, { passive: true });
  addEventListener('resize', stop, { passive: true });
}
