# English Site — Phase 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship an English version of every public page except the blog under `/en`, with a VI/EN switch, English product data, English cart and English contact, without changing any Vietnamese URL.

**Architecture:** Two root layouts via route groups: `src/app/(vi)/` (everything that exists today, moved unchanged) and `src/app/(en)/en/`. Each page body becomes a shared view component taking `lang`. Strings come from typed dictionaries. One routing table drives links, the language switch, hreflang and the sitemap.

**Tech Stack:** Next.js 16.1.6 App Router, React 19, TypeScript, Tailwind v4, Supabase, Zustand. Tests use Node's built-in runner (`node --test --experimental-strip-types`, Node 22). No new dependencies.

**Spec:** `docs/superpowers/specs/2026-12-02-english-site-i18n-design.md`

## Global Constraints

- Run `nvm use 22` first. The default shell node is v18 and cannot run the tests.
- No new npm dependencies.
- Vietnamese URLs, `redirects`, `rewrites`, `src/middleware.ts` behaviour and admin host rewrites must not change.
- Vietnamese pages stay static/ISR. Do not read `headers()` or `cookies()` to pick a language.
- No automatic redirect by `Accept-Language` or IP. The language switch is a plain `<a>`.
- English pages must never show `zalo.me`, `m.me`, or the shop number `0939062018` / `939062018`.
- `NEXT_PUBLIC_EN_PHONE` is E.164 (`+849xxxxxxxx`). Strip `+` for `wa.me`, keep it for `tel:` and JSON-LD. If it is unset, show only the email. Never fall back to the shop number.
- WhatsApp only when `NEXT_PUBLIC_EN_WHATSAPP === "true"`. Otherwise the main CTA is a call.
- English titles are 50–60 chars, descriptions 150–160 chars. One H1 per page. Self-referencing canonical.
- hreflang `vi`, `en`, `x-default` (points to the Vietnamese URL), both directions, only for pairs in the routing table.
- English copy (dictionary `en`, page copy, product drafts) is written by a **Sonnet** subagent. It uses only facts already on the Vietnamese site. Unknown facts are left out, never guessed. Code and review are done by the main model.
- Do not push `main` (push = production deploy). Commit on the worktree branch.
- English copy passes `marketing:brand-review` (guide `planing/POST_BRIEF.md`) before merge.

## Review Focus

1. **A Vietnamese URL changes behaviour after the route-group move** (`/san-pham?category=…`, `/tin-tuc/<slug>`, `/products` → 308 to `/san-pham`, `admin.` host). Expected: same status and same body as before. Pinned by `scripts/smoke-i18n.sh` baseline compare (Task 1).
2. **Language switch on a rewritten URL.** The browser shows `/san-pham/abc?category=x` while the route file is `/products/[slug]`. Expected: the switch goes to `/en/products/abc?category=x`, and back to `/san-pham/abc?category=x`. Pinned by `counterpartPath` tests (Task 2).
3. **Cart item added on the Vietnamese site, then viewed in English** (no `nameEn` stored). Expected: falls back to `name` with no crash. Pinned by `buildOrderMessage` test (Task 6).
4. **`NEXT_PUBLIC_EN_PHONE` unset on the VM build.** Expected: English pages show email only and no shop number. Pinned by `enContact` test (Task 2) and the smoke grep (Task 9).
5. **Product without `nameEn`.** Expected: `/en/products/<slug>` renders with the Vietnamese name and has `robots: noindex`. It is absent from the sitemap and has no hreflang. Pinned by `isEnIndexable` test (Task 4) and smoke (Task 9).

---

### Task 1: Move existing routes into `(vi)` + global 404 + smoke baseline

