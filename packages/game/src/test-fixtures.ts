import type { Message } from "./api";

export const testMessage = (fields: Partial<Message>): Message => ({
  adId: "a1",
  message: "Help",
  reward: 10,
  expiresIn: 5,
  probability: "Piece of cake",
  encrypted: null,
  ...fields,
});
