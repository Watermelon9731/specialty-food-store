# English blog (/en/blog), phase 2 of the English site

Builds on the approved `2026-12-02-english-site-i18n-design.md`. Phase 1 is live (main baebd14).

## Why

Expats in Vietnam and foreign visitors to Quy Nhon search Google in English. A blog answers the questions they ask before ordering: what Binh Dinh specialties are, what tré is, how to eat it, which kind to buy, whether it can be shipped to them. Each post sends readers to the matching product page or to WhatsApp/call (the owner's own number).

## Goals

- `/en/blog` and `/en/blog/[slug]`, showing only English posts.
- English posts are written by Claude from facts already on the site, saved in Sanity as **drafts**; the owner publishes.
- English posts that adapt a Vietnamese post are paired with it for hreflang and the language switch.
- First batch of 3 posts (order picked with the content-strategy skills):
  1. **Binh Dinh / Quy Nhon specialties guide** (new, English only, hub post).
  2. Tré rơm vs tré hũ (adapts the VI post).
  3. How to eat tré (adapts the VI post).
  Later batches: chả ram tôm đất, nem Chợ Huyện, then the Tết gift post once the VI version is published (EN must be live before early January 2027).

## Non-goals

- Translating blog categories, author pages, or every VI post.
- Machine translation line by line. Posts are adapted for foreign readers.
- The fresh vacuum-packed squid post (the shop does not sell fresh squid).

## Anti-goals

- Any change to Vietnamese URLs, `/tin-tuc` content, redirects or rewrites.
- English pages showing Zalo, Messenger or the shop number.
- Invented facts: prices, reviews, numbers, addresses, opening hours, or claims about dishes the shop does not make beyond common, widely known descriptions.

## Content decisions (owner, 2026-12-03)

- The guide **also introduces famous Binh Dinh dishes the shop does not sell**, as a hook for travellers. Those sections stay descriptive and general (what the dish is, how it is eaten). They carry no prices, no restaurant names, no addresses and no health or quality claims. The owner reviews them before publishing.
- The call to action is **home delivery**: "we ship chilled to your door across Vietnam", WhatsApp/call. No pickup or visit-the-shop message.
- Facts about the shop's own products come only from the product descriptions in the database and the VI posts. Shelf life, delivery and freeship (500.000đ) use the current site values.
- English prose uses ASCII "Quy Nhon", "Binh Dinh"; brand "Tré Bà Liên"; product word "tré" with é.

## Approaches considered

| | Approach | Trade-off | |
|---|---|---|---|
| 1 | `language` + `translationOf` fields on the existing `post` type; one dataset | Small schema change, old posts default to `vi`, queries filter by language. | **Chosen** (already decided in the phase 1 spec) |
| 2 | Separate `postEn` document type | Duplicates schema, editor confusion, two query sets. | |
| 3 | Sanity document-internationalization plugin | New dependency and migration of existing posts for 6 posts. | |

## How (decided)

**CMS (`specialty-food-store-cms`).**
- `post` gets `language` (string, options `vi`/`en`, initial value `vi`) and `translationOf` (reference to `post`, shown only when language is `en`).
- Studio list shows the language so the owner can tell posts apart.
- Deploy with the existing `yarn deploy:vm`.

**Web.**
- Blog queries filter by language: VI queries treat a missing `language` as `vi`, so `/tin-tuc` output is unchanged. EN queries match `language == "en"`.
- `/en/blog` and `/en/blog/[slug]` route files under `src/app/(en)/en/`, rendering shared blog views with `lang`, following the phase 1 view pattern.
- Related posts on an EN post come only from EN posts.
- hreflang and language switch: an EN post with `translationOf` and the VI post it points to reference each other. An EN post without a pair has no `languages` alternates, and the switch goes to `/tin-tuc`.
- Routing table gets `blog` (`/tin-tuc` ↔ `/en/blog`); post-level pairs come from Sanity, not the table.
- Blog link shown again in the EN header and footer.
- Sitemap and `llms.txt` list EN posts.
- The existing blog rate limit in `src/middleware.ts` also covers `/en/blog` paths (VN behaviour unchanged).
- Every EN post ends with the EN contact block (`EnContactButtons`) and links to the relevant product pages.

**Content workflow.**
- Claude drafts each post in English (Sonnet), runs marketing:brand-review against `planing/POST_BRIEF.md`, then writes it to Sanity as a draft with `language: "en"` (and `translationOf` when adapting) using `SANITY_WRITE_TOKEN`. Images reuse the VI post's images where adapting; the guide reuses product images.
- The owner reviews and publishes in https://cms.trebinhdinh.com.

## SEO review (seo-geo-consultant, 2026-12-03)

Must-have, in priority order:
1. **Self canonical per language.** `resolveCanonicalUrl` builds `/tin-tuc/...`; on EN it must build `/en/blog/<slug>`. An EN post never canonicals to its VI pair (that would de-index the EN page). The Sanity `canonicalUrl` override is honoured only when it points inside the same language.
2. **Reciprocal hreflang only between published, indexable pairs.** Pair = EN `translationOf` → VI post, both published and neither `noIndex`. Then both pages emit `vi`, `en`, `x-default` (→ VI). EN-only posts (the guide) emit no `languages` alternates. The same rule feeds the sitemap.
3. **Localized structured data.** EN `BlogPosting` gets `inLanguage: "en"`, English `BreadcrumbList` names ("Home" → "Blog" → title, URLs `/en`, `/en/blog`), `dateModified` from `_updatedAt`, publisher Organization as today. Escape `<` as `<`.
4. **English metadata.** `og:locale en_US`, `og:type article`, `twitter:card summary_large_image`. `metaTitle` ≤45 chars so the full title with " | Tré Bà Liên" stays 50–60; `metaDescription` 150–160 with a delivery CTA. English slugs: `binh-dinh-specialties-guide` (proposed), `tre-rom-vs-tre-hu`, `how-to-eat-tre`.
5. **Image alt text in English.** EN documents reuse VI image assets but carry their own English `alt`.
6. **Internal links (avoid cannibalization).**
   - Guide targets "Binh Dinh / Quy Nhon specialties, what to eat"; each sold dish gets a short section linking to its product page; the tré section links to `/en/tre-fermented-pork` rather than repeating it.
   - `/en/tre-fermented-pork` variants section links to the tré rơm vs tré hũ post; its FAQ "how to eat" links to the how-to-eat post.
   - `/en` and `/en/products` link once to the guide.
   - Each post links back to the guide and to 1–3 product pages.
7. **GEO structure.** Each dish section opens with a one-sentence definition ("Tré is a fermented pork dish from Binh Dinh, wrapped in guava leaves…"), 120–180 words, self-contained. Visible "Last updated" date. A short FAQ at the end of the guide (shipping, shelf life, how to order) built from site facts.
8. **Sitemap and llms.txt.** Sitemap lists EN posts with `lastModified` and alternates only for valid pairs. `llms.txt` English section lists each EN post with a one-line answer.

Open (owner): the only Sanity author is the brand "Tré Bà Liên". A named person with a short English bio (e.g. the person behind 20+ years of tré making) would strengthen trust signals for Google and AI answers. Until the owner gives a name, posts keep the brand as author (Organization), with an English bio added to the author document (`bioEn`).

## Constraints

- Next.js 16, Node 22, push `main` = production deploy; `yarn build` and the i18n smoke must pass.
- EN titles 50–60 chars, descriptions 150–160, one H1, self canonical.
- No new npm dependencies in either repo.

## Left to the builder

- Exact GROQ shape for pairing (`translationOf->slug` and the reverse lookup).
- Whether the shared blog view is one component with `lang` or the VI page body moved as-is.
- Post structure and headings, within the brief above.
