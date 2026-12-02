#!/usr/bin/env bash
# Usage: smoke-i18n.sh <base-url> [--baseline FILE | --compare FILE]
# Prints "STATUS URL [lang=xx]" per URL (no redirect follow).
BASE="${1:?base url}"; MODE="$2"; FILE="$3"
PATHS=(/ /tre-binh-dinh /san-pham "/san-pham?category=tre-binh-dinh" /san-pham/tre-rom-binh-dinh /danh-muc /gioi-thieu /lien-he /dieu-khoan /chinh-sach-bao-mat /tin-tuc /products /about /blog /truy-cap-qua-nhanh /sitemap.xml /robots.txt /foo)
probe() { # url [extra curl args]
  local url="$1"; shift
  local body code lang
  body=$(curl -s -o - -w '\n%{http_code}' "$@" "$url")
  code="${body##*$'\n'}"
  lang=$(printf '%s' "$body" | grep -o '<html[^>]*lang="[^"]*"' | head -1 | sed 's/.*lang="\([^"]*\)".*/\1/')
  echo "$code $url${lang:+ lang=$lang}"
}
out() {
  for p in "${PATHS[@]}"; do probe "$BASE$p"; done
  probe "$BASE/" -H 'Host: admin.localhost'
}
case "$MODE" in
  --baseline) out | tee "$FILE" ;;
  --compare) out > "$FILE.now"; diff "$FILE" "$FILE.now" && echo "NO DIFF"; rc=$?; cat "$FILE.now" >/dev/null; exit $rc ;;
  *) out ;;
esac
