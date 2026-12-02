import test from "node:test";
import assert from "node:assert/strict";
import { localizedPath, counterpartPath, languageAlternates } from "../src/i18n/routing.ts";
import { readFileSync } from "node:fs";
import { enContact } from "../src/i18n/contact.ts";
import { localizeProduct, isEnIndexable, localizeCategoryName, enProductTitle, enProductDescription } from "../src/i18n/product.ts";

test("routing", () => {
  assert.equal(localizedPath("en", "productDetail", "abc"), "/en/products/abc");
  assert.equal(localizedPath("vi", "productDetail", "abc"), "/san-pham/abc");
  assert.equal(counterpartPath("/san-pham/abc", "?category=x", "en"), "/en/products/abc?category=x");
  assert.equal(counterpartPath("/products/abc", "", "en"), "/en/products/abc");
  assert.equal(counterpartPath("/en/tre-fermented-pork", "", "vi"), "/tre-binh-dinh");
  assert.equal(counterpartPath("/", "", "en"), "/en");
  assert.equal(counterpartPath("/en", "", "vi"), "/");
  assert.equal(counterpartPath("/tin-tuc/x", "", "en"), "/en");
  assert.equal(counterpartPath("/blog/x", "", "en"), "/en");
  assert.equal(counterpartPath("/en/about/", "", "vi"), "/gioi-thieu");
  assert.equal(counterpartPath("/en/products/x", "?q=1", "vi"), "/san-pham/x?q=1");
  assert.deepEqual(languageAlternates("tre").languages, {
    vi: "https://trebinhdinh.com/tre-binh-dinh",
    en: "https://trebinhdinh.com/en/tre-fermented-pork",
    "x-default": "https://trebinhdinh.com/tre-binh-dinh",
  });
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
