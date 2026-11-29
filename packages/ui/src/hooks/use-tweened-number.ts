import { useEffect, useRef, useState } from "react";

const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const easeOutCubic = (progress: number) => 1 - (1 - progress) ** 3;

export function useTweenedNumber(target: number, durationMs = 450): number {
  const [shown, setShown] = useState(target);
  const shownRef = useRef(target);
  const reducedMotion = prefersReducedMotion();

  useEffect(() => {
    const from = shownRef.current;
    if (from === target) return undefined;
    if (reducedMotion) {
      shownRef.current = target;
      return undefined;
    }

    const startedAt = performance.now();
    let frame = requestAnimationFrame(function step(now) {
      const progress = Math.min(Math.max((now - startedAt) / durationMs, 0), 1);
      const next = Math.round(from + (target - from) * easeOutCubic(progress));
      shownRef.current = next;
      setShown(next);
      if (progress < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [target, durationMs, reducedMotion]);

  return reducedMotion ? target : shown;
}
