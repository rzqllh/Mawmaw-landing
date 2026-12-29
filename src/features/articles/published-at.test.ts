import assert from "node:assert/strict";
import test from "node:test";
import {normalizePublishedAt,localPublishedAt} from "./published-at.ts";
test("wall time is sent as a timezone-independent instant",()=>{
 const prior=process.env.TZ;
 try{
  process.env.TZ="Asia/Jakarta";
  const values=new FormData();values.set("publishedAt","2026-12-25T15:30");
  normalizePublishedAt(values);
  assert.equal(localPublishedAt(new Date("2026-12-25T08:30:00.000Z")),"2026-12-25T15:30");
  assert.equal(values.get("publishedAt"),"2026-12-25T08:30:00.000Z");
  process.env.TZ="UTC";
  assert.equal(new Date(values.get("publishedAt") as string).toISOString(),"2026-12-25T08:30:00.000Z");
  values.set("publishedAt","invalid");
  assert.throws(()=>normalizePublishedAt(values),/tidak valid/);
 }finally{if(prior===undefined)delete process.env.TZ;else process.env.TZ=prior;}
});
