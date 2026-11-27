#!/usr/bin/env python3
"""Estimate how every job outcome and every purchase changes reputation, from the game logs.

Each pair of consecutive reputation checks in a game gives one equation: the change between
them is the sum of the effects of everything that happened in between. Solving all of them by
least squares estimates each effect. Games start at neutral reputation, so the start counts as a
check. Reads apps/cli/logs/games/*.json and apps/cli/logs/games.txt, prints, writes nothing.

Run from the repository root: python3 scripts/estimate_reputation_effects.py
"""

import glob
import json
import math
import re
from collections import Counter
from pathlib import Path

LOGS = Path(__file__).resolve().parent.parent / "apps" / "cli" / "logs"
DIMENSIONS = ("people", "state", "underworld")
NEUTRAL = {dimension: 0.0 for dimension in DIMENSIONS}
RIDGE = 1e-6
MIN_SUPPORT = 3

OLD_TYPE_NAMES = {
    "agreement": "reach agreement",
    "biography": "write biography",
    "other: steal": "steal",
    "other: rescue": "rescue",
    "other: kill": "kill",
    "other: help": "fix",
}

KNOWN = {
    "steal & share OK": {"people": 1, "state": -2, "underworld": 0},
    "defend OK": {"people": 0, "state": 0, "underworld": 0},
    "reach agreement OK": {"people": 0.2, "state": 0, "underworld": 0},
    "sell OK": {"people": 0.1, "state": 0, "underworld": 0},
    "escort OK": {"people": 0.1, "state": 0, "underworld": 0},
}

OLD_SOLVE = re.compile(r'SOLVE (OK|FAIL)\s+"[^"]+" \[([^\]]+)\]')
OLD_BUY = re.compile(r"BUY\s+OK\s+(\S+)")
OLD_REPUTATION = re.compile(r"REPUTATION\s+people=(\S+) state=(\S+) underworld=(\S+)")
NEW_SOLVE = re.compile(r"^t\d+\s+solve\s+(OK|FAIL)\s+.+?\s{2,}(\S.*?)\s{2,}reward")
NEW_REPUTATION = re.compile(r"reputation\s+people (\S+)\s+state (\S+)\s+underworld (\S+)")


def solve_feature(ad_type, success):
    return f"{OLD_TYPE_NAMES.get(ad_type, ad_type)} {'OK' if success else 'FAIL'}"


def intervals_from_json_logs():
    for path in sorted(glob.glob(str(LOGS / "games" / "*.json"))):
        previous, happened = dict(NEUTRAL), Counter()
        for turn in json.loads(Path(path).read_text())["turns"]:
            action = turn["action"]
            if action["kind"] == "solve":
                ad = turn["board"][action["ad"]]
                happened[solve_feature(ad["type"], turn["success"])] += 1
            elif action["kind"] == "buy" and turn["success"]:
                happened[f"buy {action['item']}"] += 1
            if "reputation" in turn:
                current = {dimension: float(turn["reputation"][dimension]) for dimension in DIMENSIONS}
                yield happened, {d: current[d] - previous[d] for d in DIMENSIONS}
                previous, happened = current, Counter()


def intervals_from_text_log():
    text_log = LOGS / "games.txt"
    if not text_log.exists():
        return
    previous, happened = dict(NEUTRAL), Counter()
    for line in text_log.read_text().splitlines():
        if line.startswith("=== GAME") and (" START " in line or " started " in line):
            previous, happened = dict(NEUTRAL), Counter()
            continue
        solve = OLD_SOLVE.search(line) or NEW_SOLVE.search(line)
        if solve:
            happened[solve_feature(solve.group(2).strip(), solve.group(1) == "OK")] += 1
            continue
        buy = OLD_BUY.search(line)
        if buy:
            happened[f"buy {buy.group(1)}"] += 1
            continue
        reputation = OLD_REPUTATION.search(line) or NEW_REPUTATION.search(line)
        if reputation:
            current = dict(zip(DIMENSIONS, map(float, reputation.groups())))
            yield happened, {d: current[d] - previous[d] for d in DIMENSIONS}
            previous, happened = current, Counter()


def least_squares(rows, targets, size):
    normal = [[RIDGE if i == j else 0.0 for j in range(size)] for i in range(size)]
    right = [0.0] * size
    for row, target in zip(rows, targets):
        for i, value_i in row.items():
            right[i] += value_i * target
            for j, value_j in row.items():
                normal[i][j] += value_i * value_j
    for column in range(size):
        pivot = max(range(column, size), key=lambda r: abs(normal[r][column]))
        normal[column], normal[pivot] = normal[pivot], normal[column]
        right[column], right[pivot] = right[pivot], right[column]
        for r in range(size):
            if r != column and normal[r][column]:
                factor = normal[r][column] / normal[column][column]
                normal[r] = [a - factor * b for a, b in zip(normal[r], normal[column])]
                right[r] -= factor * right[column]
    return [right[i] / normal[i][i] for i in range(size)]


def main():
    intervals = [*intervals_from_json_logs(), *intervals_from_text_log()]
    support = Counter(feature for happened, _ in intervals for feature in happened)
    features = sorted(feature for feature, count in support.items() if count >= MIN_SUPPORT)
    index = {feature: i for i, feature in enumerate(features)}
    rows = [{index[f]: count for f, count in happened.items() if f in index} for happened, _ in intervals]
    usable = [i for i, (happened, _) in enumerate(intervals) if all(f in index for f in happened)]
    rows = [rows[i] for i in usable]

    effects, residuals = {}, {}
    for dimension in DIMENSIONS:
        targets = [intervals[i][1][dimension] for i in usable]
        effects[dimension] = least_squares(rows, targets, len(features))
        errors = [t - sum(effects[dimension][j] * v for j, v in row.items()) for row, t in zip(rows, targets)]
        residuals[dimension] = math.sqrt(sum(e * e for e in errors) / max(1, len(errors)))

    print(f"{len(intervals)} intervals between reputation checks, {len(usable)} usable "
          f"(only outcomes seen in at least {MIN_SUPPORT} intervals are estimated)\n")
    print(f"{'what happened':26} {'intervals':>9} {'people':>8} {'state':>8} {'underworld':>10}   known")
    def sort_key(feature):
        return (feature.startswith("buy"), feature.endswith("FAIL"), feature)
    for feature in sorted(features, key=sort_key):
        values = [effects[d][index[feature]] for d in DIMENSIONS]
        known = KNOWN.get(feature)
        known_text = " ".join(f"{known[d]:+g}" for d in DIMENSIONS) if known else ""
        print(f"{feature:26} {support[feature]:>9} " + " ".join(f"{v:>+8.2f}" if d != "underworld" else f"{v:>+10.2f}"
              for d, v in zip(DIMENSIONS, values)) + f"   {known_text}")
    print("\nunexplained change per interval (root mean square): " +
          ", ".join(f"{d} {residuals[d]:.2f}" for d in DIMENSIONS))
    print("values near 0 mean no effect; few intervals or a large unexplained change mean an estimate is unreliable")


if __name__ == "__main__":
    main()
