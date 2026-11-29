import { expect, test } from "vitest";
import { testSituation } from "../test-fixtures";
import { all, any, not } from "./condition";

const yes = () => true;
const no = () => false;

test("conditions combine with all, any and not", () => {
  const situation = testSituation();
  expect(all(yes, no)(situation)).toBe(false);
  expect(any(yes, no)(situation)).toBe(true);
  expect(not(no)(situation)).toBe(true);
  expect(all(yes, not(any(no, no)))(situation)).toBe(true);
});

test("combined conditions are named with brackets only where the grouping needs them", () => {
  expect(all(yes, no, yes).name).toBe("yes and no and yes");
  expect(all(yes, all(no, yes)).name).toBe("yes and no and yes");
  expect(all(yes, any(no, yes)).name).toBe("yes and (no or yes)");
  expect(any(all(yes, no), yes).name).toBe("(yes and no) or yes");
  expect(not(yes).name).toBe("not yes");
  expect(not(any(yes, no)).name).toBe("not (yes or no)");
});
