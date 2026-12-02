# English version of trebinhdinh.com — design

Date: 2026-12-02 · Status: draft, chờ duyệt

## Intent

Expat ở Việt Nam tìm đặc sản Bình Định bằng Google tiếng Anh. Site hiện chỉ có tiếng Việt và đặt hàng qua Zalo, nên expat khó đọc và khó đặt (ít dùng Zalo). Làm bản tiếng Anh cho toàn site, có nút chuyển ngôn ngữ. Khách trên bản tiếng Anh liên hệ về số điện thoại/WhatsApp riêng của chủ site, không phải số shop 0939 062 018.

Ban đầu đã cân nhắc chỉ làm 2–4 landing page `/en` (cách A). Chủ site chọn dịch cả site để có chuyển đổi ngôn ngữ đầy đủ.

## Goals

- Mọi trang public có bản tiếng Anh dưới `/en`, slug tiếng Anh. Có nút chuyển Việt/Anh trỏ tới đúng trang tương ứng.
- Bản tiếng Việt giữ nguyên URL, rewrite, redirect, thứ hạng, và static/ISR.
- SEO đúng: `lang`, hreflang 2 chiều, canonical, sitemap 2 ngôn ngữ, JSON-LD tiếng Anh.
- Sản phẩm/danh mục có tên và mô tả tiếng Anh, nhập trong admin.
- Giỏ hàng tiếng Anh: tin nhắn tiếng Anh soạn sẵn, gửi qua WhatsApp/gọi/email tới số EN.
- Đo được: GA event khi bấm liên hệ trên bản EN.

## Non-goals

- Ngôn ngữ thứ ba.
- Tự chuyển hướng theo ngôn ngữ trình duyệt hoặc IP.
- Dịch admin.
- Đổi tiền tệ (giữ VND).
- Slug sản phẩm riêng cho tiếng Anh (dùng lại slug hiện có, đã không dấu).

## Anti-goals

- Bất kỳ URL tiếng Việt nào đổi, 404, hoặc redirect khác hiện tại. Subdomain admin hoặc rate-limit blog bị ảnh hưởng.
- Googlebot bị đẩy sang `/en` (hoặc ngược lại) theo `Accept-Language`.
- Bản EN hiện `lang="vi"`, chữ tiếng Việt lẫn trong giao diện, hoặc nút Zalo/số shop.
- Nội dung dịch máy từng câu. Bịa review hay số liệu. Dùng review khách Việt như review expat.

## Approaches đã cân nhắc

| | Cách | Đánh đổi | |
|---|---|---|---|
| 1 | next-intl, `[locale]` + middleware | Thư viện lo routing, slug, hreflang header. Thêm dependency, phải ghép vào middleware đang làm auth + rate-limit + rewrite admin; mặc định tự redirect theo ngôn ngữ (phải tắt). Rủi ro cho URL Việt. | |
| 2 | Tự dựng `[lang]` theo docs Next | Không dependency, nhưng vẫn rewrite mọi request trong middleware, tự làm slug theo ngôn ngữ. Rủi ro tương tự 1. | |
| 3 | 2 route group `(vi)` và `(en)/en`, component dùng chung nhận `lang` + file từ điển | URL/rewrite/middleware Việt không đổi, không dependency, static như cũ. Mỗi trang mới phải tạo 2 file route. | **Chọn** |

Về SEO, cả 3 cho ra HTML như nhau nếu làm đúng. Chọn 3 vì ít rủi ro nhất cho thứ hạng tiếng Việt đang có. Cũng đã cân nhắc và để lại sau: landing page EN riêng lẻ (A), và giữ số EN bằng cookie khi khách sang trang Việt (C).

## URL map

| Việt (giữ nguyên) | Anh | Ghi chú |
|---|---|---|
| `/` | `/en` | |
| `/tre-binh-dinh` | `/en/tre-fermented-pork` | |
| `/san-pham`, `/san-pham/[slug]` | `/en/products`, `/en/products/[slug]` | cùng slug; `?category=` giữ cùng giá trị |
| `/danh-muc` | `/en/categories` | |
| `/gioi-thieu` | `/en/about` | |
| `/lien-he` | `/en/contact` | |
| `/dieu-khoan`, `/chinh-sach-bao-mat` | `/en/terms`, `/en/privacy` | bản EN cần người đọc lại vì là văn bản pháp lý |
| `/tin-tuc`, `/tin-tuc/[slug]` | `/en/blog`, `/en/blog/[slug]` | đợt 2 |
| `/truy-cap-qua-nhanh` | — | không cần bản EN |

