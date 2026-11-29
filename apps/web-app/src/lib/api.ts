import { HttpGameApi } from "@mugloar/game/api";
import { useAutoplayStore } from "../stores/autoplay";

export const gameApi = new HttpGameApi({
  onRateLimited: (retryInMs) => useAutoplayStore.getState().throttledFor(retryInMs),
});
