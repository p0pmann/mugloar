import { expect, test } from "vitest";
import { decodeMessage, Encryption, HttpGameApi } from "./api";
import { testMessage } from "./test-fixtures";

test("decodeMessage decodes base64 and ROT13", () => {
  expect(
    decodeMessage(
      testMessage({
        adId: "VlZOd3Z1bWQ=",
        probability: "U3VpY2lkZSBtaXNzaW9u",
        encrypted: Encryption.Base64,
      }),
    ),
  ).toMatchObject({
    adId: "VVNwvumd",
    probability: "Suicide mission",
    encrypted: Encryption.Base64,
  });
  expect(
    decodeMessage(
      testMessage({
        adId: "8Q2ItfWT",
        probability: "Fhvpvqr zvffvba",
        encrypted: Encryption.Rot13,
      }),
    ),
  ).toMatchObject({ adId: "8D2VgsJG", probability: "Suicide mission" });
});

function fakeFetch(statuses: number[], requests: string[]): typeof fetch {
  const remaining = [...statuses];
  return (async (url: string) => {
    requests.push(url);
    const status = remaining.shift() ?? 200;
    return new Response(status === 200 ? "[]" : "slow down", { status });
  }) as typeof fetch;
}

test("HttpGameApi retries rate-limited requests with growing delays", async () => {
  const requests: string[] = [];
  const sleeps: number[] = [];
  const api = new HttpGameApi({
    baseUrl: "https://example.test",
    minMillisecondsBetweenRequests: 0,
    rateLimitRetryDelaysMs: [10, 20],
    fetch: fakeFetch([429, 429, 200], requests),
    sleep: async (milliseconds) => {
      sleeps.push(milliseconds);
    },
  });

  expect(await api.getShopItems("g1")).toEqual([]);
  expect(requests).toHaveLength(3);
  expect(sleeps).toEqual([10, 20]);
});

test("HttpGameApi gives up after the last retry and on other errors", async () => {
  const options = {
    baseUrl: "https://example.test",
    minMillisecondsBetweenRequests: 0,
    rateLimitRetryDelaysMs: [10],
    sleep: async () => {},
  };
  const rateLimited = new HttpGameApi({ ...options, fetch: fakeFetch([429, 429], []) });
  const notFound = new HttpGameApi({ ...options, fetch: fakeFetch([404], []) });

  await expect(rateLimited.getShopItems("g1")).rejects.toMatchObject({ status: 429 });
  await expect(notFound.getShopItems("g1")).rejects.toMatchObject({ status: 404 });
});

test("HttpGameApi spaces requests apart", async () => {
  const sleeps: number[] = [];
  const api = new HttpGameApi({
    baseUrl: "https://example.test",
    minMillisecondsBetweenRequests: 1_000,
    fetch: fakeFetch([], []),
    sleep: async (milliseconds) => {
      sleeps.push(milliseconds);
    },
  });

  await api.getShopItems("g1");
  await api.getShopItems("g1");

  expect(sleeps).toHaveLength(1);
  expect(sleeps[0]).toBeGreaterThan(900);
});

const jsonFetch = (body: unknown) => async () =>
  new Response(JSON.stringify(body), { status: 200 });

test("HttpGameApi validates responses against their schemas", async () => {
  const options = { baseUrl: "https://example.test", minMillisecondsBetweenRequests: 0 };
  const valid = new HttpGameApi({
    ...options,
    fetch: jsonFetch({
      gameId: "g1",
      lives: 3,
      gold: 0,
      level: 0,
      score: 0,
      highScore: 0,
      turn: 0,
    }),
  });
  const malformed = new HttpGameApi({ ...options, fetch: jsonFetch({ gameId: 42 }) });

  expect(await valid.startGame()).toMatchObject({ gameId: "g1", lives: 3 });
  await expect(malformed.startGame()).rejects.toThrow();
});

test("HttpGameApi treats unknown encryption as plain text", async () => {
  const api = new HttpGameApi({
    baseUrl: "https://example.test",
    minMillisecondsBetweenRequests: 0,
    fetch: jsonFetch([
      { adId: "a1", message: "Help", reward: 5, expiresIn: 3, probability: "Gamble", encrypted: 7 },
    ]),
  });

  expect(await api.getDecodedMessages("g1")).toEqual([
    {
      adId: "a1",
      message: "Help",
      reward: 5,
      expiresIn: 3,
      probability: "Gamble",
      encrypted: null,
    },
  ]);
});

test("HttpGameApi reports rate limiting before waiting", async () => {
  const reported: number[] = [];
  const api = new HttpGameApi({
    baseUrl: "https://example.test",
    minMillisecondsBetweenRequests: 0,
    rateLimitRetryDelaysMs: [15],
    fetch: fakeFetch([429, 200], []),
    sleep: async () => {},
    onRateLimited: (retryInMs) => reported.push(retryInMs),
  });

  await api.getShopItems("g1");
  expect(reported).toEqual([15]);
});

test("decodeMessage decodes non-ASCII base64 text", () => {
  const encoded = btoa(String.fromCharCode(...new TextEncoder().encode("Help António")));
  expect(
    decodeMessage(testMessage({ message: encoded, encrypted: Encryption.Base64 })).message,
  ).toBe("Help António");
});
