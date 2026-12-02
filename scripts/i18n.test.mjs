import test from "node:test";
import assert from "node:assert/strict";
import { localizedPath, counterpartPath, languageAlternates } from "../src/i18n/routing.ts";
import { blogPath, blogCanonical, blogAlternates } from "../src/i18n/blog.ts";
import { readFileSync } from "node:fs";
import { enContact, trackEnContact, formatEnPhone } from "../src/i18n/contact.ts";
import { buildOrderMessage } from "../src/i18n/order.ts";
import { localizeProduct, isEnIndexable, localizeCategoryName, enProductTitle, enProductDescription } from "../src/i18n/product.ts";

test("routing", () => {
  assert.equal(localizedPath("en", "productDetail", "abc"), "/en/products/abc");
  assert.equal(localizedPath("vi", "productDetail", "abc"), "/san-pham/abc");
  assert.equal(counterpartPath("/san-pham/abc", "?category=x", "en"), "/en/products/abc?category=x");
  assert.equal(counterpartPath("/products/abc", "", "en"), "/en/products/abc");
  assert.equal(counterpartPath("/en/tre-fermented-pork", "", "vi"), "/tre-binh-dinh");
  assert.equal(counterpartPath("/", "", "en"), "/en");
  assert.equal(counterpartPath("/en", "", "vi"), "/");
  assert.equal(counterpartPath("/tin-tuc/x", "", "en"), "/en/blog");
  assert.equal(counterpartPath("/blog/x", "", "en"), "/en/blog");
  assert.equal(counterpartPath("/en/about/", "", "vi"), "/gioi-thieu");
  assert.equal(counterpartPath("/en/products/x", "?q=1", "vi"), "/san-pham/x?q=1");
  assert.deepEqual(languageAlternates("tre").languages, {
    vi: "https://trebinhdinh.com/tre-binh-dinh",
    en: "https://trebinhdinh.com/en/tre-fermented-pork",
    "x-default": "https://trebinhdinh.com/tre-binh-dinh",
  });
});

test("blog helpers", () => {
  assert.equal(blogPath("en", "how-to-eat-tre"), "/en/blog/how-to-eat-tre");
  assert.equal(blogPath("vi"), "/tin-tuc");
  assert.equal(blogCanonical("en", "a", "https://trebinhdinh.com/tin-tuc/a"), "/en/blog/a");
  assert.equal(blogCanonical("en", "a", "  "), "/en/blog/a");
  assert.equal(blogCanonical("vi", "a", "/tin-tuc/b"), "/tin-tuc/b");
  assert.equal(blogCanonical("en", "a", "/en/blogger"), "/en/blog/a");
  assert.equal(blogCanonical("en", "a", "/en/blog/b"), "/en/blog/b");
  assert.equal(blogCanonical("vi", "a", "https://trebinhdinh.com/tin-tuc/b"), "https://trebinhdinh.com/tin-tuc/b");
  assert.equal(blogCanonical("vi", "a", "https://trebinhdinh.com/en/blog/b"), "/tin-tuc/a");
  assert.equal(blogAlternates("en", "a", { slug: "b" }, true), undefined);
  assert.equal(blogAlternates("en", "a", null), undefined);
  assert.equal(blogAlternates("en", "a", { slug: "b", noIndex: true }), undefined);
  assert.deepEqual(blogAlternates("en", "a", { slug: "b" }), { languages: {
    vi: "https://trebinhdinh.com/tin-tuc/b", en: "https://trebinhdinh.com/en/blog/a",
    "x-default": "https://trebinhdinh.com/tin-tuc/b" } });
  assert.deepEqual(blogAlternates("vi", "b", { slug: "a" }), blogAlternates("en", "a", { slug: "b" }));
  assert.equal(counterpartPath("/en/blog/x", "", "vi"), "/tin-tuc");
  assert.equal(counterpartPath("/tin-tuc", "", "en"), "/en/blog");
});

