import assert from "node:assert/strict";
import test from "node:test";
import { limitChatHistory } from "./history";

test("limits history to the most recent messages", () => {
  const messages = Array.from({ length: 15 }, (_, i) => ({ role: i % 2 ? "assistant" as const : "user" as const, content: String(i) }));
  assert.deepEqual(limitChatHistory(messages).map((m) => m.content), ["3", "4", "5", "6", "7", "8", "9", "10", "11", "12", "13", "14"]);
});

test("caps characters while retaining the newest tail", () => {
  assert.deepEqual(limitChatHistory([{ role: "user", content: "old" }, { role: "assistant", content: "123456" }], 12, 4), [{ role: "assistant", content: "3456" }]);
});
