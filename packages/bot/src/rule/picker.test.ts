import { expect, test } from "vitest";
import { easy, testSituation } from "../test-fixtures";
import { available, picker } from "./picker";

const firstJob = picker("firstJob", ({ messages }) => messages[0]);

test("a picker picks something or nothing from the situation", () => {
  expect(firstJob.name).toBe("firstJob");
  expect(firstJob.pick(testSituation({}, [easy]))).toBe(easy);
  expect(firstJob.pick(testSituation())).toBeUndefined();
});

test("available tells whether a picker finds something", () => {
  expect(available(firstJob).name).toBe("available(firstJob)");
  expect(available(firstJob).holds(testSituation({}, [easy]))).toBe(true);
  expect(available(firstJob).holds(testSituation())).toBe(false);
});