**Files:**
- Create: `scripts/smoke-i18n.sh`
- Move (`git mv`): `src/app/{layout.tsx,page.tsx,about,admin,blog,categories,chinh-sach-bao-mat,contact,dieu-khoan,products,tre-binh-dinh,truy-cap-qua-nhanh}` → `src/app/(vi)/`
- Keep in place: `src/app/{api,sitemap.ts,robots.ts,globals.css,favicon.ico,icon.svg,apple-icon.png}`
- Create: `src/app/global-not-found.tsx`
- Modify: `next.config.ts` (add `experimental: { globalNotFound: true }`)
- Modify: `src/app/(vi)/layout.tsx` (fix the `./globals.css` import path to `../globals.css`)

**Interfaces:**
- Produces: `scripts/smoke-i18n.sh <base-url> [--baseline FILE | --compare FILE]`. It prints one `STATUS URL` line per URL, plus the `<html lang>` value.

- [ ] **Step 1: Write `scripts/smoke-i18n.sh`.** It uses curl with no redirect follow, `-o /dev/null -w '%{http_code}'`, and greps `<html lang="..">`. It covers: `/ /tre-binh-dinh /san-pham /san-pham?category=tre-binh-dinh /san-pham/tre-rom-binh-dinh /danh-muc /gioi-thieu /lien-he /dieu-khoan /chinh-sach-bao-mat /tin-tuc /products /about /blog /truy-cap-qua-nhanh /sitemap.xml /robots.txt /foo`. It also checks `-H 'Host: admin.localhost' /`. `--baseline` writes the output to a file. `--compare` diffs against it and exits 1 on difference.
- [ ] **Step 2: Capture the baseline before moving.** Run `yarn build && yarn start -p 3940 &`, then `scripts/smoke-i18n.sh http://localhost:3940 --baseline /tmp/smoke-before.txt`. Expected: file written; `/products` → 308, `/foo` → 404.
- [ ] **Step 3: `git mv` the routes. Add `global-not-found.tsx`** (own `<html lang="vi">`, imports `./globals.css`, links to `/` and `/en`, metadata `robots: noindex`). Set the config flag.
- [ ] **Step 4: Rebuild and compare.** Run `yarn build`, restart, then `scripts/smoke-i18n.sh http://localhost:3940 --compare /tmp/smoke-before.txt`. Expected: no diff, except `/foo` which is still 404 but now has the new body.
- [ ] **Step 5: Commit.** `git add -A src/app next.config.ts scripts/smoke-i18n.sh && git commit -m "refactor: move routes into (vi) route group, add global 404"`

### Task 2: Routing table, contact helpers, dictionaries skeleton

**Files:**
- Create: `src/i18n/routing.ts` (no imports, pure)
- Create: `src/i18n/contact.ts` (no imports, pure)
- Create: `src/i18n/dictionaries/vi.ts`, `src/i18n/dictionaries/en.ts`, `src/i18n/index.ts`
- Create: `scripts/i18n.test.mjs`
- Modify: `package.json` (add script `"test": "node --test --experimental-strip-types scripts/"`)

**Interfaces:**
- Produces in `routing.ts`:
  - `type Lang = "vi" | "en"`
  - `type RouteKey = "home" | "tre" | "products" | "productDetail" | "categories" | "about" | "contact" | "terms" | "privacy"`
  - `const ROUTES: Record<RouteKey, { vi: string; en: string }>`. Values come from the spec URL map. `productDetail` uses `:slug`.
  - `localizedPath(lang: Lang, key: RouteKey, slug?: string): string`
  - `counterpartPath(pathname: string, search: string, to: Lang): string`. It accepts both the browser form (`/san-pham/x`) and the internal form (`/products/x`) and keeps `search`. Unknown paths go to the target home.
  - `languageAlternates(key: RouteKey, slug?: string)`. Returns `{ languages: { vi: string; en: string; "x-default": string } }` with absolute URLs from `BASE_URL` (`process.env.NEXT_PUBLIC_BASE_URL ?? "https://trebinhdinh.com"`).
