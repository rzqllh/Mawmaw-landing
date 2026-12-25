import test from "node:test";
import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { planPortfolio } from "./import-portfolio-reference.ts";
import { referenceProjects,referenceServices } from "../src/data/portfolio-reference.ts";
test("approved reference has six source-credited illustrative concepts and three grounded offerings",()=>{
 assert.equal(referenceProjects.length,6);assert.equal(referenceServices.length,3);
 for(const p of referenceProjects){
  assert.equal(p.year,"");assert.equal(p.gallery[0].portfolioConcept,true);
  assert.equal(p.gallery[0].attribution?.illustrative,true);
  assert.ok(existsSync("public"+p.coverSrc));
 }
 assert.equal(referenceProjects.filter(p=>p.location).length,1);
});
test("dry run is deterministic and preserves existing same-slug records and appended order",()=>{
 const projects=[{slug:"modern-industrial-office",id:"existing",sortOrder:7},{slug:"existing-unrelated",id:"unrelated",sortOrder:9}];
 const services=[{slug:"desain-interior",id:"prior",sortOrder:5}];
 const p=planPortfolio(projects,services);
 assert.deepEqual(p,planPortfolio(projects,services));
 assert.equal(p.entries.filter(e=>e.action==="insert").length,7);
 assert.equal(p.entries.find(e=>e.slug==="modern-industrial-office")?.action,"preserve");
 assert.equal(p.entries.find(e=>e.slug==="modern-scandinavian-kitchen-set")?.sortOrder,10);
 assert.notEqual(p.fingerprint,planPortfolio([],services).fingerprint);
});
