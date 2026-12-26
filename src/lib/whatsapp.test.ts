import assert from "node:assert/strict";
import test from "node:test";
import { createStudioWhatsappHref, normalizeStudioPhone } from "./whatsapp.ts";

test("studio destinations normalize Indonesian national numbers and valid international numbers", () => {
  assert.equal(normalizeStudioPhone("0812-3456-7890"), "6281234567890");
  assert.equal(normalizeStudioPhone("+62 812 3456 7890"), "6281234567890");
  assert.equal(createStudioWhatsappHref("081234567890", "Halo ruang"), "https://wa.me/6281234567890?text=Halo%20ruang");
});
test("missing and malformed contact settings never produce a WhatsApp destination", () => {
  for (const phone of ["", "   ", "123", "12345678", "0812abc567890", "088888888888888888888", "000000000000"]) {
    assert.equal(createStudioWhatsappHref(phone, "Halo"), null);
  }
});
