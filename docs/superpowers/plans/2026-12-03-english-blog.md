# English Blog Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** `/en/blog` and `/en/blog/[slug]` served from Sanity English posts, paired with Vietnamese posts for hreflang, plus the first 3 English posts saved as Sanity drafts.

**Architecture:** The Sanity `post` gets `language` + `translationOf`. Blog repo queries take `lang`. The VI blog index/post bodies move into shared views (`BlogIndexView`, `BlogPostView`) used by both route groups, as in phase 1. Pure helpers in `src/i18n/blog.ts` decide canonical and hreflang. Posts are written in English from site facts and pushed to Sanity as drafts through the HTTP mutate API. The owner publishes.

**Tech Stack:** Next.js 16 App Router, next-sanity, Sanity Studio (repo `specialty-food-store-cms`), Node test runner.

**Spec:** `docs/superpowers/specs/2026-12-03-english-blog-design.md` (builds on `2026-12-02-english-site-i18n-design.md`)

## Global Constraints

- No new npm dependencies in either repo.
- Vietnamese URLs, `/tin-tuc` output, redirects and rewrites must not change. VN blog behaviour (list, detail, related, sitemap entries) must stay identical for posts without `language`.
- A missing `language` means `vi`.
- English pages never show `zalo.me`, `m.me`, `0939062018` or `939062018`. The EN contact block is `EnContactButtons`.
- EN titles: 50–60 chars including the " | Tré Bà Liên" template, so `metaTitle` ≤45. Descriptions: 150–160. One H1, self canonical.
- hreflang `vi`/`en`/`x-default` (→ VI) only between a published, non-`noIndex` EN post and the VI post its `translationOf` points to. Both directions.
- EN prose uses ASCII "Quy Nhon" and "Binh Dinh". The brand is "Tré Bà Liên" and the product word is "tré".
- Facts about the shop's products come only from DB product descriptions, VI posts and site copy. Freeship is 500.000đ; returns within 24 hours.
- The CTA is home delivery ("we ship chilled to your door across Vietnam"), never pickup.
- Posts go to Sanity as **drafts only** (`drafts.` ids). Never publish.
- Push to `main` deploys production. Run `yarn build`, `npm test` and the smoke check before pushing.
- Node 22 (`source ~/.nvm/nvm.sh && nvm use 22`).

## Review Focus

1. A VI post that has no EN pair must produce exactly the same HTML head as today, with no hreflang. → Test `blogAlternates` with no pair; smoke `/tin-tuc/tre-binh-dinh-an-voi-gi` before and after.
2. EN post whose pair is `noIndex` or unpublished → no `languages`, still self canonical. → Unit test.
3. Sanity `canonicalUrl` on an EN post pointing to a `/tin-tuc/...` URL must be ignored, so the canonical stays `/en/blog/<slug>`. → Unit test.
4. An EN slug that matches no post → 404, never a VI post (the query must filter `language == "en"`). → Smoke `/en/blog/tre-binh-dinh-an-voi-gi` = 404.
5. Language switch on a paired post goes to the paired post, and on an unpaired post goes to the other blog index. → Browser check after publish.

---

### Task 1: Sanity schema fields (CMS repo)

**Files:**
- Modify: `/Users/thinhtran/Documents/Github/specialty-food-store-cms/schemaTypes/post.ts`, `schemaTypes/author.ts`

- [ ] **Step 1: Add the fields to `post`, group `content`:**
  - `language`: string, options list `[{title:'Tiếng Việt', value:'vi'}, {title:'English', value:'en'}]`, `layout: 'radio'`, `initialValue: 'vi'`.
  - `translationOf`: reference to `post`, title "Bản tiếng Việt gốc", `hidden: ({document}) => document?.language !== 'en'`, filter `coalesce(language,'vi') == 'vi'`.
