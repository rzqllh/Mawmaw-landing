import assert from "node:assert/strict";
import test from "node:test";
import { entityIdSchema, entitySlugSchema, formDataSchema, reorderSchema, inboxLimitSchema, inboxStatusSchema } from "./input.schema.ts";
import { projectSchema } from "./admin.schema.ts";

test("runtime IDs, forms, status and order models reject malformed transport values", () => {
  assert.equal(entityIdSchema.safeParse("id-1").success,true);
  assert.equal(entityIdSchema.safeParse("").success,false);
  assert.equal(entitySlugSchema.safeParse("Legacy-Slug").success,true);
  assert.equal(formDataSchema.safeParse(new FormData()).success,true);
  assert.equal(formDataSchema.safeParse({}).success,false);
  assert.equal(inboxLimitSchema.safeParse(NaN).success,false);
  assert.equal(inboxStatusSchema.safeParse("NEW").success,true);
  assert.equal(inboxStatusSchema.safeParse("INVALID").success,false);
  const items=[{id:"p1",sortOrder:0}];
  assert.equal(reorderSchema.safeParse({items,model:"Project"}).success,true);
  assert.equal(reorderSchema.safeParse({items,model:"Service"}).success,true);
  assert.equal(reorderSchema.safeParse({items,model:"Unknown"}).success,false);
  assert.equal(reorderSchema.safeParse({items:[{id:"p1",sortOrder:0.5}],model:"Project"}).success,false);
});
test("gallery accepts current editor items and preserves existing image metadata", () => {
  const base={title:"Proyek",slug:"proyek",category:"Hunian",location:"Jakarta",year:"2026",excerpt:"Ringkas",description:"Deskripsi",coverSrc:"/cover.jpg",coverAlt:"Cover"};
  const gallery=[{src:"/photo.jpg",alt:"Photo",width:800,height:600,blur:"data"}];
  const parsed=projectSchema.safeParse({...base,gallery});
  assert.equal(parsed.success,true);
  if(parsed.success) assert.deepEqual(parsed.data.gallery,gallery);
  assert.equal(projectSchema.safeParse({...base,gallery:[{src:123}]}).success,false);
});


test("ordering payload rejects duplicate IDs or positions and negative values", () => {
  for (const items of [[{id:"a",sortOrder:0},{id:"a",sortOrder:1}],[{id:"a",sortOrder:1},{id:"b",sortOrder:1}],[{id:"a",sortOrder:-1}],[]]) {
    assert.equal(reorderSchema.safeParse({items,model:"Project"}).success,false);
  }
});
