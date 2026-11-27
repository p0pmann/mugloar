import { match, P } from "ts-pattern";
import { AdType } from "./ad-type";
import type { Message } from "./api";

export const adTypeOf = ({ message: text }: Message): AdType =>
  match(text)
    .returnType<AdType>()
    .with(P.string.startsWith("Steal super awesome diamond"), () => AdType.StealDiamond)
    .with(
      P.string.startsWith("Steal").includes("share some of the profits"),
      () => AdType.StealAndShare,
    )
    .with(P.string.startsWith("Steal"), () => AdType.Steal)
    .with(P.string.startsWith("Help defending"), () => AdType.Defend)
    .with(P.string.startsWith("Escort"), () => AdType.Escort)
    .with(P.string.startsWith("Rescue"), () => AdType.Rescue)
    .with(P.string.startsWith("Kill"), () => AdType.Kill)
    .with(P.string.startsWith("Investigate"), () => AdType.Investigate)
    .with(P.string.startsWith("Infiltrate"), () => AdType.Infiltrate)
    .with(P.string.startsWith("Create an advertisement campaign"), () => AdType.Advertise)
    .with(P.string.includes("to write their biographical novel"), () => AdType.WriteBiography)
    .with(P.string.includes("to sell an unordinary"), () => AdType.Sell)
    .with(P.string.includes("to transport a magic"), () => AdType.Transport)
    .with(P.string.includes("to reach an agreement"), () => AdType.ReachAgreement)
    .with(P.string.includes("to clean their"), () => AdType.Clean)
    .with(P.string.includes("to fix their"), () => AdType.Fix)
    .otherwise(() => AdType.Unknown);
