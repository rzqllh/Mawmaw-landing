import test from "node:test";
import assert from "node:assert/strict";
import { step7Schema } from "./wizard.schema.ts";

const values = { name: "Tamu Uji", phone: "081234567890" };

test("the wizard rejects whitespace names and normalizes pasted contact details", () => {
  assert.equal(step7Schema.safeParse({ ...values, name: "  " }).success, false);
  assert.equal(step7Schema.safeParse({ ...values, phone: "123" }).success, false);
  const result = step7Schema.parse({ ...values, name: " Tamu Uji ", email: " example@example.invalid " });
  assert.equal(result.name, values.name);
  assert.equal(result.email, "example@example.invalid");
});
