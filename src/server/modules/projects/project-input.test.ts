import assert from "node:assert/strict";
import test from "node:test";
import {parseProjectForm,parseProjectGallery} from "./project-input.ts";
const form=()=>{
 const value=new FormData();
 for(const [key,data] of Object.entries({title:"T",slug:"fixture",category:"Hunian",location:"Jakarta",year:"2026",excerpt:"Ringkasan",description:"Cerita",coverSrc:"/brand/mawmaw-icon.png",coverAlt:"Alt",gallery:"[]"}))value.set(key,data);
 return value;
};
test("project edit payload never includes unedited scope",()=>{
 const values=form();values.set("scope",'["existing"]');
 const result=parseProjectForm(values,true);
 assert.equal(result.success,true);
 assert.equal(Object.hasOwn(result.data!,"scope"),false);
});
test("malformed or absent edit gallery fails without becoming an empty list",()=>{
 for(const raw of ["{broken","{}",null]){
  const values=form();if(raw===null)values.delete("gallery");else values.set("gallery",raw);
  assert.throws(()=>parseProjectForm(values,true),/Format galeri/);
 }
 assert.deepEqual(parseProjectGallery("[]"),[]);
 assert.deepEqual(parseProjectGallery(null,true),[]);
});
