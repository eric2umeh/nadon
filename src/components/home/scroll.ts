"use client";

import { useEffect, useRef, useSyncExternalStore, type RefObject } from "react";

export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));
export const span = (v: number, from: number, to: number) => clamp((v - from) / (to - from));
export const smooth = (v: number) => {
  const t = clamp(v);
  return t * t * (3 - 2 * t);
};
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

const REDUCED = "(prefers-reduced-motion: reduce)";

function subscribeReduced(cb: () => void) {
  const mq = window.matchMedia(REDUCED);
  mq.addEventListener("change", cb);
  return () => mq.removeEventListener("change", cb);
}

export function useReducedMotion() {
  return useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(REDUCED).matches,
    () => false,
  );
}

export function headerOffset() {
  const header = document.querySelector<HTMLElement>("[data-home-header]");
  return header?.offsetHeight ?? 0;
}

/** Distance a pinned section can scroll while its stage stays fixed. */
export function pinDistance(section: HTMLElement) {
  const stage = section.firstElementChild as HTMLElement | null;
  const stageH = stage?.offsetHeight ?? window.innerHeight;
  return Math.max(section.offsetHeight - stageH, 1);
}

/**
 * Calls `onFrame` with a smoothed 0–1 progress for a pinned section.
 * Only runs animation frames while the value is settling.
 */
export function usePinnedProgress(
  ref: RefObject<HTMLElement | null>,
  onFrame: (progress: number) => void,
  enabled = true,
) {
  const frameCb = useRef(onFrame);
  useEffect(() => {
    frameCb.current = onFrame;
  });

  useEffect(() => {
    const section = ref.current;
    if (!section || !enabled) return;

    let raf = 0;
    let last = 0;
    let current = -1;
    let visible = true;

    const target = () => {
      const top = section.getBoundingClientRect().top - headerOffset();
      return clamp(-top / pinDistance(section));
    };

    const tick = (now: number) => {
      raf = 0;
      const goal = target();
      const dt = last ? Math.min(now - last, 64) : 16;
      last = now;
      if (current < 0 || Math.abs(goal - current) > 0.35) current = goal;
      else current += (goal - current) * (1 - Math.exp(-dt / 90));
      if (Math.abs(goal - current) < 0.0004) current = goal;
      frameCb.current(current);
      if (current !== goal) raf = requestAnimationFrame(tick);
      else last = 0;
    };

    const schedule = () => {
      if (!raf && visible) raf = requestAnimationFrame(tick);
    };
    const force = () => {
      current = target();
      frameCb.current(current);
    };

    const io = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible) schedule();
        else force();
      },
      { rootMargin: "200px 0px" },
    );
    io.observe(section);
    force();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", force);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", force);
    };
  }, [ref, enabled]);
}

export function scrollToProgress(section: HTMLElement, progress: number) {
  const top = window.scrollY + section.getBoundingClientRect().top - headerOffset();
  window.scrollTo({ top: top + pinDistance(section) * progress, behavior: "smooth" });
}
