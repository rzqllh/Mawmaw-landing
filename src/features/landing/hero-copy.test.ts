import test from "node:test";
import assert from "node:assert/strict";
import { heroCopy } from "./hero-copy.ts";

test("the default and older studio introductions give a specific offer and a credited local photo", () => {
  const copy = heroCopy({
    heroTitle: "Ruang yang hangat, elegan, dan dirancang untuk kehidupan Anda.",
    heroDescription: "Mawmaw Interior membantu menciptakan ruang yang personal, fungsional, dan indah—untuk rumah maupun tempat usaha yang merefleksikan siapa Anda.",
    heroImageSrc: "https://mowilex.com/wp-content/uploads/2025/08/Mengenal-Desain-Interior.jpg",
    heroImageAlt: "Ilustrasi lama", heroImageBlur: "old-image-blur",
  });
  assert.equal(copy.title,"Desain interior untuk hunian dan ruang usaha");
  assert.match(copy.description,/tata letak/);
  assert.equal(copy.image.src,"/images/portfolio/kitchen.webp");
  assert.equal(copy.image.blurDataURL,undefined);
});

test("preserve custom text, alt text and images from the studio settings", () => {
  const copy = heroCopy({
    heroTitle:"Usulan judul dari studio",heroDescription:"Pengantar dari studio.",
    heroImageSrc:"/studio/ruang.webp",heroImageAlt:"Rak dan meja",heroImageBlur:"blur",
  });
  assert.equal(copy.title,"Usulan judul dari studio");
  assert.equal(copy.description,"Pengantar dari studio.");
  assert.deepEqual(copy.image,{src:"/studio/ruang.webp",alt:"Rak dan meja",blurDataURL:"blur"});
});