- Produces in `contact.ts`: `enContact(env: { phone?: string; whatsapp?: string }): { tel: string | null; whatsappUrl: (text: string) => string | null; primary: "whatsapp" | "call" | "email" }`
- Produces in `index.ts`: `getDictionary(lang: Lang): Dictionary`, with `type Dictionary = typeof vi` and `en.ts` typed `Dictionary`.

- [ ] **Step 1: Write failing tests in `scripts/i18n.test.mjs`.** They import `../src/i18n/routing.ts` and `../src/i18n/contact.ts`.
```js
assert.equal(localizedPath("en", "productDetail", "abc"), "/en/products/abc");
assert.equal(localizedPath("vi", "productDetail", "abc"), "/san-pham/abc");
assert.equal(counterpartPath("/san-pham/abc", "?category=x", "en"), "/en/products/abc?category=x");
assert.equal(counterpartPath("/products/abc", "", "en"), "/en/products/abc");
assert.equal(counterpartPath("/en/tre-fermented-pork", "", "vi"), "/tre-binh-dinh");
assert.equal(counterpartPath("/", "", "en"), "/en");
assert.equal(counterpartPath("/tin-tuc/x", "", "en"), "/en");          // blog not in phase 1
assert.deepEqual(languageAlternates("tre").languages, { vi: "https://trebinhdinh.com/tre-binh-dinh", en: "https://trebinhdinh.com/en/tre-fermented-pork", "x-default": "https://trebinhdinh.com/tre-binh-dinh" });
assert.equal(enContact({}).tel, null);
assert.equal(enContact({}).primary, "email");
assert.equal(enContact({}).whatsappUrl("hi"), null);
assert.equal(enContact({ phone: "+84912345678" }).tel, "tel:+84912345678");
assert.equal(enContact({ phone: "+84912345678" }).primary, "call");
assert.equal(enContact({ phone: "+84912345678", whatsapp: "true" }).whatsappUrl("Hi there"), "https://wa.me/84912345678?text=Hi%20there");
assert.ok(!JSON.stringify(enContact({})).includes("939062018"));
```
- [ ] **Step 2: Run them and see them fail.** `nvm use 22 && npm test`. Expected: FAIL, module not found.
- [ ] **Step 3: Implement `routing.ts` and `contact.ts`** to the signatures above.
- [ ] **Step 4: Run the tests and see them pass.** `npm test`. Expected: all pass.
- [ ] **Step 5: Dictionary skeleton.** `vi.ts` gets the top-level sections `common`, `header`, `footer`, `contactWidget`, `cart`, `product`, `units`, `home`, `tre`, `products`, `categories`, `about`, `contact`, `terms`, `privacy`, each `{}` for now (filled in Tasks 3–6). `en.ts` mirrors it with type `Dictionary`. Then run `npx tsc --noEmit`. Expected: no errors.
- [ ] **Step 6: Commit.** `feat(i18n): routing table, EN contact helper, dictionary skeleton`

### Task 3: English layout, shared header/footer/contact widget, language switch

**Files:**
- Create: `src/app/(en)/en/layout.tsx`
- Create: `src/components/layout/LanguageSwitch.tsx` (client: `usePathname` + `useSearchParams` → `counterpartPath`)
- Create: `src/components/layout/LangProvider.tsx` (client context `useLang(): Lang`, default `"vi"`)
- Modify: `src/components/layout/{Header,Footer,FloatingContact,ClientOverlays}.tsx`, `src/app/(vi)/layout.tsx`
- Modify: `src/i18n/dictionaries/{vi,en}.ts` (sections `common`, `header`, `footer`, `contactWidget`)

**Interfaces:**
- Consumes: `localizedPath`, `counterpartPath`, `enContact`, `getDictionary` (Task 2).
- Produces: `<LangProvider lang={Lang}>` and `useLang()`. Every client component below reads the language from here. Header, Footer and FloatingContact read `useLang()` and take no new props.

