import assert from "node:assert/strict";
import test from "node:test";
import { consumeRateLimit } from "./index";

test("consumeRateLimit returns RPC decision", async () => {
  const result = await consumeRateLimit({ rpc: async () => ({ data: [{ allowed: false, retry_after_seconds: 17 }], error: null }) }, "chat", 3);
  assert.deepEqual(result, { allowed: false, retryAfterSeconds: 17 });
});

test("consumeRateLimit rejects failed or malformed RPC responses", async () => {
  await assert.rejects(consumeRateLimit({ rpc: async () => ({ data: null, error: new Error("db detail") }) }, "chat", 3));
});
