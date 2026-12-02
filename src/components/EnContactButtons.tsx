"use client";

import { Mail, MessageCircle, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getDictionary } from "@/i18n";
import { enContact, trackEnContact } from "@/i18n/contact";
import { CONTACT_INFO } from "@/constants/path";

type Id = "whatsapp" | "call" | "email";

// English contact channels: WhatsApp (if enabled), call (if phone set), email always.
// primaryOnly renders just the first one (per-product "Order" buttons).
export function EnContactButtons({
  text,
  primaryOnly,
  label,
  tone = "light",
  size = "lg",
  className = "",
}: {
  text: string;
  primaryOnly?: boolean;
  label?: string;
  tone?: "light" | "dark";
  size?: "lg" | "sm";
  className?: string;
}) {
  const t = getDictionary("en").contactWidget;
  const c = enContact({
    phone: process.env.NEXT_PUBLIC_EN_PHONE,
    whatsapp: process.env.NEXT_PUBLIC_EN_WHATSAPP,
  });
  const wa = c.whatsappUrl(text);
  const mail = `mailto:${CONTACT_INFO.EMAIL}?subject=${encodeURIComponent(text)}`;
  const mute =
    tone === "dark"
      ? "bg-white/15 text-white hover:bg-white/25 border border-white/30"
      : "bg-[#1a3d2b] text-white hover:bg-[#3a7851]";
  const all: { id: Id; label: string; href: string; icon: React.ReactNode; cls: string }[] = [
    ...(wa ? [{ id: "whatsapp" as Id, label: t.whatsapp, href: wa, icon: <MessageCircle className="h-5 w-5" />, cls: "bg-[#25D366] text-white hover:bg-[#1ebe5b]" }] : []),
    ...(c.tel ? [{ id: "call" as Id, label: t.call, href: c.tel, icon: <Phone className="h-5 w-5" />, cls: mute }] : []),
    { id: "email" as Id, label: t.email, href: mail, icon: <Mail className="h-5 w-5" />, cls: mute },
  ];
  const shown = primaryOnly ? all.slice(0, 1) : all;
  const btn = size === "sm" ? "h-10 px-6 text-sm" : "h-14 px-8 text-base";

  return (
    <div className={`flex flex-col sm:flex-row flex-wrap gap-4 ${className}`}>
      {shown.map((ch) => (
        <a
          key={ch.id}
          href={ch.href}
          target={ch.id === "whatsapp" ? "_blank" : undefined}
          rel="noopener noreferrer"
          onClick={() => trackEnContact(ch.id)}
        >
          <Button size={size === "sm" ? "sm" : "lg"} className={`${btn} rounded-full font-semibold gap-2 w-full sm:w-auto ${ch.cls}`}>
            {ch.icon}
            {label ?? ch.label}
          </Button>
        </a>
      ))}
    </div>
  );
}
