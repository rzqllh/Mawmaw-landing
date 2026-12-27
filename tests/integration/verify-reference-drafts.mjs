import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";
import pg from "pg";

const supplied = process.env.MAWMAW_FIXTURE_DATABASE_URL;
const fixture = supplied && new URL(supplied);
assert.ok(fixture && fixture.hostname === "127.0.0.1" && fixture.pathname === "/mawmaw_fixture" &&
  process.env.MAWMAW_FIXTURE_ACK === "disposable-only", "Refusing non-fixture database");
const [phase, path] = process.argv.slice(2);
assert.ok(["before", "after"].includes(phase) && path, "Specify comparison phase and snapshot path");
const pool = new pg.Pool({ connectionString: supplied });
try {
  const services = (await pool.query('SELECT * FROM "Service" ORDER BY id')).rows;
  const projects = (await pool.query('SELECT * FROM "Project" ORDER BY id')).rows;
  const existing = projects.filter(row => !row.id.startsWith("reference-"));
  if (phase === "before") {
    writeFileSync(path, JSON.stringify({ services, existing }));
  } else {
    assert.deepEqual(JSON.parse(JSON.stringify({ services, existing })), JSON.parse(readFileSync(path, "utf8")));
    const drafts = projects.filter(row => row.id.startsWith("reference-"));
    assert.equal(drafts.length, 6);
    assert.ok(drafts.every(row => row.status === "DRAFT" && !row.featured && !row.year));
    assert.ok(drafts.every(row => row.gallery.length === 1 && row.gallery[0].portfolioConcept === true &&
      row.gallery[0].attribution?.illustrative === true));
    console.log("PASS original records unchanged, six private concepts, credited illustrations");
  }
} finally { await pool.end(); }
