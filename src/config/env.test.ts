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

import { getDatabaseUrl, getDirectDatabaseUrl, getPreviewSecret, isProduction } from "./env.ts";
import { getPublicSupabaseEnv } from "./public-env.ts";

test("database, preview and public auth configuration validates at owned boundaries", () => {
  const url="postgresql://u:p@host.test:5432/db";
  assert.equal(getDatabaseUrl({DATABASE_URL:url}),url);
  assert.equal(getDatabaseUrl({}),undefined);
  assert.equal(getDirectDatabaseUrl({DIRECT_URL:""}),undefined);
  assert.throws(()=>getDatabaseUrl({DATABASE_URL:"https://host.test/p"}),/Invalid DATABASE_URL/);
  assert.equal(getPreviewSecret({PREVIEW_SECRET:"token"}),"token");
  assert.equal(getPreviewSecret({}),undefined);
  assert.equal(isProduction({NODE_ENV:"production"}),true);
  assert.equal(isProduction({NODE_ENV:"test"}),false);
  assert.deepEqual(getPublicSupabaseEnv({NEXT_PUBLIC_SUPABASE_URL:"https://mock.supabase.co",NEXT_PUBLIC_SUPABASE_ANON_KEY:"mock"}),{url:"https://mock.supabase.co",key:"mock"});
  assert.throws(()=>getPublicSupabaseEnv({NEXT_PUBLIC_SUPABASE_URL:"file:///tmp/x",NEXT_PUBLIC_SUPABASE_ANON_KEY:"secret"}),e=>e instanceof Error&&!e.message.includes("secret"));
});
