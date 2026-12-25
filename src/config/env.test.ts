import assert from "node:assert/strict";
import test from "node:test";
import { getContactNotificationConfig, getContactRateLimitConfig } from "./env.ts";

test("optional contact integrations stay disabled when unconfigured", () => {
  assert.equal(getContactNotificationConfig({}), null);
  assert.equal(getContactRateLimitConfig({UPSTASH_REDIS_REST_URL: "", UPSTASH_REDIS_REST_TOKEN: ""}), null);
});

test("contact integration settings are parsed before use", () => {
  assert.deepEqual(getContactNotificationConfig({
    RESEND_API_KEY: "test-key", ADMIN_NOTIFICATION_EMAIL: "admin@example.test",
  }), { apiKey: "test-key", recipient: "admin@example.test", fromEmail: undefined });
  assert.deepEqual(getContactRateLimitConfig({
    UPSTASH_REDIS_REST_URL: "https://example.test", UPSTASH_REDIS_REST_TOKEN: "test-token",
  }), {url: "https://example.test", token: "test-token"});
});

test("invalid configured integration values fail without leaking secrets", () => {
  assert.throws(() => getContactNotificationConfig({
    RESEND_API_KEY: "test-secret", ADMIN_NOTIFICATION_EMAIL: "invalid-address",
  }), error => error instanceof Error && !error.message.includes("test-secret"));
  assert.throws(() => getContactRateLimitConfig({
    UPSTASH_REDIS_REST_URL: "file:///tmp/not-http", UPSTASH_REDIS_REST_TOKEN: "test-secret",
  }), error => error instanceof Error && !error.message.includes("test-secret"));
});
