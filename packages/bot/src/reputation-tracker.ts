import type { Reputation } from "@mugloar/game/api";
import { STARTING_REPUTATION } from "@mugloar/game/reputation";

export interface AverageReputationChange extends Reputation {
  attempts: number;
}

export interface TotalReputationChange {
  attempts: number;
  total: Reputation;
}

export interface ReputationTrackerSnapshot {
  lastChecked: Reputation;
  attemptKindsSinceCheck: string[];
  changesByAttemptKind: [string, TotalReputationChange][];
}

export class ReputationTracker {
  #lastChecked: Reputation = STARTING_REPUTATION;
  #attemptKindsSinceCheck: string[] = [];
  readonly #changesByAttemptKind = new Map<string, TotalReputationChange>();

  static fromSnapshot(snapshot: ReputationTrackerSnapshot): ReputationTracker {
    const tracker = new ReputationTracker();
    tracker.#lastChecked = snapshot.lastChecked;
    tracker.#attemptKindsSinceCheck = [...snapshot.attemptKindsSinceCheck];
    for (const [attemptKind, change] of snapshot.changesByAttemptKind) {
      tracker.#changesByAttemptKind.set(attemptKind, change);
    }
    return tracker;
  }

  snapshot(): ReputationTrackerSnapshot {
    return {
      lastChecked: this.#lastChecked,
      attemptKindsSinceCheck: [...this.#attemptKindsSinceCheck],
      changesByAttemptKind: [...this.#changesByAttemptKind],
    };
  }

  get attemptsSinceCheck(): number {
    return this.#attemptKindsSinceCheck.length;
  }

  attempted(attemptKind: string): void {
    this.#attemptKindsSinceCheck.push(attemptKind);
  }

  checked(reputation: Reputation): void {
    const [onlyAttemptKind, ...otherAttemptKinds] = this.#attemptKindsSinceCheck;
    if (onlyAttemptKind && otherAttemptKinds.length === 0) {
      this.addChange(onlyAttemptKind, this.#lastChecked, reputation);
    }
    this.#lastChecked = reputation;
    this.#attemptKindsSinceCheck = [];
  }

  averageChangePerAttempt(): Record<string, AverageReputationChange> {
    return Object.fromEntries(
      [...this.#changesByAttemptKind].map(([attemptKind, { attempts, total }]) => [
        attemptKind,
        {
          attempts,
          people: roundToHundredths(total.people / attempts),
          state: roundToHundredths(total.state / attempts),
          underworld: roundToHundredths(total.underworld / attempts),
        },
      ]),
    );
  }

  private addChange(attemptKind: string, before: Reputation, after: Reputation): void {
    const { attempts, total } = this.#changesByAttemptKind.get(attemptKind) ?? {
      attempts: 0,
      total: { people: 0, state: 0, underworld: 0 },
    };
    this.#changesByAttemptKind.set(attemptKind, {
      attempts: attempts + 1,
      total: {
        people: total.people + after.people - before.people,
        state: total.state + after.state - before.state,
        underworld: total.underworld + after.underworld - before.underworld,
      },
    });
  }
}

const roundToHundredths = (value: number) => Math.round(value * 100) / 100;