- [ ] **Step 1: Wrap both layouts.** `(vi)/layout.tsx` wraps its children in `<LangProvider lang="vi">`. `(en)/en/layout.tsx` copies the VI layout (font, GA, Providers, Header, Footer, ClientOverlays) with `<html lang="en">` and `<LangProvider lang="en">`. Its metadata: `title.template "%s | Tre Ba Lien"`, `openGraph: { ...BASE_OPEN_GRAPH, locale: "en_US" }`, and an English description. The `keywords` field is not copied.
- [ ] **Step 2: Move the Vietnamese strings out.** Header, Footer and FloatingContact strings go into `vi.ts`. Their links switch from `PATH.*` to `localizedPath(lang, …)`. On `lang === "en"`:
  - FloatingContact channels come from `enContact({ phone: process.env.NEXT_PUBLIC_EN_PHONE, whatsapp: process.env.NEXT_PUBLIC_EN_WHATSAPP })` plus email. No Zalo or Facebook.
  - The Footer shows no Vietnamese phone number.
  - The Blog link is hidden in the EN nav.
- [ ] **Step 3: Add `LanguageSwitch` to the Header.** It renders `<a href={counterpartPath(...)} hrefLang={other} lang={other}>`.
- [ ] **Step 4: Dispatch a Sonnet subagent to fill `en.ts`** for these four sections from `vi.ts`. Brief: natural English for expats in Vietnam, same keys, no new facts. Then run `npx tsc --noEmit`. Expected: no errors (a missing key is a type error).
- [ ] **Step 5: Add a temporary `(en)/en/page.tsx` stub** with an H1 and `export const dynamic = "error"` (proves static). Build, then smoke: `/en` → 200 with `lang="en"`. `curl /en | grep -E 'zalo.me|m.me|939062018'` → no match. `--compare` against the baseline → no diff.
- [ ] **Step 6: Commit.** `feat(i18n): EN root layout, shared chrome, language switch`

### Task 4: Product/category English columns, data mapping, admin fields

**Files:**
- Modify: `supabase_setup.sql` (append the migration)
- Modify: `src/types/database.types.ts`, `src/server/products/{repo,schemas}.ts`, `src/server/categories/{repo,schemas}.ts`
- Modify: `src/app/(vi)/admin/inventory/page.tsx`, plus the admin category form wherever it lives (`src/app/api/admin/categories` is its API)
- Create: `src/i18n/product.ts` (no imports, pure)
- Modify: `scripts/i18n.test.mjs`

**Interfaces:**
- Produces: the columns `Product."nameEn" | "descriptionEn" | "noteEn" | "originEn" text NULL` and `Category."nameEn" text NULL`.
- Produces: `localizeProduct<T extends { name: string; description?: string | null; note?: string | null; origin?: string | null; nameEn?: string | null; descriptionEn?: string | null; noteEn?: string | null; originEn?: string | null }>(p: T, lang: Lang): { name: string; description: string | null; note: string | null; origin: string | null }`. With `vi` it returns the VI fields. With `en` it returns `nameEn ?? name`, and `descriptionEn`, `noteEn`, `originEn` with no VI fallback (null instead).
- Produces: `isEnIndexable(p: { nameEn?: string | null }): boolean`, and `localizeCategoryName(c: { name: string; nameEn?: string | null }, lang: Lang): string`.

