import assert from "node:assert/strict";
import test from "node:test";
import { isIllustrativeImage } from "./media-url.ts";

test("known stock media remains explicitly illustrative even without stored credit", () => {
  assert.equal(isIllustrativeImage({src:"https://images.unsplash.com/photo-123?w=800"}),true);
  assert.equal(isIllustrativeImage({src:"/images/portfolio/kitchen.webp"}),true);
  assert.equal(isIllustrativeImage({src:"/images/portfolio/client-home.webp"}),false);
  assert.equal(isIllustrativeImage({src:"https://example.invalid/images.unsplash.com/photo-123"}),false);
  assert.equal(isIllustrativeImage({src:"https://images.unsplash.com.example.invalid/photo-123"}),false);
  assert.equal(isIllustrativeImage({src:"/uploads/reference.jpg",attribution:{illustrative:true}}),true);
});