test("enContact", () => {
  assert.equal(enContact({}).tel, null);
  assert.equal(enContact({}).primary, "email");
  assert.equal(enContact({}).whatsappUrl("hi"), null);
  assert.equal(enContact({ phone: "+84912345678" }).tel, "tel:+84912345678");
  assert.equal(enContact({ phone: "+84912345678" }).primary, "call");
  assert.equal(enContact({ phone: "+84912345678", whatsapp: "true" }).whatsappUrl("Hi there"), "https://wa.me/84912345678?text=Hi%20there");
  assert.equal(enContact({}).whatsappUrl("x"), null);
  assert.ok(!readFileSync(new URL("../src/i18n/contact.ts", import.meta.url), "utf8").includes("939062018"));
  assert.equal(enContact({ whatsapp: "true" }).primary, "email");
  assert.equal(enContact({ whatsapp: "true" }).whatsappUrl("x"), null);
});

test("product localization", () => {
  const p = { name: "Tré rơm", description: "Mô tả", note: "n", origin: "Quy Nhơn", nameEn: null };
  assert.deepEqual(localizeProduct(p, "en"), { name: "Tré rơm", description: null, note: null, origin: null });
  assert.equal(localizeProduct({ ...p, nameEn: "Straw-wrapped tré" }, "en").name, "Straw-wrapped tré");
  assert.equal(localizeProduct(p, "vi").description, "Mô tả");
  assert.equal(isEnIndexable(p), false);
  assert.equal(isEnIndexable({ nameEn: "  " }), false);
  assert.equal(isEnIndexable({ nameEn: "X" }), true);
  assert.equal(localizeCategoryName({ name: "Tré", nameEn: null }, "en"), "Tré");
  assert.equal(localizeCategoryName({ name: "Tré", nameEn: "Fermented pork" }, "en"), "Fermented pork");
  assert.equal(localizeCategoryName({ name: "Tré", nameEn: "Fermented pork" }, "vi"), "Tré");
});

test("EN product meta budget", () => {
  const T = " | Tré Bà Liên".length;
  const short = enProductTitle("Nem Chả");
  assert.ok(short.length + T >= 50 && short.length + T <= 60, short);
  const long = enProductTitle("Handmade Binh Dinh Fermented Pork Tré Gift Combo Box");
  assert.ok(long.length + T <= 60, long);
  const longDesc = "Fermented in guava leaves, hand wrapped and cold packed. ".repeat(6);
  for (const d of [longDesc, "Short tré.", null]) {
    const out = enProductDescription("Tré Rơm", d);
    assert.ok(out.length >= 150 && out.length <= 160, `${out.length} ${out}`);
  }
  assert.notEqual(enProductDescription("A", null), enProductDescription("B", null));
});

test("buildOrderMessage", () => {
  // captured from the pre-move CartDrawer.tsx implementation
  const VI_SNAPSHOT = "🛒 ĐƠN HÀNG MỚI - Tré Bà Liên\n━━━━━━━━━━━━━━━━━\n\n1. Tré rơm\n   Số lượng: 2 cây\n   Đơn giá: 40.000\u00a0₫\n   Thành tiền: 80.000\u00a0₫\n\n━━━━━━━━━━━━━━━━━\n💰 Tổng cộng: 80.000\u00a0₫\n\n📦 Thông tin giao hàng:\nHọ tên: \nSĐT: \nĐịa chỉ: \n\nCảm ơn bạn đã đặt hàng tại Tré Bà Liên! 🙏";
  const items = [{ name: "Tré rơm", price: 40000, quantity: 2, unitType: "cây" }];
  assert.equal(buildOrderMessage(items, 80000, "vi", {}), VI_SNAPSHOT);
  assert.match(buildOrderMessage(items, 80000, "en", { "cây": "stick" }), /Tré rơm x2 stick/);
  assert.match(buildOrderMessage([{ ...items[0], nameEn: "Straw tré" }], 80000, "en", {}), /Straw tré x2 cây/);
  assert.doesNotMatch(buildOrderMessage(items, 80000, "en", {}), /Thông tin giao hàng/);
});

test("trackEnContact", () => {
  const calls = [];
  globalThis.window = { gtag: (...a) => calls.push(a) };
  globalThis.location = { pathname: "/en/products" };
  trackEnContact("call");
  assert.deepEqual(calls, [["event", "en_contact_click", { method: "call", page: "/en/products" }]]);
  globalThis.window = {};
  trackEnContact("email"); // no gtag: must not throw
});

test("formatEnPhone groups VN mobile numbers", () => {
  assert.equal(formatEnPhone("+84353526385"), "+84 353 526 385");
  assert.equal(formatEnPhone("+6591234567"), "+6591234567");
});
