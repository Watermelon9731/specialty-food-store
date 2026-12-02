export function enContact(env: { phone?: string; whatsapp?: string }) {
  const phone = env.phone || undefined;
  const tel = phone ? `tel:${phone}` : null;
  const wa = !!phone && env.whatsapp === "true";
  const whatsappUrl = (text: string) =>
    wa ? `https://wa.me/${phone!.replace(/^\+/, "")}?text=${encodeURIComponent(text)}` : null;
  const primary: "whatsapp" | "call" | "email" = wa ? "whatsapp" : phone ? "call" : "email";
  return { tel, whatsappUrl, primary };
}

type Gtag = (...a: unknown[]) => void;

export function trackEnContact(method: "whatsapp" | "call" | "email"): void {
  const g = (globalThis as { window?: { gtag?: Gtag } }).window?.gtag;
  if (typeof g === "function")
    g("event", "en_contact_click", { method, page: location.pathname });
}
