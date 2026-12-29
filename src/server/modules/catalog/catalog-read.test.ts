import test from "node:test";
import assert from "node:assert/strict";
import { CatalogUnavailableError, readCatalog, readCatalogSection } from "./catalog-read.ts";

test("preserves a genuinely empty catalog and a missing row", async () => {
  assert.deepEqual(await readCatalog(async () => []), []);
  assert.equal(await readCatalog(async () => null), null);
  assert.deepEqual(await readCatalogSection(async () => []), { status: "ready", data: [] });
});
test("a repository failure is unavailable, not an empty or missing result", async () => {
  const raw = new Error("fixture-private-connection-detail");
  const report: unknown[] = [];
  await assert.rejects(readCatalog(async () => { throw raw; }, error => report.push(error)), (error) => {
    assert.ok(error instanceof CatalogUnavailableError);
    assert.doesNotMatch(error.message, /fixture-private/);
    return true;
  });
  assert.deepEqual(report, [raw]);
  assert.deepEqual(await readCatalogSection(async () => { throw new CatalogUnavailableError(); }), { status: "unavailable" });
  await assert.rejects(readCatalogSection(async () => { throw raw; }), raw);
});

test("optional related content degrades without disguising primary errors", async () => {
  const { readRelatedCatalog } = await import("./catalog-read.ts");
  assert.deepEqual(await readRelatedCatalog(async()=>[1]),[1]);
  assert.deepEqual(await readRelatedCatalog(async()=>{throw new CatalogUnavailableError()}),[]);
  await assert.rejects(readRelatedCatalog(async()=>{throw new TypeError("programming error")}),TypeError);
});