- [ ] **Step 2: Update the `post` preview** so the subtitle shows `EN ·` for English posts.
- [ ] **Step 3: Add `bioEn` (text) to `author`.**
- [ ] **Step 4: Verify.** Run `yarn build` in the CMS repo. Expected: success.
- [ ] **Step 5: Commit in the CMS repo** with message `feat: post language + translationOf, author bioEn`. Deploy with `yarn deploy:vm` (static Studio → VM). Changes in the CMS repo are committed on its `main` and pushed, as its existing workflow does.

### Task 2: Blog i18n helpers and language-aware repo

**Files:**
- Create: `src/i18n/blog.ts` (import-free)
- Modify: `src/server/blog/repo.ts`, `src/server/blog/service.ts`, `src/types/sanity.ts`, `src/i18n/routing.ts`, `scripts/i18n.test.mjs`

**Interfaces:**
- Consumes: `Lang`, `localizedPath`, `BASE_URL` pattern from `src/i18n/routing.ts`.
- Produces:
  - `blogPath(lang: Lang, slug?: string): string`. vi → `/tin-tuc[/slug]`; en → `/en/blog[/slug]`.
  - `blogCanonical(lang: Lang, slug: string, override?: string): string`. Returns `override` only when it is non-blank and its path starts with `blogPath(lang)`. Otherwise returns `blogPath(lang, slug)`.
  - `blogAlternates(lang: Lang, slug: string, pair: { slug: string; noIndex?: boolean } | null): { languages: { vi: string; en: string; "x-default": string } } | undefined`. Gives absolute URLs; returns `undefined` when `pair` is null or `pair.noIndex`.
  - Repo:
    - `getBlogPosts(lang)` filters on `coalesce(language,"vi") == $lang`.
    - `getBlogPostBySlug(slug, lang)` uses the same filter and adds `"pair"`. For `en`, `pair` is `translationOf->{ "slug": slug.current, noIndex }` restricted to published. For `vi`, it is the first published `en` post whose `translationOf._ref == ^._id`.
    - `related` gets the same language filter.
    - `getBlogPostSlugs(lang)` and `getBlogPostsForSitemap()`; the latter returns `language` and `pairSlug`.
    - Service functions get the same `lang` params.
  - `ROUTES.blog = { vi: "/tin-tuc", en: "/en/blog" }`. `INTERNAL["/blog"] = "blog"`. `counterpartPath` maps `/tin-tuc/<x>`, `/blog/<x>` and `/en/blog/<x>` to the target blog index.

- [ ] **Step 1: Write failing tests** in `scripts/i18n.test.mjs`:

```js
test("blog helpers", () => {
  assert.equal(blogPath("en", "how-to-eat-tre"), "/en/blog/how-to-eat-tre");
  assert.equal(blogPath("vi"), "/tin-tuc");
  assert.equal(blogCanonical("en", "a", "https://trebinhdinh.com/tin-tuc/a"), "/en/blog/a");
  assert.equal(blogCanonical("en", "a", "  "), "/en/blog/a");
  assert.equal(blogCanonical("vi", "a", "/tin-tuc/b"), "/tin-tuc/b");
  assert.equal(blogAlternates("en", "a", null), undefined);
  assert.equal(blogAlternates("en", "a", { slug: "b", noIndex: true }), undefined);
  assert.deepEqual(blogAlternates("en", "a", { slug: "b" }), { languages: {
    vi: "https://trebinhdinh.com/tin-tuc/b", en: "https://trebinhdinh.com/en/blog/a",
    "x-default": "https://trebinhdinh.com/tin-tuc/b" } });
  assert.deepEqual(blogAlternates("vi", "b", { slug: "a" }), blogAlternates("en", "a", { slug: "b" }));
  assert.equal(counterpartPath("/en/blog/x", "", "vi"), "/tin-tuc");
  assert.equal(counterpartPath("/tin-tuc", "", "en"), "/en/blog");
});
```

- [ ] **Step 2: Run** `node --test --experimental-strip-types scripts/*.test.mjs`. Expected: FAIL, the import is missing.
- [ ] **Step 3: Implement the helpers, routing entry and repo changes.** The VI list and detail must return the same data as before for posts without `language`.
- [ ] **Step 4: Run the tests and `npx tsc --noEmit`.** Expected: PASS and clean.
- [ ] **Step 5: Commit** with message `feat(blog): language-aware queries and hreflang helpers`.

