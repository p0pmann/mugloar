import { useTweenedNumber } from "@mugloar/ui/hooks/use-tweened-number";
import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, expect, test, vi } from "vitest";

const mockReducedMotion = (reduce: boolean) =>
  vi.stubGlobal(
    "matchMedia",
    (query: string) =>
      ({
        matches: reduce,
        media: query,
        addEventListener: () => {},
        removeEventListener: () => {},
      }) as unknown as MediaQueryList,
  );

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame", "performance"] });
});

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

test("starts at the current value without animating", () => {
  mockReducedMotion(false);
  const { result } = renderHook(() => useTweenedNumber(42));

  expect(result.current).toBe(42);
});

test("counts towards a new value and lands on it", () => {
  mockReducedMotion(false);
  const { result, rerender } = renderHook(({ value }) => useTweenedNumber(value, 400), {
    initialProps: { value: 0 },
  });

  rerender({ value: 1000 });
  act(() => {
    vi.advanceTimersByTime(100);
  });
  expect(result.current).toBeGreaterThan(0);
  expect(result.current).toBeLessThan(1000);

  act(() => {
    vi.advanceTimersByTime(500);
  });
  expect(result.current).toBe(1000);
});

test("jumps straight to the new value when reduced motion is preferred", () => {
  mockReducedMotion(true);
  const { result, rerender } = renderHook(({ value }) => useTweenedNumber(value), {
    initialProps: { value: 0 },
  });

  rerender({ value: 500 });

  expect(result.current).toBe(500);
});

test("never overshoots backwards when the first frame is stamped before the start", () => {
  mockReducedMotion(false);
  const { result, rerender } = renderHook(({ value }) => useTweenedNumber(value, 400), {
    initialProps: { value: 120 },
  });
  const seen: number[] = [];
  const originalNow = performance.now.bind(performance);
  vi.spyOn(performance, "now").mockImplementation(() => originalNow() + 40);

  rerender({ value: 167 });
  for (let frame = 0; frame < 30; frame++) {
    act(() => {
      vi.advanceTimersByTime(16);
    });
    seen.push(result.current);
  }

  expect(Math.min(...seen)).toBeGreaterThanOrEqual(120);
  expect(seen.at(-1)).toBe(167);
});
