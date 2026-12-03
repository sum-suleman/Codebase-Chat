import assert from "node:assert/strict";
import test from "node:test";
import { PublicError, publicErrorResponse } from "./public-error";

test("maps explicitly public errors", () => {
  assert.deepEqual(publicErrorResponse(new PublicError("Select a repository.", 400)), { error: "Select a repository.", status: 400 });
});

test("hides internal errors behind a generic response", () => {
  assert.deepEqual(publicErrorResponse(new Error("database password details"), 502), { error: "Something went wrong. Please try again.", status: 502 });
});