- [ ] **Step 1: Write failing tests.**
```js
const p = { name: "Tré rơm", description: "Mô tả", note: "n", origin: "Quy Nhơn", nameEn: null };
assert.deepEqual(localizeProduct(p, "en"), { name: "Tré rơm", description: null, note: null, origin: null });
assert.equal(localizeProduct({ ...p, nameEn: "Straw-wrapped tré" }, "en").name, "Straw-wrapped tré");
assert.equal(localizeProduct(p, "vi").description, "Mô tả");
assert.equal(isEnIndexable(p), false);
assert.equal(isEnIndexable({ nameEn: "  " }), false);
assert.equal(isEnIndexable({ nameEn: "X" }), true);
```
- [ ] **Step 2: Run and see them fail. Implement `product.ts`. Run and see them pass.** (`npm test`)
- [ ] **Step 3: Migration.** Use `ALTER TABLE "Product" ADD COLUMN IF NOT EXISTS "nameEn" TEXT, …` and the same for `Category`. Append it to `supabase_setup.sql`. **Stop and ask the owner to run it in the Supabase SQL editor.** Do not run it against production yourself.
- [ ] **Step 4: Data layer.** Add the four columns to `PUBLIC_PRODUCT_SELECT` and the Zod `ProductSchema` (optional, `.or(z.literal(""))`), plus `nameEn` to the category select and schema. Update `database.types.ts`.
- [ ] **Step 5: Admin forms.** Add four optional EN inputs to the inventory dialog: BLANK form, edit prefill, payload. Add one to the category form. Run `npx tsc --noEmit && npx eslint <touched files>`. Expected: clean.
- [ ] **Step 6: Commit.** `feat(i18n): English product/category fields + admin inputs`

### Task 5: Shared page views — products, product detail, categories

**Files:**
- Create: `src/views/ProductsView.tsx`, `src/views/ProductDetailView.tsx`, `src/views/CategoriesView.tsx`
- Modify: `src/app/(vi)/products/page.tsx`, `src/app/(vi)/products/[slug]/{page,ProductActions,ProductGallery}.tsx`, `src/app/(vi)/categories/page.tsx`, `src/components/product/{ProductCard,ProductGrid,ProductCatalog}.tsx`
- Create: `src/app/(en)/en/products/page.tsx`, `src/app/(en)/en/products/[slug]/page.tsx`, `src/app/(en)/en/categories/page.tsx`
- Modify: dictionaries (`product`, `units`, `products`, `categories`)

**Interfaces:**
- Consumes: `localizeProduct`, `localizeCategoryName`, `isEnIndexable` (Task 4), `languageAlternates`, `localizedPath` (Task 2), `useLang` (Task 3).
- Produces: `ProductsView({ lang }: { lang: Lang })`, `ProductDetailView({ lang, slug }: { lang: Lang; slug: string })`, `CategoriesView({ lang }: { lang: Lang })`. Each is an async server component holding the old page body. Each route file only exports `metadata`/`generateMetadata` and renders the view.

- [ ] **Step 1: Move each page body into its view** with zero visual change for `vi`. Rebuild and `--compare` against the baseline. Expected: no diff.
- [ ] **Step 2: Localize through the helpers.** Product mapping goes through `localizeProduct`. Category labels go through `localizeCategoryName`. `unitType` is looked up in `dict.units`, with the raw value as fallback. Category filter slugs stay the VI `slugifyCategory(name)` (the spec keeps the same `?category=` values).
- [ ] **Step 3: Add EN route files with English metadata.**
  - All metadata uses `alternates: { canonical: localizedPath("en", key, slug), ...languageAlternates(key, slug) }`.
  - On the product detail page: if `!isEnIndexable(product)`, set `robots: { index: false }` and no `languages`.
  - VN route files gain `languageAlternates` too. On VN product detail, only when `isEnIndexable`.
- [ ] **Step 4: Sonnet subagent fills the `en` sections. Run `npx tsc --noEmit`.**
- [ ] **Step 5: Smoke.**
  - `/en/products`, `/en/products/tre-rom-binh-dinh`, `/en/categories` → 200, `lang="en"`, with `hreflang="vi"` present.
  - `/en/products/<slug without nameEn>` contains `noindex`.
  - `--compare` against the baseline → no diff.
- [ ] **Step 6: Commit.** `feat(i18n): EN products, product detail, categories`

### Task 6: English cart

**Files:**
- Modify: `src/hooks/use-cart.ts` (`CartItem.nameEn?: string`), `src/app/(vi)/products/[slug]/ProductActions.tsx` and the ProductGrid add-to-cart (pass `nameEn`), `src/components/cart/CartDrawer.tsx`
- Create: `src/i18n/order.ts` (no imports, pure)
- Modify: `scripts/i18n.test.mjs`, dictionaries (`cart`)