Các URL EN là route thật trong filesystem, không cần rewrite. Redirect cũ `/products` → `/san-pham` chỉ match đúng path gốc nên không đụng `/en/products`.

## How (đã quyết)

**Cấu trúc thư mục.**
- `git mv` toàn bộ route public + `admin` + `layout.tsx` hiện có vào `src/app/(vi)/`. `api/`, `sitemap.ts`, `robots.ts`, icon, `globals.css` giữ ở `src/app/`. URL không đổi.
- `src/app/(en)/en/layout.tsx`: `<html lang="en">`, cùng font, CSS, GA. Metadata EN: `title.template "%s | Tre Ba Lien"`, `openGraph.locale "en_US"`, description EN, không kế thừa keywords Việt.
- Mỗi `page.tsx` trong `(vi)` chuyển phần thân thành component dùng chung nhận `lang`. File route Việt và Anh đều chỉ render component đó và khai báo `metadata`/`generateMetadata` riêng.
- Chuyển giữa 2 root layout gây full reload. Chấp nhận.

**Từ điển.** `src/i18n/vi.ts` và `src/i18n/en.ts` là object TypeScript cùng type, bản `vi` làm chuẩn để bản `en` thiếu key là lỗi type. Có helper `t(lang)` đơn giản, không dùng thư viện. Header, Footer, FloatingContact, CartDrawer, ProductCard/Grid/Catalog nhận `lang` qua prop hoặc context từ layout.

**Path theo ngôn ngữ.** `PATH` trong `src/constants/path.ts` thêm bảng tương ứng EN và helper `localizedPath(lang, key, slug?)`. Nút chuyển ngôn ngữ và hreflang đều đọc từ bảng này, một nguồn duy nhất.

**Nút chuyển ngôn ngữ.** Là link `<a>` thường trong Header (VI | EN), trỏ tới trang tương ứng theo URL map, kèm `hreflang` và `lang`. Không redirect tự động, không cookie.

**Dữ liệu sản phẩm (Supabase).**
- Migration thêm cột nullable: `Product.nameEn`, `descriptionEn`, `noteEn`, `originEn`, `Category.nameEn` (`originEn` là quyết định của Claude; thiếu thì ẩn origin trên bản EN). Tên camelCase theo cột hiện có. Ghi vào `supabase_setup.sql` và chạy trên Supabase.
- Repo/service select thêm các cột này. API public trả cả hai.
- Admin inventory form thêm 3 ô EN (không bắt buộc), category tương tự.
- Nội dung EN cho sản phẩm/danh mục: Claude viết nháp từ dữ liệu tiếng Việt hiện có (không thêm dữ kiện mới), soát bằng brand-review, chủ site duyệt rồi mới nhập vào DB (qua admin hoặc script SQL trong đợt 1).
- Sản phẩm chưa có `nameEn`: trang `/en/products/[slug]` để `noindex`, không vào sitemap, không hreflang cho tới khi có.
- Bản EN: thiếu `nameEn` thì hiện tên Việt, thiếu mô tả EN thì bỏ phần mô tả (không hiện tiếng Việt giữa trang Anh). `unitType` ("cây", "hũ"…) map qua từ điển.

**Trang liên hệ EN.** Không có form (form `/lien-he` hiện chỉ giả gửi, tách thành task riêng). `/en/contact` chỉ có WhatsApp/gọi/email.

**Giỏ hàng.** Store dùng chung, item lưu thêm `nameEn`. CartDrawer theo `lang`. Bản EN: tin nhắn soạn sẵn tiếng Anh, nút chính WhatsApp (`wa.me`) tới số EN, phụ là gọi và email. Không có Zalo/Messenger.

