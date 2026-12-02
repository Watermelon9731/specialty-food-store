# Task 4 phase A report
Status: DONE_WITH_CONCERNS. Nothing written to Sanity (read-only queries only).
Commit 58cc8c3 content(blog): English post drafts (pre-review).
Files: scripts/sanity-draft.mjs (dry run by default, --send writes drafts.<id>), content/en-blog/{binh-dinh-specialties-guide,tre-rom-vs-tre-hu,how-to-eat-tre}.json, author-bioEn.txt, briefs/*.md.
Skills: content-brief and content-creation loaded once via Skill tool; briefs are compact, written from the skill's 5-part structure.
Validation: all JSON parse; metaTitle 45/43/45 (full title with suffix 59/57/59); metaDescription 154/153/153, each ends with delivery CTA; no em dashes; all internal links resolve (product slugs in SQL, /en/tre-fermented-pork, /en/products, sibling posts).
Section words (H2, excl. intro): guide 125,117,126,106,101,131,190,65,129; rom 123,124,106,79,80,57; eat 130,81,82,73,72,74,69,90.
IDs: new docs _id = slug (draft = drafts.<slug>); translationOf refs tre-rom-va-tre-hu and 5219bfa1-d4d5-4144-8382-0648d18679bc; author ref author-demo; images reuse VI mainImage asset refs with English alt.
Concerns: many sections under 120 words (facts limited; padding would invent); the non-shop dish blurbs (banh xeo, bun cha ca, banh it la gai, banh hoi) are general knowledge for owner review; tre-rom-vs-tre-hu omits VI price section (prices change); "we handle orders in English" in FAQ; guide title is 66 chars (H1, fine). SANITY_WRITE_TOKEN is present in .env but unused.

## Phase B
Brand review fixes applied: rows 1,2,3,4,6 as specified (new title "How to Eat Tré: 7 Ways to Serve Binh Dinh Tré", metaTitle 34 chars, excerpt reworded).
Row 5, all four clauses kept, each traceable: HCM/Hanoi young people and "few people think of it" = VI post tre-binh-dinh-an-voi-gi way #6/#7; chả ram 500g trays, frozen, no borax/preservatives = DB description cha-ram-tom-dat-binh-dinh; squid price varies by batch, ask for quote = DB descriptions muc-kho-cau, muc-mot-nang.
Revalidated: metaTitle 45/43/34, metaDescription 154/153/153, no em dashes, 0 bad links.
Writes: author-demo patched (set bioEn only); 3 drafts created via createOrReplace on drafts.<id>. Nothing published.
Verification (read-only; drafts need token with perspective=raw, public query returns none):
{
 "drafts": [
  {
   "_id": "drafts.binh-dinh-specialties-guide",
   "slug": "binh-dinh-specialties-guide",
   "title": "Binh Dinh and Quy Nhon Specialties: What to Eat and Where to Order",
   "tr": null,
   "trId": null,
   "trSlug": null
  },
  {
   "_id": "drafts.how-to-eat-tre",
   "slug": "how-to-eat-tre",
   "title": "How to Eat Tré: 7 Ways to Serve Binh Dinh Tré",
   "tr": "5219bfa1-d4d5-4144-8382-0648d18679bc",
   "trId": "5219bfa1-d4d5-4144-8382-0648d18679bc",
   "trSlug": "tre-binh-dinh-an-voi-gi"
  },
  {
   "_id": "drafts.tre-rom-vs-tre-hu",
   "slug": "tre-rom-vs-tre-hu",
   "title": "Straw-Wrapped Tré vs Jar Tré: Which Should You Choose?",
   "tr": "tre-rom-va-tre-hu",
   "trId": "tre-rom-va-tre-hu",
   "trSlug": "tre-rom-va-tre-hu-khac-nhau"
  }
 ],
 "pubEn": 0
}
author bioEn query: returns name "Tré Bà Liên" with bioEn set to the new bio text.

## Fix round 1
how-to-eat-tre metaTitle changed to "How to Eat Tré: 7 Ways to Serve It at Home" (42 chars, 56 with suffix). Re-uploaded; read-only query output:
{"query":"*[_id==\"drafts.how-to-eat-tre\"]{_id,metaTitle,language}","result":[{"_id":"drafts.how-to-eat-tre","language":"en","metaTitle":"How to Eat Tré: 7 Ways to Serve It at Home"}],"syncTags":["s1:GFVFBw"],"ms":3}