**Interfaces:**
- Produces: `buildOrderMessage(items: { name: string; nameEn?: string; price: number; quantity: number; unitType: string }[], subtotal: number, lang: Lang, units: Record<string, string>): string`. The VI output must be byte-identical to today's `buildOrderMessage` in `CartDrawer.tsx`. Move it, don't rewrite it.
- Produces: GA call `gtag("event", "en_contact_click", { method, page: location.pathname })` on every EN CTA. It is shared with FloatingContact through `src/i18n/contact.ts` → `trackEnContact(method: "whatsapp" | "call" | "email"): void` (guards `typeof window.gtag === "function"`).

- [ ] **Step 1: Write failing tests.**
```js
const items = [{ name: "Tré rơm", price: 40000, quantity: 2, unitType: "cây" }];
assert.match(buildOrderMessage(items, 80000, "en", { "cây": "stick" }), /Tré rơm x2 stick/);   // no nameEn → VI name
assert.doesNotMatch(buildOrderMessage(items, 80000, "en", {}), /Thông tin giao hàng/);
assert.equal(buildOrderMessage(items, 80000, "vi", {}), VI_SNAPSHOT); // VI_SNAPSHOT = string captured from current code before moving
```
- [ ] **Step 2: Capture `VI_SNAPSHOT`, move the function into `order.ts`, add the EN branch. Run `npm test`.** Expected: pass.
- [ ] **Step 3: CartDrawer reads `useLang()`.**
  - On EN, the CTAs come from `enContact`. Primary is WhatsApp (pre-filled with the EN message) or call; email is secondary. No Zalo or Messenger. The footer line is translated.
  - VI stays unchanged.
- [ ] **Step 4: Sonnet fills `cart` in `en.ts`. Run `npx tsc --noEmit && npx eslint <touched>`.**
- [ ] **Step 5: Commit.** `feat(i18n): English cart and contact tracking`

### Task 7: Shared page views — home, tré, about, contact, terms, privacy

**Files:**
- Create: `src/views/{HomeView,TreView,AboutView,ContactView,TermsView,PrivacyView}.tsx`
- Modify: the matching `src/app/(vi)/**/page.tsx` (and `contact/layout.tsx` metadata)
- Create: `src/app/(en)/en/{page.tsx,tre-fermented-pork/page.tsx,about/page.tsx,contact/page.tsx,terms/page.tsx,privacy/page.tsx}` (replace the Task 3 stub)
- Modify: dictionaries (`home`, `tre`, `about`, `contact`, `terms`, `privacy`)

**Interfaces:**
- Consumes: Tasks 2–6.
- Produces: `<X>View({ lang }: { lang: Lang })`. The tré page's variants and prices stay in one array shared by both languages (variant names come from the dictionary).

- [ ] **Step 1: Move each body into its view with zero VI change.** Rebuild and `--compare`. Expected: no diff.
- [ ] **Step 2: EN-specific content rules.**
  - The REVIEWS section is not rendered on EN.
  - `/en/contact` has no form; it has WhatsApp/call/email from `enContact` with `trackEnContact`.
  - The tré EN page includes a FAQ built only from known facts: shelf life (straw 5–7 days at room temperature; jar 5–10 days chilled, 30 days frozen), no borax and no preservatives, chilled nationwide shipping.
  - Combo weight: use the value the owner confirms. Until then, render the VN page's `~750g` and leave a `// TODO(owner): confirm 750g vs 1kg` comment at the array.
