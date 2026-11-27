import { expect, test } from "vitest";
import { ReputationTracker } from "./reputation-tracker";

test("averages the change each attempt kind causes, starting from neutral", () => {
  const tracker = new ReputationTracker();
  tracker.attempted("steal & share OK");
  tracker.checked({ people: 1, state: -2, underworld: 0 });
  tracker.attempted("steal & share FAIL");
  tracker.checked({ people: 1, state: -2, underworld: 0 });
  tracker.attempted("steal & share OK");
  tracker.checked({ people: 2, state: -4, underworld: 0 });

  expect(tracker.averageChangePerAttempt()).toEqual({
    "steal & share OK": { attempts: 2, people: 1, state: -2, underworld: 0 },
    "steal & share FAIL": { attempts: 1, people: 0, state: 0, underworld: 0 },
  });
});

test("ignores changes that more than one attempt could have caused", () => {
  const tracker = new ReputationTracker();
  tracker.attempted("defend OK");
  tracker.attempted("sell OK");
  expect(tracker.attemptsSinceCheck).toBe(2);

  tracker.checked({ people: 0.1, state: 0, underworld: 0 });

  expect(tracker.averageChangePerAttempt()).toEqual({});
  expect(tracker.attemptsSinceCheck).toBe(0);
});
