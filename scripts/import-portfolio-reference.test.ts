import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { planPortfolio } from "./import-portfolio-reference.ts";
import { referenceProjects } from "../src/data/portfolio-reference.ts";

test("the six design concepts are private drafts with one credited illustration each", () => {
  assert.equal(referenceProjects.length, 6);
  assert.equal(new Set(referenceProjects.map(row => row.slug)).size, 6);
  for (const project of referenceProjects) {
    assert.equal(project.status, "DRAFT");
    assert.equal(project.featured, false);
    assert.equal(project.year, "");
    assert.equal(project.location, project.slug === "rumah-jagakarsa" ? "Jakarta Selatan" : "");
    assert.equal(project.gallery.length, 1);
    const [cover] = project.gallery;
    assert.equal(cover.portfolioConcept, true);
    assert.equal(cover.src, project.coverSrc);
    assert.equal(cover.attribution?.illustrative, true);
    assert.ok(cover.attribution?.photographer);
    assert.ok(cover.attribution?.sourceUrl.startsWith("https://unsplash.com/photos/"));
    assert.ok(existsSync("public" + project.coverSrc));
  }
});

test("the dry run plans only six project drafts and preserves existing slugs and ordering", () => {
  const fresh = planPortfolio([]);
  assert.equal(fresh.entries.length, 6);
  assert.ok(fresh.entries.every(entry => entry.kind === "Project" && entry.action === "insert" && entry.status === "DRAFT"));

  const existing = [
    {slug: "modern-industrial-office", id: "existing", sortOrder: 7},
    {slug: "existing-unrelated", id: "unrelated", sortOrder: 9},
  ];
  const plan = planPortfolio(existing);
  assert.deepEqual(plan, planPortfolio(existing));
  assert.equal(plan.entries.filter(e => e.action === "insert").length, 5);
  assert.equal(plan.entries.find(e => e.slug === "modern-industrial-office")?.action, "preserve");
  assert.equal(plan.entries.find(e => e.slug === "modern-industrial-office")?.sortOrder, 7);
  assert.equal(plan.entries.find(e => e.slug === "modern-scandinavian-kitchen-set")?.sortOrder, 10);
  assert.notEqual(plan.fingerprint, fresh.fingerprint);
  const after = planPortfolio(fresh.entries.map(entry => ({ ...entry, id: "reference-" + entry.slug })));
  assert.ok(after.entries.every(entry => entry.action === "preserve"));
});
