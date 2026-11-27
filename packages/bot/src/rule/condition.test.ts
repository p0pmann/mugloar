import { expect, test } from "vitest";
import { testSituation } from "../test-fixtures";
import { condition, not } from "./condition";

const yes = condition("yes", () => true);
const no = condition("no", () => false);

test("conditions combine with and, or and not", () => {
  const situation = testSituation();
  expect(yes.and(no).holds(situation)).toBe(false);
  expect(yes.or(no).holds(situation)).toBe(true);
  expect(not(no).holds(situation)).toBe(true);
  expect(yes.and(not(no.or(no))).holds(situation)).toBe(true);
});

test("combined conditions are named with brackets only where the grouping needs them", () => {
  expect(yes.and(no).and(yes).name).toBe("yes and no and yes");
  expect(yes.and(no.or(yes)).name).toBe("yes and (no or yes)");
  expect(yes.and(no).or(yes).name).toBe("(yes and no) or yes");
  expect(not(yes).name).toBe("not yes");
  expect(not(yes.or(no)).name).toBe("not (yes or no)");
});