### Task 3: Shared blog views and EN routes

**Files:**
- Create: `src/views/BlogIndexView.tsx`, `src/views/BlogPostView.tsx`, `src/app/(en)/en/blog/page.tsx`, `src/app/(en)/en/blog/[slug]/page.tsx`
- Modify:
  - `src/app/(vi)/blog/page.tsx`, `src/app/(vi)/blog/[slug]/page.tsx` (become metadata + view)
  - dictionaries (`blog` section)
  - `src/components/layout/{Header,Footer,LanguageSwitch}.tsx`
  - `src/middleware.ts`
  - `src/app/sitemap.ts`, `public/llms.txt`

**Interfaces:**
- Consumes: Task 2 helpers and repo, `EnContactButtons`, `languageAlternates`, `getDictionary`.
- Produces: `BlogIndexView({ lang })`, `BlogPostView({ lang, slug })`, and `blogPostMetadata(lang, slug)` exported from `BlogPostView.tsx` for both route files.

- [ ] **Step 1: Move the VI bodies into the views with zero VI change.**
  - The VI strings (including "Trang chủ" / "Tin tức" breadcrumb names) go verbatim into `vi.blog`.
  - Run `yarn build`, start on port 3940, and save `curl` output of `/tin-tuc` and `/tin-tuc/tre-binh-dinh-an-voi-gi` before and after the move. Expected: `diff` shows only CSS hash lines.
- [ ] **Step 2: Localize.**
  - **Canonical and alternates:** canonical via `blogCanonical`; `alternates.languages` via `blogAlternates`.
  - **JSON-LD:**
    - `BlogPosting` gets `inLanguage` set to the page language.
    - `BreadcrumbList` names come from the dictionary (EN: "Home", "Blog"), with URLs `localizedPath(lang,"home")` and `blogPath(lang)`.
  - **Metadata:** `og:locale` is `en_US` on EN.
  - **Author box:** shows `bioEn` on EN.
  - **Index page:** the EN `/en/blog` index takes its title, description and H1 from `en.blog`. The title is 50–60 chars with the template and the description 150–160.
- [ ] **Step 3: Add the EN post-end block.** It holds `EnContactButtons` and the delivery line from `en.blog.ctaTitle` / `en.blog.ctaText`. VI keeps its current end block.
- [ ] **Step 4: Update the language switch.**
  - After mount, `LanguageSwitch` reads `document.querySelector('link[rel="alternate"][hreflang="<other>"]')`. If found, it uses that URL's pathname as `href`.
  - Otherwise it keeps `counterpartPath`. The static fallback is unchanged.
- [ ] **Step 5: Wire the site chrome.**
  - **Navigation:** show Blog in the EN header and footer (`localizedPath(lang,"blog")`), and remove the two `ponytail: blog is not translated yet` branches.
  - **Rate limit:** the middleware blog rate limit also matches `/en/blog` and `/en/blog/*`. The VN branches stay as they are.
  - **Sitemap:** lists `/en/blog` (paired with `/tin-tuc`) and each EN post. A pair gets `alternates.languages`, using the same rule as `blogAlternates`.
  - **llms.txt:** the English section gets a "Blog" line linking `/en/blog`.
- [ ] **Step 6: Verify.**
  - `npm test`, `npx tsc --noEmit`, `npx eslint <touched>` and `yarn build`.
  - Smoke on port 3940:
    - `/en/blog` → 200, `lang="en"`, one `<h1`, no leak strings.
    - `/en/blog/tre-binh-dinh-an-voi-gi` → 404.
    - `/tin-tuc` and `/tin-tuc/tre-binh-dinh-an-voi-gi` → unchanged versus Step 1.
    - The `scripts/smoke-i18n.sh` checks pass.
- [ ] **Step 7: Commit** with message `feat(blog): English blog routes, shared views, nav and sitemap`.

