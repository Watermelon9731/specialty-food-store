import type { Dictionary } from "@/i18n";

type LegalDict = Dictionary["terms"];

// Shared layout for terms and privacy (same dictionary shape).
export function LegalView({ t }: { t: LegalDict }) {
  return (
    <div className="min-h-screen bg-[#f8f7f4] py-12 md:py-16 border-t border-slate-100">
      <div className="container mx-auto max-w-4xl px-4 md:px-6">
        <article className="rounded-[2rem] bg-white border border-slate-100 shadow-sm p-6 md:p-10 space-y-8">
          <header className="space-y-3">
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">
              {t.eyebrow}
            </p>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 leading-tight">
              {t.h1}
            </h1>
            <p className="text-sm text-slate-500">{t.updated}</p>
          </header>

          {t.sections.map((sec) => (
            <section key={sec.h} className="space-y-2">
              <h2 className="text-xl font-bold text-slate-900">{sec.h}</h2>
              <p className="text-slate-600 leading-relaxed">{sec.p}</p>
            </section>
          ))}
        </article>
      </div>
    </div>
  );
}
