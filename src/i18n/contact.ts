export function enContact(env: { phone?: string; whatsapp?: string }) {
  const phone = env.phone || undefined;
  const tel = phone ? `tel:${phone}` : null;
  const wa = !!phone && env.whatsapp === "true";
  const whatsappUrl = (text: string) =>
    wa ? `https://wa.me/${phone!.replace(/^\+/, "")}?text=${encodeURIComponent(text)}` : null;
  const primary: "whatsapp" | "call" | "email" = wa ? "whatsapp" : phone ? "call" : "email";
  return { tel, whatsappUrl, primary };
}

// "+84353526385" -> "+84 353 526 385"; other formats are shown as given.
export function formatEnPhone(phone: string): string {
  const m = /^\+84(\d{3})(\d{3})(\d{3})$/.exec(phone);
  return m ? `+84 ${m[1]} ${m[2]} ${m[3]}` : phone;
}

type Gtag =(...a: unknown[]) => void;

export function trackEnContact(method: "whatsapp" | "call" | "email"): void {
  const g = (globalThis as { window?: { gtag?: Gtag } }).window?.gtag;
  if (typeof g === "function")
    g("event", "en_contact_click", { method, page: location.pathname });
}
