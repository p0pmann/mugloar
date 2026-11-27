import type { Situation } from "../action";
import { condition } from "./condition";

export interface Picker<T> {
  readonly name: string;
  pick(situation: Situation): T | undefined;
}

export const picker = <T>(name: string, pick: Picker<T>["pick"]): Picker<T> => ({ name, pick });

export const available = <T>(wanted: Picker<T>) =>
  condition(`available(${wanted.name})`, (situation) => wanted.pick(situation) !== undefined);
