import assert from "node:assert/strict";
import test from "node:test";
import { settingsJsonSchema } from "./settings.schema.ts";

test("settings JSON accepts values emitted by editor and rejects malformed collections", () => {
  const good={socials:{instagram:"https://example.test"},heroStatCards:[{label:"Layanan",value:"A",description:""}],aboutValues:[{title:"Fokus",description:"Details",icon:"sparkles"}]};
  assert.equal(settingsJsonSchema.safeParse(good).success,true);
  assert.equal(settingsJsonSchema.safeParse({...good,socials:["bad"]}).success,false);
  assert.equal(settingsJsonSchema.safeParse({...good,heroStatCards:[{label:42}]}).success,false);
  assert.equal(settingsJsonSchema.safeParse({...good,aboutValues:null}).success,false);
});
