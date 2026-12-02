"use client";

import { useState, useEffect, useRef } from "react";
import { MessageCircle, X, Facebook, Mail, Phone } from "lucide-react";
import { getDictionary } from "@/i18n";
import { enContact, trackEnContact } from "@/i18n/contact";
import { useLang } from "./LangProvider";
import { CONTACT_INFO } from "@/constants/path";
import ZaloIcon from "../icons/ZaloIcon";
import { useSelectedLayoutSegment } from "next/navigation";

const GREEN = {
  bg: "bg-[#1a3d2b]",
  hoverBg: "hover:bg-[#3a7851]",
  shadow: "shadow-[#1a3d2b]/30",
};

function channelsFor(lang: "vi" | "en") {
  const t = getDictionary(lang).contactWidget;
  const email = {
    id: "email",
    label: t.email,
    href: `mailto:${CONTACT_INFO.EMAIL}`,
    icon: <Mail className="w-5 h-5" />,
    ...GREEN,
  };
  if (lang === "vi") {
    return [
      {
        id: "zalo",
        label: t.zalo,
        href: CONTACT_INFO.ZALO,
        icon: <ZaloIcon />,
        bg: "bg-[#0068FF]",
        hoverBg: "hover:bg-[#0055d4]",
        shadow: "shadow-[#0068FF]/30",
      },
      {
        id: "facebook",
        label: t.facebook,
        href: CONTACT_INFO.FACEBOOK,
        icon: <Facebook className="w-5 h-5" />,
        bg: "bg-[#1877F2]",
        hoverBg: "hover:bg-[#1466d8]",
        shadow: "shadow-[#1877F2]/30",
      },
      email,
    ];
  }
  const c = enContact({
    phone: process.env.NEXT_PUBLIC_EN_PHONE,
    whatsapp: process.env.NEXT_PUBLIC_EN_WHATSAPP,
  });
  const wa = c.whatsappUrl(t.waText);
  return [
    ...(wa
      ? [{ id: "whatsapp", label: t.whatsapp, href: wa, icon: <MessageCircle className="w-5 h-5" />, bg: "bg-[#25D366]", hoverBg: "hover:bg-[#1ebe5b]", shadow: "shadow-[#25D366]/30" }]
      : []),
    ...(c.tel
      ? [{ id: "call", label: t.call, href: c.tel, icon: <Phone className="w-5 h-5" />, ...GREEN }]
      : []),
    email,
  ];
}

export function FloatingContact() {
  const lang = useLang();
  const t = getDictionary(lang).contactWidget;
  const CONTACT_CHANNELS = channelsFor(lang);
  const segment = useSelectedLayoutSegment(); // route nội bộ, xem Header
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () =>
        document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [isOpen]);

  // Close on ESC
  useEffect(() => {
    function handleEsc(e: KeyboardEvent) {
      if (e.key === "Escape") setIsOpen(false);
    }
    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, []);

  if (segment === "admin") {
    return null;
  }

  return (
    <>
      {/* Backdrop overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/20 backdrop-blur-[2px] z-998"
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* FAB container */}
      <div
        ref={containerRef}
        className="fixed bottom-[calc(1rem+env(safe-area-inset-bottom))] max-[375px]:bottom-[calc(0.75rem+env(safe-area-inset-bottom))] right-3 max-[375px]:right-2 sm:bottom-8 sm:right-6 z-999 flex flex-col-reverse items-end gap-2.5 max-[375px]:gap-2 sm:gap-3"
      >
        {/* Main toggle button */}
        <button
          onClick={() => setIsOpen((prev) => !prev)}
          className={`relative h-12 w-12 max-[375px]:h-10 max-[375px]:w-10 sm:h-[60px] sm:w-[60px] rounded-full flex items-center justify-center text-white shadow-2xl transition-colors duration-300 ${
            isOpen
              ? "bg-slate-500 hover:bg-slate-700 shadow-slate-900/30"
              : "bg-[#3a7851] hover:bg-[#0055d4] shadow-[#0068FF]/40"
          }`}
          aria-label={isOpen ? t.close : t.open}
        >
          {isOpen ? (
            <X className="w-6 h-6 max-[375px]:w-5 max-[375px]:h-5" />
          ) : (
            <MessageCircle className="w-6 h-6 max-[375px]:w-5 max-[375px]:h-5" />
          )}

          {/* Pulse ring when closed */}
          {!isOpen && (
            <span className="absolute inset-0 rounded-full bg-[#0068FF] animate-ping opacity-20 pointer-events-none" />
          )}
        </button>

        {/* Expandable contact buttons */}
        {isOpen && (
          <div className="flex flex-col items-end gap-2.5 max-[375px]:gap-2">
            {CONTACT_CHANNELS.map((channel, idx) => (
              <a
                key={channel.id}
                href={channel.href}
                target={/^(mailto|tel):/.test(channel.href) ? undefined : "_blank"}
                rel="noopener noreferrer"
                className="flex items-center gap-3 max-[375px]:gap-2 group"
                style={{ transitionDelay: `${idx * 60}ms` }}
                onClick={() => {
                  if (lang === "en") trackEnContact(channel.id as "whatsapp" | "call" | "email");
                  setIsOpen(false);
                }}
              >
                {/* Label tooltip */}
                <span className="bg-[#3a7851] text-white text-sm font-semibold px-4 py-2 rounded-xl shadow-lg opacity-0 group-hover:opacity-100 transition-opacity duration-200 whitespace-nowrap sm:block hidden">
                  {channel.label}
                </span>
                {/* Mobile label — always visible */}
                <span className="bg-[#3a7851] text-white text-sm max-[375px]:text-xs font-semibold px-4 max-[375px]:px-3 py-2 max-[375px]:py-1.5 rounded-xl shadow-lg whitespace-nowrap sm:hidden block">
                  {channel.label}
                </span>
                {/* Icon button */}
                <div
                  className={`h-11 w-11 max-[375px]:h-9 max-[375px]:w-9 sm:h-13 sm:w-13 rounded-full ${channel.bg} ${channel.hoverBg} text-white flex items-center justify-center shadow-xl ${channel.shadow} transition-all duration-200 hover:scale-110`}
                >
                  {channel.icon}
                </div>
              </a>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