### Task 4: English posts as Sanity drafts

**Files:**
- Create:
  - `scripts/sanity-draft.mjs`: reads one JSON post file and does `createOrReplace` of `drafts.<id>` through `https://<projectId>.api.sanity.io/v2024-03-11/data/mutate/<dataset>` with `SANITY_WRITE_TOKEN`. No dependencies.
  - `content/en-blog/<slug>.json`: one per post.
- Content per post:
  - `language: "en"`
  - `translationOf` (`{_type:"reference", _ref:<VI post _id>}`) when it adapts a VI post
  - English `title`, `slug`, `excerpt`, `metaTitle` ≤45, `metaDescription` 150–160
  - `mainImage` reusing the VI post's (or a product's) asset `_ref`, with an English `alt`
  - `author` = the brand author ref
  - `body` as Portable Text blocks (h2/h3, normal, bullet lists, strong, links)
  - no `publishedAt`; the owner sets it on publish

For each post in order, run these skills:
1. `content-strategy:content-brief` builds the brief from the VI post and product facts.
2. `marketing:content-creation` drafts the post (Sonnet).
3. `marketing:brand-review` checks it against `planing/POST_BRIEF.md` and the rules in Global Constraints. Fix every finding before upload.

- [ ] **Step 1: Write the author `bioEn`** from the About page facts (family recipe, 20+ years making tré, Quy Nhon), and patch it onto the published author document. This is the only non-draft write; a field patch on the author doc is safe because it is not shown until Task 3 ships.
- [ ] **Step 2: Post 1, the Binh Dinh / Quy Nhon specialties guide** (slug `binh-dinh-specialties-guide`, no `translationOf`).
  - Sections:
    - One section per shop product: what it is in one sentence, taste, how to eat it, how long it keeps, and a link to `/en/products/<slug>`. The tré section links to `/en/tre-fermented-pork`.
    - A short section on other famous Binh Dinh dishes the shop does not sell. Keep it descriptive only: no prices, restaurant names, addresses or quality claims.
    - "Get it delivered" ends the post: chilled delivery across Vietnam, freeship from 500.000đ, WhatsApp/call.
    - A 3–4 question FAQ from site facts.
- [ ] **Step 3: Post 2, tré rơm vs tré hũ** (slug `tre-rom-vs-tre-hu`, `translationOf` → VI `tre-rom-va-tre-hu-khac-nhau`).
- [ ] **Step 4: Post 3, how to eat tré** (slug `how-to-eat-tre`, `translationOf` → VI `tre-binh-dinh-an-voi-gi`).
- [ ] **Step 5: Upload** each with `node scripts/sanity-draft.mjs content/en-blog/<slug>.json`. Verify each upload with a read-only query on `*[_id == "drafts.<id>"]{title, language}`.
- [ ] **Step 6: Commit** with message `content(blog): first three English posts as Sanity drafts`.

### Task 5: Ship, owner publishes, link the posts in

- [ ] **Step 1: Final whole-branch review**, then push the branch to `main`. Smoke the live site: `/en/blog` 200 and empty until publish, `/tin-tuc` unchanged.
- [ ] **Step 2: The owner publishes the 3 drafts in https://cms.trebinhdinh.com.** Setting `publishedAt` is the owner's job.
- [ ] **Step 3: Internal links after publish** (dictionary-only edits):
  - `/en/tre-fermented-pork`: the variants section links to `tre-rom-vs-tre-hu`, and the FAQ "how to eat" answer links to `how-to-eat-tre`.
  - `/en` and `/en/products`: one link to the guide each.
- [ ] **Step 4: Live checks.**
  - Each EN post returns 200 with its own canonical.
  - Paired posts have reciprocal hreflang, and the VI pair now shows `hreflang="en"`.
  - Run a JSON-LD sanity check.
  - Check the language switch on a paired post and on the guide.
  - Each post has no leak strings.
- [ ] **Step 5: Commit and push** with message `feat(blog): link English posts from EN pages`.
