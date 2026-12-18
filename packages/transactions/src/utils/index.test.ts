import assert from "node:assert/strict";
import test from "node:test";
import {
  MXPAY_STATUS_MAP,
  buildWhatsAppHref,
  getPaymentEmbedUrl,
  sanitizePaymentUrl,
} from "./index";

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

test("sanitizePaymentUrl normalizes cleartext HTTP, protocol-relative, and relative gateway links", () => {
  assert.equal(
    sanitizePaymentUrl("http://mxpay.vip/pay/abc"),
    "https://mxpay.vip/pay/abc",
  );
  assert.equal(
    sanitizePaymentUrl("//mxpay.vip/pay/abc"),
    "https://mxpay.vip/pay/abc",
  );
  assert.equal(sanitizePaymentUrl("/pay/abc"), "https://mxpay.vip/pay/abc");
  assert.equal(sanitizePaymentUrl("   "), "");
});

test("getPaymentEmbedUrl enforces HTTPS and appends embed=true", () => {
  assert.equal(
    getPaymentEmbedUrl("http://mxpay.vip/pay/order123?foo=1"),
    "https://mxpay.vip/pay/order123?foo=1&embed=true",
  );
  assert.equal(getPaymentEmbedUrl(null), "");
});

test("MXPAY_STATUS_MAP translates MXPay states accurately", () => {
  assert.equal(MXPAY_STATUS_MAP.PENDING, "pending");
  assert.equal(MXPAY_STATUS_MAP.TXN_SUCCESS, "captured");
  assert.equal(MXPAY_STATUS_MAP.FAILED, "failed");
  assert.equal(MXPAY_STATUS_MAP.EXPIRED, "expired");
});
