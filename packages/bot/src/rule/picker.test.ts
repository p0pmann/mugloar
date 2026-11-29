import { expect, test } from "vitest";
import type { Situation } from "../action";
import { easy, testSituation } from "../test-fixtures";
import { available } from "./picker";

const firstJob = ({ messages }: Situation) => messages[0];

test("a picker picks something or nothing from the situation", () => {
  expect(firstJob.name).toBe("firstJob");
  expect(firstJob(testSituation({}, [easy]))).toBe(easy);
  expect(firstJob(testSituation())).toBeUndefined();
});

test("available tells whether a picker finds something", () => {
  expect(available(firstJob).name).toBe("available(firstJob)");
  expect(available(firstJob)(testSituation({}, [easy]))).toBe(true);
  expect(available(firstJob)(testSituation())).toBe(false);
});
