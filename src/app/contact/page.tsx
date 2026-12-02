import { Badge } from "@/components/ui/badge";
import { CONTACT_INFO } from "@/constants/path";
import { formatPhoneNumber } from "@/lib/utils";
import { ChefHat, Phone, Mail, MapPin, Facebook } from "lucide-react";

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-[#f8f7f4]">
      {/* ── Hero ── */}
      <div className="bg-[#1a3d2b] text-white py-16 px-4 md:px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(rgba(255,255,255,0.05)_1px,transparent_1px)] bg-size-[24px_24px] pointer-events-none" />
        <div className="container mx-auto max-w-7xl relative z-10">
          <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-widest mb-4">
            <ChefHat className="w-4 h-4" />
            Liên hệ
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Hỏi gì cũng được
          </h1>
          <p className="text-emerald-200/80 text-lg max-w-xl">
            Cần tư vấn món, hỏi đơn hàng hay đặt số lượng lớn, cứ nhắn cho mình.
          </p>
        </div>
      </div>

      {/* ── Content ── */}
      <div className="container mx-auto max-w-3xl px-4 md:px-6 py-16">
        {/* Left — info */}
        <div className="space-y-10">
          <div>
            <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 rounded-full px-4 py-1.5 mb-4">
              Thông tin liên hệ
            </Badge>
            <h2 className="text-3xl font-bold text-slate-900 mb-4 leading-tight">
              Liên hệ
              <br />
              với mình.
            </h2>
            <p className="text-slate-500 text-lg leading-relaxed">
              Nhắn Zalo là nhanh nhất. Hỏi chọn món, đặt số lượng lớn hay hỏi
              cách làm từng món, mình đều trả lời.
            </p>
          </div>

          {/* Contact cards */}
          <div className="space-y-4">
            {[
              {
                icon: <Phone className="w-5 h-5" />,
                label: "Điện thoại / Zalo",
                value: `${CONTACT_INFO.PHONE_CODE} ${formatPhoneNumber(CONTACT_INFO.PHONE)}`,
                href: CONTACT_INFO.ZALO,
                color: "bg-[#0068FF]",
              },
              {
                icon: <Facebook className="w-5 h-5" />,
                label: "Facebook Messenger",
                value: "Nhắn tin qua Facebook",
                href: CONTACT_INFO.FACEBOOK_MESSENGER,
                color: "bg-[#1877F2]",
              },
              {
                icon: <Mail className="w-5 h-5" />,
                label: "Email",
                value: CONTACT_INFO.EMAIL,
                href: `mailto:${CONTACT_INFO.EMAIL}`,
                color: "bg-[#1a3d2b]",
              },
              {
                icon: <MapPin className="w-5 h-5" />,
                label: "Địa chỉ",
                value: CONTACT_INFO.ADDRESS,
                href: "https://maps.google.com",
                color: "bg-emerald-600",
              },
            ].map((c) => (
              <a
                key={c.label}
                href={c.href}
                target={
                  c.href.startsWith("http") || c.href.startsWith("https")
                    ? "_blank"
                    : undefined
                }
                rel="noopener noreferrer"
                className="flex items-start gap-4 p-5 bg-white border border-slate-100 rounded-2xl hover:border-emerald-200 hover:shadow-md transition-all duration-200 group"
              >
                <div
                  className={`h-11 w-11 ${c.color} rounded-xl flex items-center justify-center text-white shrink-0 group-hover:scale-110 transition-all duration-200`}
                >
                  {c.icon}
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-slate-400 mb-0.5">
                    {c.label}
                  </p>
                  <p className="text-slate-800 font-semibold">{c.value}</p>
                </div>
              </a>
            ))}
          </div>

          {/* Hours */}
          <div className="bg-[#1a3d2b] text-white rounded-2xl p-6 space-y-3">
            <p className="text-xs font-bold uppercase tracking-widest text-emerald-400 mb-4">
              Giờ nhận đơn
            </p>
            {[
              { day: "Thứ 2 - Thứ 6", time: "7:00 - 21:00" },
              { day: "Thứ 7 - Chủ nhật", time: "8:00 - 18:00" },
              { day: "Ngày lễ Tết", time: "Liên hệ trước" },
            ].map((h) => (
              <div
                key={h.day}
                className="flex items-center justify-between text-sm"
              >
                <span className="text-emerald-100/80">{h.day}</span>
                <span className="font-semibold text-white">{h.time}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