- [ ] **Step 3: Sonnet subagent writes the `en` sections.** Brief: natural English for expats, the tré H1/title opens with "Vietnamese Fermented Pork (Tré)", title and description length limits as in Global Constraints, no facts beyond the VN page. Terms/privacy are marked for owner legal review in the PR description.
- [ ] **Step 4: Metadata and JSON-LD on EN pages.**
  - Metadata uses `languageAlternates`.
  - JSON-LD on the tré EN page: `Product` + `Offer` (VND, `inLanguage: "en"`) and `FAQPage`.
  - JSON-LD on `/en`: `Organization` + `ContactPoint` (`telephone` from `NEXT_PUBLIC_EN_PHONE`, omitted if unset, `availableLanguage: "English"`). Escape `<` as `<`.
- [ ] **Step 5: Smoke.**
  - All six EN URLs → 200 with `lang="en"`.
  - `/tre-binh-dinh` now contains `hreflang="en"`.
  - Each EN page has exactly one `<h1`.
  - `--compare` against the baseline → only the expected hreflang additions differ (update the baseline after review).
- [ ] **Step 6: Commit.** `feat(i18n): EN home, tré, about, contact, terms, privacy`

### Task 8: Sitemap, llms.txt, internal links, English product drafts

**Files:**
- Modify: `src/app/sitemap.ts`, `public/llms.txt`, `src/components/layout/Footer.tsx` (VI footer "English" link), `src/views/TreView.tsx` (VI → EN link)
- Create: `scripts/sql/2026-12-product-en.sql` (draft UPDATEs, not run)

**Interfaces:**
- Consumes: `ROUTES`, `languageAlternates`, `isEnIndexable`.

- [ ] **Step 1: Sitemap.** It emits every EN static route plus EN product URLs only where `isEnIndexable`. VN and EN pairs carry `alternates.languages`. Verify with `curl /sitemap.xml`: it contains `/en/tre-fermented-pork` and `xhtml:link`.
- [ ] **Step 2: llms.txt.** Append an `## English` section with a 2-line summary and links to `/en`, `/en/tre-fermented-pork` and `/en/products`.
- [ ] **Step 3: Product drafts.** Dispatch a Sonnet subagent with the product and category rows (`name, description, note, origin`). Read them via `getProductsService()` in a one-off `node` script using the local `.env`, or ask the owner for an export. It writes `UPDATE "Product" SET "nameEn"=…, "descriptionEn"=…, "noteEn"=…, "originEn"=… WHERE slug=…;` into the SQL file, with no new facts. Run `marketing:brand-review` on the drafts. **Owner reviews and runs the file.**
- [ ] **Step 4: Commit.** `feat(i18n): sitemap/llms.txt EN entries, internal links, product EN drafts`

### Task 9: Final verification

- [ ] Run `npm test`. Expected: all pass.
- [ ] Run `npx tsc --noEmit` and `npx eslint src scripts`. Expected: clean.
- [ ] Run `yarn build`. Expected: success. The build output lists the `/en/*` routes as static (○) except `/en/products` and `/en/products/[slug]` (the same render mode as their VI twins).
- [ ] Run the smoke checks:
  - `--compare` against the baseline: VI unchanged except the reviewed hreflang additions.
  - `for u in /en /en/tre-fermented-pork /en/products /en/categories /en/about /en/contact /en/terms /en/privacy; do curl -s localhost:3940$u | grep -cE 'zalo.me|m.me/|939062018'; done` → all `0`.
  - With `NEXT_PUBLIC_EN_PHONE` unset the build still passes, and `/en/contact` shows email only.
- [ ] Run `marketing:brand-review` on all `en.ts` copy and fix the findings.
- [ ] Do a manual check at 375px width: the language switch is visible, and the EN cart opens WhatsApp or call.
- [ ] PR description lists the owner's to-dos:
  - run the migration;
  - run the product SQL;
  - set `NEXT_PUBLIC_EN_PHONE` / `NEXT_PUBLIC_EN_WHATSAPP` in `/opt/trebinhdinh/.env` before merging;
  - legal review of terms/privacy;
  - confirm the combo weight.

Phase 2 (blog, CMS `language` field) gets its own plan after Phase 1 merges.
