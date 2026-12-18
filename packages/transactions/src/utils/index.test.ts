import assert from "node:assert/strict";
import test from "node:test";
import { buildWhatsAppHref } from "./index";

test("buildWhatsAppHref prefers explicit link and normalizes scheme", () => {
  assert.equal(
    buildWhatsAppHref("https://wa.me/919876543210", "9999999999"),
    "https://wa.me/919876543210",
  );
  assert.equal(
    buildWhatsAppHref("wa.me/919876543210", ""),
    "https://wa.me/919876543210",
  );
});

test("buildWhatsAppHref formats 10-digit Indian and international phone numbers", () => {
  assert.equal(
    buildWhatsAppHref("", "9876543210"),
    "https://wa.me/919876543210",
  );
  assert.equal(
    buildWhatsAppHref("", "+91 98765-43210"),
    "https://wa.me/919876543210",
  );
  assert.equal(buildWhatsAppHref("", ""), "");
  assert.equal(buildWhatsAppHref("   ", "   "), "");
});

