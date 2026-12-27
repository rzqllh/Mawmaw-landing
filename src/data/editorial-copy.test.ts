import test from "node:test";
import assert from "node:assert/strict";
import { editorialCopy, customEditorialText } from "./editorial-copy.ts";

test("known generic legacy text is replaced only for the matching editorial field", () => {
  assert.equal(editorialCopy("servicesTitle", "Layanan desain interior untuk setiap tahap ruang."), "Layanan desain");
  assert.equal(editorialCopy("articlesTitle", "Inspirasi & Wawasan"), "Catatan desain");
  assert.equal(editorialCopy("projectsTitle", "Ruang-ruang yang kami banggakan."), "Portofolio");
  assert.equal(editorialCopy("contactTitle", "Mari wujudkan ruang impian Anda."), "Diskusikan rencana ruang Anda");
  assert.equal(customEditorialText("aboutTitle", "Mawmaw Interior, desain yang berangkat dari hati."), "");
});

test("genuine owner-edited text is not silently replaced", () => {
  const custom = "Studio interior untuk rumah berukuran kompak.";
  for (const field of ["aboutTitle","aboutDescription","servicesTitle","servicesDesc","projectsTitle","projectsDesc","articlesTitle","articlesDesc","contactTitle","contactDesc","footerHeadline","footerSummary"] as const) {
    assert.equal(editorialCopy(field, custom), custom);
  }
  assert.equal(customEditorialText("aboutBadgeTitle", "Keutamaan denah dan sirkulasi"), "Keutamaan denah dan sirkulasi");
});
