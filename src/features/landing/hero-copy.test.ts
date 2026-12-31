import test from "node:test";
import assert from "node:assert/strict";
import { heroCopy, selectHeroProject } from "./hero-copy.ts";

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

test("an explicitly configured local picture is not mistaken for the fallback", () => {
  const copy = heroCopy({
    heroTitle: "Studio", heroDescription: "Studio",
    heroImageSrc: "/images/portfolio/kitchen.webp",
    heroImageAlt: "Studio custom kitchen", heroImageBlur: null,
  });
  assert.equal(copy.customImage, true);
});
test("only legacy or missing images qualify for portfolio/stock fallback", () => {
  const copy = heroCopy({
    heroTitle: "", heroDescription: "", heroImageSrc: "",
    heroImageAlt: "", heroImageBlur: null,
  });
  assert.equal(copy.customImage, false);
});

test("the unchanged default local photo yields to published concept imagery", () => {
  const copy = heroCopy({
    heroTitle: "", heroDescription: "", heroImageSrc: "/images/portfolio/kitchen.webp",
    heroImageAlt: "Foto ilustrasi dapur dengan kabinet kayu dan meja pulau.", heroImageBlur: null,
  });
  assert.equal(copy.customImage, false);
});
test("portfolio hero chooses a featured concept over stock and returns nothing for an empty catalog", () => {
  const concept = (id: string, featured: boolean, portfolioConcept: boolean) => ({
    id, slug: id, title: id, category: "", location: "", year: "", excerpt: "", description: "",
    scope: [], featured, gallery: [],
    coverImage: { src: "/" + id + ".webp", alt: id, width: 1200, height: 800, ...(portfolioConcept ? { portfolioConcept: true as const } : {}) },
  });
  const stock = concept("stock", true, false);
  const ordinary = concept("ordinary", false, true);
  const featured = concept("featured", true, true);
  assert.equal(selectHeroProject([stock, ordinary, featured])?.id, "featured");
  assert.equal(selectHeroProject([stock, ordinary])?.id, "ordinary");
  assert.equal(selectHeroProject([stock]), undefined);
  assert.equal(selectHeroProject([]), undefined);
});