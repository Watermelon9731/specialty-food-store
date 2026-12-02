"use client";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useCart } from "@/hooks/use-cart";
import { CONTACT_INFO } from "@/constants/path";
import { localizedPath } from "@/i18n/routing";
import {
  Trash2,
  Plus,
  Minus,
  ShoppingBag,
  ChefHat,
  X,
  Tag,
  MessageCircle,
  Facebook,
  Mail,
  Phone,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { getDictionary } from "@/i18n";
import { fmt, unitLabel } from "@/i18n/units";
import { buildOrderMessage, formatVND as fmtVND } from "@/i18n/order";
import { enContact, trackEnContact } from "@/i18n/contact";
import { useLang } from "@/components/layout/LangProvider";

/** Zalo deep-link with pre-filled message */
function buildZaloOrderUrl(message: string): string {
  return `${CONTACT_INFO.ZALO}?text=${encodeURIComponent(message)}`;
}

/** mailto: link with pre-filled subject and body */
function buildEmailOrderUrl(subject: string, message: string): string {
  return `mailto:${CONTACT_INFO.EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
}

export function CartDrawer() {
  const { items, isOpen, setOpen, removeItem, updateQuantity, clearCart } =
    useCart();

  const subtotal = items.reduce(
    (acc, item) => acc + item.price * item.quantity,
    0,
  );
  const totalItems = items.reduce((acc, item) => acc + item.quantity, 0);

  const lang = useLang();
  const en = lang === "en";
  const t = getDictionary(lang).cart;
  const locale = en ? "en-US" : "vi-VN";
  const formatVND = (n: number) => fmtVND(n, locale);
  const units = getDictionary(lang).units as Record<string, string>;
  const itemName = (i: { name: string; nameEn?: string }) =>
    en ? i.nameEn || i.name : i.name;
  const message = () => buildOrderMessage(items, subtotal, lang, units);
  const c = enContact({
    phone: process.env.NEXT_PUBLIC_EN_PHONE,
    whatsapp: process.env.NEXT_PUBLIC_EN_WHATSAPP,
  });

  const handleOrderViaZalo = () => {
    window.open(buildZaloOrderUrl(message()), "_blank", "noopener,noreferrer");
  };

  const handleOrderViaFacebook = () => {
    window.open(CONTACT_INFO.FACEBOOK_MESSENGER, "_blank", "noopener,noreferrer");
  };

  const handleOrderViaEmail = () => {
    if (en) trackEnContact("email");
    window.location.assign(buildEmailOrderUrl(t.emailSubject, message()));
  };

  const handleOrderViaWhatsapp = () => {
    trackEnContact("whatsapp");
    const url = c.whatsappUrl(message());
    if (url) window.open(url, "_blank", "noopener,noreferrer");
  };

  const handleOrderViaCall = () => {
    trackEnContact("call");
    if (c.tel) window.location.assign(c.tel);
  };

  return (
    <Sheet open={isOpen} onOpenChange={setOpen}>
      <SheetContent
        side="right"
        className="flex w-full flex-col p-0 sm:max-w-[420px] border-l-0 bg-[#f8f7f4] gap-0"
      >
        {/* ── Header ── */}
        <SheetHeader className="flex-none px-6 py-5 bg-[#1a3d2b] text-white">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-white/15 p-2 rounded-xl">
                <ShoppingBag className="h-5 w-5 text-white" />
              </div>
              <div>
                <SheetTitle className="text-white font-bold text-lg leading-none">
                  {t.title}
                </SheetTitle>
                <p className="text-emerald-300 text-xs mt-0.5 font-medium">
                  {totalItems > 0
                    ? fmt(t.countInCart, { n: totalItems })
                    : t.empty}
                </p>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="h-8 w-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors"
              aria-label={t.closeAria}
            >
              <X className="h-4 w-4 text-white" />
            </button>
          </div>
        </SheetHeader>

        {/* ── Items ── */}
        <ScrollArea className="flex-1 px-4">
          {items.length === 0 ? (
            /* Empty state */
            <div className="flex flex-col items-center justify-center py-24 gap-5 text-center">
              <div className="h-20 w-20 bg-white border border-slate-100 rounded-3xl flex items-center justify-center shadow-sm">
                <ChefHat className="h-9 w-9 text-slate-300" />
              </div>
              <div>
                <p className="text-lg font-bold text-slate-700 mb-1">
                  {t.emptyTitle}
                </p>
                <p className="text-slate-400 text-sm max-w-[200px] mx-auto leading-relaxed">
                  {t.emptySub}
                </p>
              </div>
              <Button
                onClick={() => setOpen(false)}
                asChild
                className="rounded-full bg-[#1a3d2b] hover:bg-[#3a7851] text-white px-7 h-11 font-semibold"
              >
                <Link href={localizedPath(lang, "products")}>{t.explore}</Link>
              </Button>
            </div>
          ) : (
            <div className="py-4 space-y-3">
              {items.map((item) => (
                <div
                  key={item.id}
                  className="bg-white border border-slate-100 rounded-2xl p-4 flex gap-4 group hover:border-emerald-100 transition-colors"
                >
                  {/* Thumbnail */}
                  <div className="relative h-18 w-18 min-w-[72px] rounded-xl bg-[#f5f3ef] border border-slate-100 overflow-hidden flex items-center justify-center shrink-0">
                    {item.image ? (
                      <Image
                        src={item.image}
                        alt={itemName(item)}
                        fill
                        sizes="72px"
                        className="object-cover"
                      />
                    ) : (
                      <span className="text-2xl select-none">🥩</span>
                    )}
                  </div>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-1">
                      <p className="text-sm font-bold text-slate-900 line-clamp-2 leading-snug">
                        {itemName(item)}
                      </p>
                      <button
                        onClick={() => removeItem(item.id)}
                        className="shrink-0 h-6 w-6 rounded-full bg-slate-100 hover:bg-red-50 hover:text-red-500 flex items-center justify-center text-slate-400 transition-colors"
                        aria-label={t.removeAria}
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </div>

                    <p className="text-xs text-slate-400 mb-3 font-medium">
                      / {en ? unitLabel(lang, item.unitType) : item.unitType}
                    </p>

                    <div className="flex items-center justify-between">
                      {/* Qty stepper */}
                      <div className="flex items-center bg-slate-50 border border-slate-200 rounded-xl h-9 overflow-hidden">
                        <button
                          className="h-9 w-9 flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-[#1a3d2b] transition-colors disabled:opacity-40"
                          onClick={() =>
                            item.quantity > 1
                              ? updateQuantity(item.id, item.quantity - 1)
                              : removeItem(item.id)
                          }
                          aria-label={t.decreaseAria}
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="w-9 text-center text-sm font-bold text-slate-900">
                          {item.quantity}
                        </span>
                        <button
                          className="h-9 w-9 flex items-center justify-center text-slate-500 hover:bg-slate-100 hover:text-[#1a3d2b] transition-colors disabled:opacity-40"
                          onClick={() =>
                            updateQuantity(item.id, item.quantity + 1)
                          }
                          disabled={item.quantity >= item.stock}
                          aria-label={t.increaseAria}
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      {/* Line total */}
                      <p className="text-sm font-bold text-[#1a3d2b]">
                        {formatVND(item.price * item.quantity)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}

              {/* Clear cart */}
              <button
                onClick={clearCart}
                className="w-full flex items-center justify-center gap-2 text-xs text-slate-400 hover:text-red-500 transition-colors py-2 font-medium"
              >
                <Trash2 className="w-3.5 h-3.5" />
                {t.clearAll}
              </button>
            </div>
          )}
        </ScrollArea>

        {/* ── Footer — only when cart has items ── */}
        {items.length > 0 && (
          <div className="flex-none border-t border-slate-200 bg-white p-5 space-y-4">
            {/* Promo hint */}
            <div className="flex items-center gap-2.5 bg-emerald-50 border border-emerald-100 rounded-xl px-4 py-2.5">
              <Tag className="w-4 h-4 text-emerald-600 shrink-0" />
              <p className="text-xs text-emerald-700 font-medium">
                {t.freeShipPre}{" "}
                <span className="font-bold">{t.freeShipAmount}</span>
              </p>
            </div>

            {/* Totals */}
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-slate-500">
                <span>{fmt(t.subtotal, { n: totalItems })}</span>
                <span>{formatVND(subtotal)}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>{t.shipping}</span>
                <span className="text-emerald-600 font-medium">
                  {subtotal >= 300000 ? t.shipFree : t.shipLater}
                </span>
              </div>
              <div className="flex justify-between font-bold text-base text-slate-900 pt-2 border-t border-slate-100">
                <span>{t.total}</span>
                <span className="text-[#1a3d2b] text-lg">
                  {formatVND(subtotal)}
                </span>
              </div>
            </div>

            {/* CTA buttons — 3 checkout channels */}
            <div className="space-y-2">
              {!en && (
                <>
              <Button
                className="w-full h-12 rounded-full bg-[#0068FF] hover:bg-[#0055d4] text-white font-bold text-sm shadow-lg shadow-[#0068FF]/20 transition-all hover:scale-[1.02] gap-2"
                onClick={handleOrderViaZalo}
              >
                <MessageCircle className="h-4 w-4" />
                {t.orderZalo}
              </Button>
              <Button
                className="w-full h-12 rounded-full bg-[#1877F2] hover:bg-[#1466d8] text-white font-bold text-sm shadow-lg shadow-[#1877F2]/20 transition-all hover:scale-[1.02] gap-2"
                onClick={handleOrderViaFacebook}
              >
                <Facebook className="h-4 w-4" />
                {t.orderFacebook}
              </Button>
                </>
              )}
              {en && (
                <>
              {c.whatsappUrl("") && (
                <Button
                  className="w-full h-12 rounded-full bg-[#25D366] hover:bg-[#1ebe5b] text-white font-bold text-sm shadow-lg shadow-[#25D366]/20 transition-all hover:scale-[1.02] gap-2"
                  onClick={handleOrderViaWhatsapp}
                >
                  <MessageCircle className="h-4 w-4" />
                  {t.orderWhatsapp}
                </Button>
              )}
              {c.tel && (
                <Button
                  className="w-full h-12 rounded-full bg-[#1a3d2b] hover:bg-[#3a7851] text-white font-bold text-sm shadow-lg shadow-[#1a3d2b]/20 transition-all hover:scale-[1.02] gap-2"
                  onClick={handleOrderViaCall}
                >
                  <Phone className="h-4 w-4" />
                  {t.orderCall}
                </Button>
              )}
                </>
              )}
              <Button
                className="w-full h-12 rounded-full bg-[#1a3d2b] hover:bg-[#3a7851] text-white font-bold text-sm shadow-lg shadow-[#1a3d2b]/20 transition-all hover:scale-[1.02] gap-2"
                onClick={handleOrderViaEmail}
              >
                <Mail className="h-4 w-4" />
                {t.orderEmail}
              </Button>
              <Button
                variant="ghost"
                className="w-full h-10 rounded-full text-slate-500 hover:text-[#1a3d2b] hover:bg-slate-100 font-medium text-sm"
                onClick={() => setOpen(false)}
              >
                {t.continue}
              </Button>
            </div>

            <p className="text-[10px] text-slate-400 text-center leading-relaxed">
              {t.footnote}
            </p>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}
