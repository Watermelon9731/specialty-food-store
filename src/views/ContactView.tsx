import { Badge } from "@/components/ui/badge";
import { CONTACT_INFO } from "@/constants/path";
import { ChefHat, Mail, MapPin, Phone } from "lucide-react";
import { getDictionary } from "@/i18n";
import type { Lang } from "@/i18n/routing";
import { EnContactButtons } from "@/components/EnContactButtons";
import { formatEnPhone } from "@/i18n/contact";

// English contact page: no form, just WhatsApp / call / email. The Vietnamese page keeps its own client page.
export function ContactView({ lang }: { lang: Lang }) {
  const t = getDictionary(lang).contact;
  const phone = process.env.NEXT_PUBLIC_EN_PHONE || undefined;
  const cards = [
    ...(phone
      ? [{ icon: <Phone className="w-5 h-5" />, label: t.phoneLabel, value: formatEnPhone(phone), color: "bg-[#25D366]" }]
      : []),
    { icon: <Mail className="w-5 h-5" />, label: t.emailLabel, value: CONTACT_INFO.EMAIL, color: "bg-[#1a3d2b]" },
    { icon: <MapPin className="w-5 h-5" />, label: t.addressLabel, value: t.address, color: "bg-emerald-600" },
  ];

  return (
    <div className="min-h-screen bg-[#f8f7f4]">
      <div className="bg-[#1a3d2b] text-white py-16 px-4 md:px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.05)_1px,transparent_1px)] bg-size-[24px_24px] pointer-events-none" />
        <div className="container mx-auto max-w-7xl relative z-10">
          <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-widest mb-4">
            <ChefHat className="w-4 h-4" />
            {t.eyebrow}
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">{t.h1}</h1>
          <p className="text-emerald-200/80 text-lg max-w-xl">{t.sub}</p>
        </div>
      </div>

      <div className="container mx-auto max-w-3xl px-4 md:px-6 py-16 space-y-10">
        <div>
          <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 rounded-full px-4 py-1.5 mb-4">
            {t.badge}
          </Badge>
          <h2 className="text-3xl font-bold text-slate-900 mb-4 leading-tight">
            {t.h2a}
            <br />
            {t.h2b}
          </h2>
          <p className="text-slate-500 text-lg leading-relaxed mb-6">{t.lead}</p>
          <EnContactButtons text={t.waText} />
        </div>

        <div className="space-y-4">
          {cards.map((c) => (
            <div
              key={c.label}
              className="flex items-start gap-4 p-5 bg-white border border-slate-100 rounded-2xl"
            >
              <div className={`h-11 w-11 ${c.color} rounded-xl flex items-center justify-center text-white shrink-0`}>
                {c.icon}
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-0.5">{c.label}</p>
                <p className="text-slate-800 font-semibold">{c.value}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-[#1a3d2b] text-white rounded-2xl p-6 space-y-3">
          <p className="text-xs font-bold uppercase tracking-widest text-emerald-400 mb-4">{t.hoursTitle}</p>
          {t.hours.map((h) => (
            <div key={h.day} className="flex items-center justify-between text-sm">
              <span className="text-emerald-100/80">{h.day}</span>
              <span className="font-semibold text-white">{h.time}</span>
            </div>
          ))}
          <p className="text-xs text-emerald-100/60 pt-2">{t.hoursNote}</p>
        </div>
      </div>
    </div>
  );
}
