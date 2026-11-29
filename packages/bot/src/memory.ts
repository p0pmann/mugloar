import type { AdType } from "@mugloar/game/ad-type";
import { adTypeOf } from "@mugloar/game/ad-type-mapper";
import type { Message, Reputation } from "@mugloar/game/api";
import type { Item } from "@mugloar/game/item";
import { estimateReputationAfterSuccess, STARTING_REPUTATION } from "@mugloar/game/reputation";
import { ReputationTracker, type ReputationTrackerSnapshot } from "./reputation-tracker";

export interface AttemptStats {
  attempts: number;
  successes: number;
}

export interface BotMemorySnapshot {
  attemptsByAdType: [AdType, AttemptStats][];
  itemsBought: [string, number][];
  reputationChanges: ReputationTrackerSnapshot;
  estimatedReputation: Reputation;
  consecutiveWaits: number;
  longestWaitStreak: number;
  shoppedSinceLastAttempt: boolean;
  purchaseFailedSinceLastAttempt: boolean;
}

export class BotMemory {
  readonly attemptsByAdType = new Map<AdType, AttemptStats>();
  readonly itemsBought = new Map<string, number>();
  reputationChanges = new ReputationTracker();
  estimatedReputation: Reputation = STARTING_REPUTATION;
  consecutiveWaits = 0;
  longestWaitStreak = 0;
  shoppedSinceLastAttempt = false;
  purchaseFailedSinceLastAttempt = false;

  static fromSnapshot(snapshot: BotMemorySnapshot): BotMemory {
    const memory = new BotMemory();
    for (const [type, stats] of snapshot.attemptsByAdType) memory.attemptsByAdType.set(type, stats);
    for (const [itemId, count] of snapshot.itemsBought) memory.itemsBought.set(itemId, count);
    memory.reputationChanges = ReputationTracker.fromSnapshot(snapshot.reputationChanges);
    memory.estimatedReputation = snapshot.estimatedReputation;
    memory.consecutiveWaits = snapshot.consecutiveWaits;
    memory.longestWaitStreak = snapshot.longestWaitStreak;
    memory.shoppedSinceLastAttempt = snapshot.shoppedSinceLastAttempt;
    memory.purchaseFailedSinceLastAttempt = snapshot.purchaseFailedSinceLastAttempt;
    return memory;
  }

  snapshot(): BotMemorySnapshot {
    return {
      attemptsByAdType: [...this.attemptsByAdType],
      itemsBought: [...this.itemsBought],
      reputationChanges: this.reputationChanges.snapshot(),
      estimatedReputation: this.estimatedReputation,
      consecutiveWaits: this.consecutiveWaits,
      longestWaitStreak: this.longestWaitStreak,
      shoppedSinceLastAttempt: this.shoppedSinceLastAttempt,
      purchaseFailedSinceLastAttempt: this.purchaseFailedSinceLastAttempt,
    };
  }

  get attemptedSinceReputationCheck(): boolean {
    return this.reputationChanges.attemptsSinceCheck > 0;
  }

  solved(message: Message, success: boolean): void {
    const type = adTypeOf(message);
    const { attempts, successes } = this.attemptsByAdType.get(type) ?? {
      attempts: 0,
      successes: 0,
    };
    this.attemptsByAdType.set(type, {
      attempts: attempts + 1,
      successes: successes + (success ? 1 : 0),
    });
    if (success) {
      this.estimatedReputation = estimateReputationAfterSuccess(this.estimatedReputation, type);
    }
    this.consecutiveWaits = 0;
    this.shoppedSinceLastAttempt = false;
    this.purchaseFailedSinceLastAttempt = false;
    this.reputationChanges.attempted(`${type} ${success ? "OK" : "FAIL"}`);
  }

  bought(item: Item, success: boolean): void {
    if (success) this.itemsBought.set(item.id, (this.itemsBought.get(item.id) ?? 0) + 1);
    else this.purchaseFailedSinceLastAttempt = true;
    this.consecutiveWaits = 0;
    this.shoppedSinceLastAttempt = true;
  }

  checkedReputation(reputation: Reputation): void {
    this.estimatedReputation = reputation;
    this.reputationChanges.checked(reputation);
  }

  waited(reputation: Reputation): void {
    this.checkedReputation(reputation);
    this.consecutiveWaits++;
    this.longestWaitStreak = Math.max(this.longestWaitStreak, this.consecutiveWaits);
  }
}
