-- DRAFT for owner review. NOT YET RUN against Supabase.
-- English copy for Product and Category rows. Facts come only from the Vietnamese text.
-- Idempotent: each UPDATE sets fixed values by key, so re-running changes nothing new.
-- Until a Product has nameEn, it gets no English page and no EN sitemap entry.
BEGIN;

-- Categories (no slug column, matched by id)
UPDATE "Category" SET "nameEn"='Dried Squid and One-Sun Dried Squid' WHERE id='cmlyw7khx0002sasmbsfb0f0n';
UPDATE "Category" SET "nameEn"='Binh Dinh Tré (Fermented Pork)' WHERE id='cmlyw7j1w0000sasmk2drdr0n';
UPDATE "Category" SET "nameEn"='Binh Dinh Nem Chua and Chả Thẻ' WHERE id='cmlyw7jsb0001sasmwvkcfo6y';
UPDATE "Category" SET "nameEn"='Binh Dinh Chả Ram (Shrimp Spring Rolls)' WHERE id='cmlyw7l7k0003sasmndvvntuv';

-- Products
UPDATE "Product" SET "nameEn"='Binh Dinh Shrimp Spring Rolls (Chả Ram Tôm Đất)', "descriptionEn"='Binh Dinh chả ram: a filling of local shrimp and pork rolled in thin rice paper and fried until crisp.

Sold in 500g trays, frozen so they keep well. To eat, fry again until golden and crunchy, then dip in sweet-and-sour fish sauce and serve with fresh herbs and greens. No borax, no preservatives.', "noteEn"='1 tray, 500g', "originEn"='Binh Dinh' WHERE slug='cha-ram-tom-dat-binh-dinh';
UPDATE "Product" SET "nameEn"='Binh Dinh Pork Sausage Sticks (Chả Thẻ)', "descriptionEn"='Binh Dinh chả thẻ, wrapped one small stick at a time in banana leaf. Firm, bouncy and fragrant with pepper, ready to eat as soon as you unwrap it.

Good as a drinking snack, with rice, or rolled in rice paper with fresh herbs and greens.', "noteEn"='Discount for bulk orders', "originEn"='Binh Dinh' WHERE slug='cha-the-binh-dinh';
UPDATE "Product" SET "nameEn"='Tré Duo Combo: Straw-Wrapped Tré and Jar Tré', "descriptionEn"='Try both styles of Binh Dinh tré in one order: 2 traditional straw-wrapped tré sticks (150g each) and 1 convenient 500g jar of tré. Bought separately: 230,000 VND. As a combo: 210,000 VND.', "originEn"='Binh Dinh' WHERE slug='combo-tre-doi';
UPDATE "Product" SET "nameEn"='Jar Tré Combo, 2 Jars (Combo Tré Hũ)', "descriptionEn"='A combo of 2 convenient jars of tré, 500g each. Saves 20,000 VND compared with buying 2 jars separately (300,000 VND). Jar tré is easy to store in the fridge or freezer, handy for eating over time or giving as a gift.', "originEn"='Binh Dinh' WHERE slug='combo-tre-hu-2-hu';
UPDATE "Product" SET "nameEn"='Straw-Wrapped Tré Combo, 5 Sticks (Combo Tré Rơm)', "descriptionEn"='A combo of 5 traditional straw-wrapped tré sticks (150g each, about 750g of tré, around 1kg including the guava leaves and straw). Saves 20,000 VND compared with buying 5 sticks separately (200,000 VND). Good for families, gatherings or sharing as gifts.', "originEn"='Binh Dinh' WHERE slug='combo-tre-rom-5-cay';
UPDATE "Product" SET "nameEn"='Dried Hook-Caught Squid (Mực Khô Câu)', "descriptionEn"='Binh Dinh dried hook-caught squid with thick flesh that is chewy but tender, not hard. Lightly grill it over charcoal, shred it and dip in chili sauce for a classic drinking snack.

No preservatives. Price varies by batch; message us on WhatsApp or call for a quote.', "originEn"='Binh Dinh' WHERE slug='muc-kho-cau';
UPDATE "Product" SET "nameEn"='One-Sun Dried Squid, Quy Nhon (Mực Một Nắng)', "descriptionEn"='Quy Nhon one-sun dried squid: thick hook-caught squid dried for a single day of sun, so it keeps its sweetness and is softer than fully dried squid.

Vacuum-packed. Grill over charcoal or fry lightly, then dip in chili sauce or salt, pepper and lime. Price varies by batch; message us on WhatsApp or call for a quote.', "originEn"='Binh Dinh' WHERE slug='muc-mot-nang';
UPDATE "Product" SET "nameEn"='Nem Chợ Huyện Fermented Pork Rolls (Nem Chua)', "descriptionEn"='Nem Chợ Huyện is Binh Dinh''s well-known nem chua (fermented pork), originally from the Tuy Phuoc area. It is made from fresh pork and pork skin mixed with garlic, chili and pepper, wrapped in guava leaf and then banana leaf, and fermented naturally.

Mildly sour, fragrant with garlic and chili, firm and bouncy. Sold by the piece; for bulk orders, message us on WhatsApp or call for a better price.', "noteEn"='Discount for bulk orders', "originEn"='Binh Dinh' WHERE slug='nem-cho-huyen';
UPDATE "Product" SET "nameEn"='Jar Tré (Convenient Fermented Pork in a Jar)', "descriptionEn"='Jar tré comes from the same batch as straw-wrapped tré: pork and pig ear mixed with lemongrass, galangal, garlic, roasted sesame and chili, fermented naturally. The difference is that the tré goes into a plastic jar lined with young guava leaves instead of being wrapped in leaves and tied with straw.

500g jar, keeps 5-10 days in the fridge and up to 30 days frozen. Good for families to eat over time or to send far away.', "noteEn"='1 jar of tré, 500g', "originEn"='Binh Dinh' WHERE slug='tre-hu-binh-dinh';
UPDATE "Product" SET "nameEn"='Straw-Wrapped Tré (Fermented Pork)', "descriptionEn"='Binh Dinh straw-wrapped tré is made from pork and pig ear, cut into strips and mixed with lemongrass, galangal, garlic, roasted sesame, chili and salt. It is wrapped in several layers of young guava leaf and banana leaf, tied with straw, and fermented naturally for 24 to 36 hours.

Mildly sour, firm and bouncy, with the scent of guava leaf. Each stick holds about 150g of tré and keeps 5-7 days at room temperature. Good as a gift or eaten with rice paper and fresh herbs and greens.', "noteEn"='1 stick of straw-wrapped tré, 150g', "originEn"='Binh Dinh' WHERE slug='tre-rom-binh-dinh';

COMMIT;
