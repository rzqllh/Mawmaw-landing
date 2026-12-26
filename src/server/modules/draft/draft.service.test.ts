import assert from "node:assert/strict";
import test from "node:test";
import { authorizeDraft, draftExitTarget } from "./draft.service.ts";

test("draft token is required and a valid token preserves article/project routes", () => {
  const payload={secret:"test-secret",type:"article",slug:"ruang-tamu"};
  assert.equal(authorizeDraft(payload,undefined),null);
  assert.equal(authorizeDraft(payload,"other"),null);
  assert.equal(authorizeDraft(payload,"test-secret"),"/articles/ruang-tamu");
  assert.equal(authorizeDraft({...payload,type:"project"},"test-secret"),"/projects/ruang-tamu");
});

test("draft only redirects to known content destinations, otherwise the root", () => {
  const payload={secret:"test-secret",type:"article",slug:"../admin"};
  assert.equal(authorizeDraft(payload,"test-secret"),"/");
  assert.equal(authorizeDraft({...payload,type:"unknown"},"test-secret"),"/");
  assert.equal(draftExitTarget("/projects"),"/projects");
  assert.equal(draftExitTarget("//example.test"),"/");
});
