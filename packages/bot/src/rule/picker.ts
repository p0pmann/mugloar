import type { Situation } from "../action";
import { named, type Condition } from "./condition";

export type Picker<T> = (situation: Situation) => T | undefined;

export const available = <T>(wanted: Picker<T>): Condition =>
  named(`available(${wanted.name})`, (situation) => wanted(situation) !== undefined);
