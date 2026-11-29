import { formatCompact, formatFull, isCompacted } from "@mugloar/ui/lib/format";
import { expect, test } from "vitest";

test("abbreviates thousands, millions, billions and trillions", () => {
  expect(formatCompact(1_000)).toBe("1K");
  expect(formatCompact(12_219)).toBe("12.2K");
  expect(formatCompact(1_234_567)).toBe("1.2M");
  expect(formatCompact(3_000_000_000)).toBe("3B");
  expect(formatCompact(4_560_000_000_000)).toBe("4.6T");
});

test("only numbers from a thousand up are abbreviated", () => {
  expect(isCompacted(999)).toBe(false);
  expect(isCompacted(1_000)).toBe(true);
});

test("full numbers are grouped", () => {
  expect(formatFull(1_234_567)).toBe("1,234,567");
  expect(formatFull(8.64)).toBe("8.6");
});
