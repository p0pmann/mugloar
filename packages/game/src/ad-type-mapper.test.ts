import { expect, test } from "vitest";
import { AdType } from "./ad-type";
import { adTypeOf } from "./ad-type-mapper";
import { testMessage } from "./test-fixtures";

test.for([
  ["Help defending mystery island in Ravendean from the intruders", AdType.Defend],
  [
    "Escort Neilina Headley to grassland in Fernton where they can meet with their long lost house",
    AdType.Escort,
  ],
  [
    "Rescue Arne Dickinson from grassland in Greydale where they are attacked by angry turnips",
    AdType.Rescue,
  ],
  [
    "Kill Zebulun Scriven with beer mug and make Lyra Strange from mystery island in Snowwell to take the blame",
    AdType.Kill,
  ],
  [
    "Investigate Natille Kingston and find out their relation to the magic clothes.",
    AdType.Investigate,
  ],
  ["Infiltrate The Toads and recover their secrets.", AdType.Infiltrate],
  ["Steal potatoes from Juanita Stidolph", AdType.Steal],
  [
    "Steal pot delivery to Shinobu Giffard and share some of the profits with the people.",
    AdType.StealAndShare,
  ],
  ["Steal super awesome diamond dog from Ågot Alexander", AdType.StealDiamond],
  [
    "Create an advertisement campaign for Lusine Leavitt to promote their water based business",
    AdType.Advertise,
  ],
  [
    "Help Wulan Alberts to write their biographical novel about their difficulties with a deranged pot",
    AdType.WriteBiography,
  ],
  ["Help Terttu Savidge to sell an unordinary water on the local market", AdType.Sell],
  ["Help Ilse Garnier to transport a magic potatoes to Leafwell", AdType.Transport],
  [
    "Help Amaia Royceston to reach an agreement with Ji-hye Hayward on the matters of disputed clothes",
    AdType.ReachAgreement,
  ],
  ["Help Saga Nyberg to clean their wagon", AdType.Clean],
  ["Help Oxana Babcock to fix their sheep", AdType.Fix],
  ["Dance with the dragon", AdType.Unknown],
] as const)("%s is a %s job", ([text, type]) => {
  expect(adTypeOf(testMessage({ message: text }))).toBe(type);
});
