import assert from "node:assert/strict";
import test from "node:test";
import { normalizeAboutValues, normalizeArticleContent, normalizeGallery } from "./catalog-compat.ts";

test("legacy JSON content is normalized without fabricating descriptions", () => {
  assert.deepEqual(normalizeArticleContent("Paragraf asli"), ["Paragraf asli"]);
  assert.deepEqual(normalizeArticleContent(["Satu",null,{}, "Dua"]), ["Satu","Dua"]);
  assert.deepEqual(normalizeArticleContent({bad:true}), []);
  assert.deepEqual(normalizeAboutValues(null), []);
  assert.deepEqual(normalizeAboutValues([{title:"Tata ruang",description:"Konsep ruang",icon:"house"}, {title:"Rusak"}]), [{title:"Tata ruang",description:"Konsep ruang",icon:"house"}]);
});
test("gallery preserves valid illustration credits and skips malformed records", () => {
  const credit={source:"Unsplash",photographer:"Fixture",sourceUrl:"https://unsplash.com/photos/fixture",illustrative:true};
  const gallery=normalizeGallery([null, {src:"/images/portfolio/kitchen.webp",alt:"Dapur",width:1400,height:933,attribution:credit,portfolioConcept:true}, {src:"",alt:"Invalid"}]);
  assert.equal(gallery.length,1);
  assert.deepEqual(gallery[0].attribution,credit);
  assert.equal(gallery[0].portfolioConcept,true);
  assert.equal(gallery[0].width,1400);
});
