#!/usr/bin/env python3
"""Calibrate the estimated success chance of every probability label from the game logs.

Reads apps/cli/logs/games/*.json and apps/cli/logs/games.txt, prints the result, writes nothing.
Run from the repository root: python3 scripts/calibrate_success_chances.py
"""

import glob
import json
import math
import re
from collections import Counter, defaultdict
from pathlib import Path

LOGS = Path(__file__).resolve().parent.parent / "apps" / "cli" / "logs"
DIAMOND_STEAL = "steal diamond"
Z_95 = 1.96

OLD_TEXT_SOLVE = re.compile(r'SOLVE (OK|FAIL)\s+"([^"]+)" \[([^\]]+)\]')
NEW_TEXT_SOLVE = re.compile(r"^t\d+\s+solve\s+(OK|FAIL)\s+(.+?)\s{2,}(\S.*?)\s{2,}reward")


def attempts_from_json_logs():
    for path in sorted(glob.glob(str(LOGS / "games" / "*.json"))):
        for turn in json.loads(Path(path).read_text())["turns"]:
            if turn["action"]["kind"] != "solve":
                continue
            ad = turn["board"][turn["action"]["ad"]]
            yield ad["probability"], ad["type"], turn["success"]


def attempts_from_text_log():
    text_log = LOGS / "games.txt"
    if not text_log.exists():
        return
    for line in text_log.read_text().splitlines():
        match = OLD_TEXT_SOLVE.search(line) or NEW_TEXT_SOLVE.search(line)
        if match:
            outcome, label, ad_type = match.groups()
            yield label.strip(), ad_type.strip(), outcome == "OK"


def label_moves_on_level_up():
    moves = Counter()
    for path in sorted(glob.glob(str(LOGS / "games" / "*.json"))):
        turns = json.loads(Path(path).read_text())["turns"]
        for before, after in zip(turns, turns[1:]):
            if after["level"] <= before["level"]:
                continue
            labels_after = {(ad["text"], ad["reward"]): ad["probability"] for ad in after["board"]}
            for ad in before["board"]:
                label_after = labels_after.get((ad["text"], ad["reward"]))
                if label_after and label_after != ad["probability"]:
                    moves[(ad["probability"], label_after)] += 1
    return moves


def safest_first_order(moves, labels):
    safer_than = defaultdict(set)
    for (riskier, safer), _ in moves.items():
        safer_than[riskier].add(safer)
    def safer_count(label):
        seen, stack = set(), [label]
        while stack:
            for safer in safer_than[stack.pop()]:
                if safer not in seen:
                    seen.add(safer)
                    stack.append(safer)
        return len(seen)
    return sorted(labels, key=safer_count)


def wilson_interval(successes, attempts):
    if attempts == 0:
        return 0.0, 1.0
    rate = successes / attempts
    denominator = 1 + Z_95**2 / attempts
    centre = (rate + Z_95**2 / (2 * attempts)) / denominator
    margin = Z_95 * math.sqrt(rate * (1 - rate) / attempts + Z_95**2 / (4 * attempts**2)) / denominator
    return max(0.0, centre - margin), min(1.0, centre + margin)


def pool_adjacent_violators(rates_safest_first, weights):
    blocks = [[rate, weight, 1] for rate, weight in zip(rates_safest_first, weights)]
    merged = []
    for block in blocks:
        merged.append(block)
        while len(merged) > 1 and merged[-2][0] < merged[-1][0]:
            right, left = merged.pop(), merged.pop()
            weight = left[1] + right[1]
            merged.append([(left[0] * left[1] + right[0] * right[1]) / weight, weight, left[2] + right[2]])
    calibrated = []
    for rate, _, size in merged:
        calibrated.extend([rate] * size)
    return calibrated


def main():
    counts = defaultdict(lambda: [0, 0])
    for label, ad_type, success in [*attempts_from_json_logs(), *attempts_from_text_log()]:
        if ad_type == DIAMOND_STEAL:
            continue
        counts[label][0] += 1
        counts[label][1] += int(success)

    order = safest_first_order(label_moves_on_level_up(), list(counts))
    observed = [counts[label][1] / counts[label][0] for label in order]
    calibrated = pool_adjacent_violators(observed, [counts[label][0] for label in order])

    print("Attempts per label (diamond steals left out, they always fail):\n")
    print(f"{'label':20} {'successes':>9} {'attempts':>8} {'observed':>9} {'95% range':>13} {'calibrated':>10}")
    for label, rate, chance in zip(order, observed, calibrated):
        attempts, successes = counts[label]
        low, high = wilson_interval(successes, attempts)
        print(f"{label:20} {successes:>9} {attempts:>8} {rate:>9.0%} {low:>6.0%}-{high:<6.0%} {chance:>10.0%}")

    print("\nOrder comes from how labels move when the dragon levels up; calibrated chances never rise")
    print("from a safer label to a riskier one (neighbours that break the order are averaged).\n")
    print("const ESTIMATED_SUCCESS_CHANCE: Record<string, number> = {")
    for label, chance in zip(order, calibrated):
        key = label if label.isidentifier() else json.dumps(label)
        print(f"  {key}: {chance:.2f},")
    print("};")


if __name__ == "__main__":
    main()
