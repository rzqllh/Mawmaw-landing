import test from "node:test";
import assert from "node:assert/strict";
import { illustrationCredit, isIllustrativeImage } from "./media-url.ts";

test("local stock photographs retain attribution in all contexts, including a legacy gallery", () => {
  const image = { src: "/images/portfolio/kitchen.webp?v=2" };
  assert.equal(isIllustrativeImage(image), true);
  assert.equal(illustrationCredit(image)?.photographer, "Clay Banks");
  assert.ok(illustrationCredit(image)?.sourceUrl.endsWith("xuq5LucyvNM"));
  assert.equal(illustrationCredit({src:"/some/kitchen.webp"}), undefined);
  assert.equal(illustrationCredit({src:"https://images.unsplash.com/photo-unidentified"}), undefined);
  assert.equal(isIllustrativeImage({src:"https://images.unsplash.com/photo-unidentified"}),true);
  assert.equal(isIllustrativeImage({src:"/images/owner-photo.webp"}),false);
});

test("explicit project credit takes precedence over the bundled fallback", () => {
  const attribution = {
    source: "Unsplash", illustrative: true, photographer: "Fixture", sourceUrl: "https://unsplash.com/photos/fixture"
  } as const;
  assert.deepEqual(illustrationCredit({src:"/images/portfolio/office.webp",attribution}),attribution);
});
