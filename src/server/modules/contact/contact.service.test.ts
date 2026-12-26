import assert from "node:assert/strict";
import test from "node:test";
import { persistContactSubmission } from "./contact.service.ts";

const input = {
  name: "Ayu", email: "ayu@example.test", projectType: "Hunian",
  location: "Jakarta", message: "Konsultasi desain ruang keluarga.",
};

test("rate limit blocks persistence and notification", async () => {
  const calls: string[] = [];
  const result = await persistContactSubmission(input, {
    limit: async () => { calls.push("limit"); return false; },
    persist: async () => { calls.push("persist"); },
    notify: async () => { calls.push("notify"); },
    logError: () => { calls.push("log"); },
  });
  assert.equal(result.success, false);
  assert.match(result.error!, /Terlalu banyak/);
  assert.deepEqual(calls, ["limit"]);
});

test("failed storage never claims success or sends a notification", async () => {
  const calls: string[] = [];
  const result = await persistContactSubmission(input, {
    persist: async () => { calls.push("persist"); throw new Error("db"); },
    notify: async () => { calls.push("notify"); },
    logError: event => { calls.push(event); },
  });
  assert.equal(result.success, false);
  assert.deepEqual(calls, ["persist", "contact.persistence_failed"]);
});

test("notification failure does not undo a successful storage outcome", async () => {
  const calls: string[] = [];
  const result = await persistContactSubmission(input, {
    limit: async () => { calls.push("limit"); return true; },
    persist: async data => { assert.deepEqual(data, input); calls.push("persist"); },
    notify: async () => { calls.push("notify"); throw new Error("resend"); },
    logError: event => { calls.push(event); },
  });
  assert.deepEqual(result, { success: true });
  assert.deepEqual(calls, ["limit", "persist", "notify", "contact.notification_failed"]);
});

test("rate-limit outage fails closed without persistence or misleading success", async () => {
  const calls: string[] = [];
  const result = await persistContactSubmission(input, {
    limit: async () => { calls.push("limit"); throw new Error("redis unavailable"); },
    persist: async () => { calls.push("persist"); },
    notify: async () => { calls.push("notify"); },
    logError: event => { calls.push(event); },
  });
  assert.equal(result.success, false);
  assert.match(result.error!, /sementara/);
  assert.deepEqual(calls, ["limit", "contact.rate_limit_failed"]);
});
