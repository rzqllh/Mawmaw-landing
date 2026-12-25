import test from "node:test";
import assert from "node:assert/strict";
import { moveOrderedItem, persistOrder } from "./order-transaction.ts";
const a = { id: "a" }, b = { id: "b" }, c = { id: "c" };
test("only valid reorder moves produce an immutable next order", () => {
  const original = [a,b,c];
  assert.deepEqual(moveOrderedItem(original,"a","c"),[b,c,a]);
  assert.deepEqual(original,[a,b,c]);
  assert.equal(moveOrderedItem(original,"a","a"),null);
  assert.equal(moveOrderedItem(original,"missing","a"),null);
});
test("save sends one ordered payload and returns previous order on failure", async () => {
  const old = [a,b,c], next = [b,c,a];
  const calls: unknown[] = [];
  const rejected = await persistOrder(old,next, async values => { calls.push(values); return { success:false,error:"fixture failure" }; });
  assert.deepEqual(calls, [[{id:"b",sortOrder:0},{id:"c",sortOrder:1},{id:"a",sortOrder:2}]]);
  assert.deepEqual(rejected,{ success:false,error:"fixture failure",items:old });
  assert.deepEqual(await persistOrder(old,next,async ()=>{throw new Error("private fixture");}), {success:false,error:"Urutan belum tersimpan. Coba lagi.",items:old});
  assert.deepEqual(await persistOrder(old,next,async ()=>({success:true})), {success:true,items:next});
});