**Liên hệ EN.** `CONTACT_INFO_EN` trong `path.ts`. `NEXT_PUBLIC_EN_PHONE` dạng E.164 (`+849xxxxxxxx`): bỏ `+` cho `wa.me`, giữ nguyên cho `tel:` và JSON-LD. Thiếu env thì chỉ hiện email, không fallback về số shop. WhatsApp bật bằng `NEXT_PUBLIC_EN_WHATSAPP=true` (quyết định của Claude); không bật thì nút chính là gọi điện, GA `method` theo nút thật. Biến phải có trong `/opt/trebinhdinh/.env` trên VM trước khi push `main`, vì được bake lúc build.

**SEO.**
- Mỗi trang EN: title 50–60 ký tự, meta description 150–160 ký tự, 1 H1, canonical tự trỏ.
- hreflang 2 chiều `vi`/`en`, `x-default` trỏ bản Việt. Sinh từ bảng path bằng 1 helper dùng chung cho mọi trang có cặp.
- Title trang tré EN mở đầu bằng cụm mô tả, vd "Vietnamese Fermented Pork (Tré) from Binh Dinh". Chưa có số liệu volume từ khóa, xem lại query trong GSC sau 1–2 tháng.
- `sitemap.ts` thêm URL EN (tĩnh + sản phẩm), kèm `alternates.languages`. `robots.ts` không đổi.
- JSON-LD EN: `Product`/`Offer` (VND) với `inLanguage: "en"`, `FAQPage` trên trang tré, `Organization` + `ContactPoint` (số EN, `availableLanguage: "English"`). Organization bên Việt giữ `telephone` cũ.
- `public/llms.txt` thêm section tiếng Anh.

**404 sau khi tách layout.** Bật `experimental.globalNotFound` + `src/app/global-not-found.tsx` (tiếng Việt, link về `/` và `/en`). Không dùng catch-all `[...slug]` vì nó chặn trước các rewrite afterFiles. Sau build phải kiểm `/foo`, `/en/foo`, `/san-pham`.

**Đo lường.** `gtag('event', 'en_contact_click', { method, page })`.

**Copy EN.** Viết tự nhiên cho expat, không dịch máy từng câu. Phần dịch/viết nháp (từ điển UI, nội dung trang, tên + mô tả sản phẩm) giao cho subagent model Sonnet theo yêu cầu chủ site; phần code và review do model chính. Soát bằng brand-review (`planing/POST_BRIEF.md`) trước khi merge. Terms/privacy EN cần chủ site đọc lại.

## Giai đoạn

- **Đợt 1:** tách layout, từ điển, mọi trang trừ blog, sản phẩm EN (DB + admin), giỏ hàng EN, SEO, 404. Link Blog trong nav EN ẩn đi cho tới đợt 2.
- **Đợt 2 (blog):** repo CMS `specialty-food-store-cms` thêm field `language` (`vi` mặc định, `en`) vào `post`, và field tham chiếu `translationOf` để ghép hreflang. Query blog lọc theo `language`, bài cũ không có field thì coi là `vi`. `/en/blog` chỉ hiện bài EN, chỉ có hreflang khi có `translationOf`. Bài EN viết riêng, chọn chủ đề qua content-strategy.

## Dữ kiện còn thiếu (chủ site cung cấp; chưa có thì bỏ câu đó, không đoán)

- Tré dùng thịt sống hay đã chần chín (FAQ an toàn).
- Thời gian giao tới tỉnh khác.
- Combo tré rơm 5 cây là 750g (trang tré) hay 1kg (`llms.txt`). Chốt số rồi sửa chỗ sai.
- Số EN, có WhatsApp không, ai đặt env lên VM.
- Review của khách nước ngoài (có đồng ý trích). Không có thì bản EN không có section review.

## Constraints

- Next.js 16 App Router, Node 22, `output: "standalone"`, push `main` = deploy production. `yarn build` phải pass trước khi merge.
- Không thêm dependency.
- Middleware, rewrite và redirect tiếng Việt không đổi hành vi.

## Left to the builder

- Ranh giới tách component dùng chung trong từng trang.
- Truyền `lang` bằng prop hay context.
- Cấu trúc key trong từ điển.
- Nội dung tin nhắn WhatsApp soạn sẵn.
- Cách verify (so sánh HTML trang Việt trước/sau, Rich Results Test, curl các URL Việt cũ).
