export function enContact(env: { phone?: string; whatsapp?: string }) {
  const phone = env.phone || undefined;
  const tel = phone ? `tel:${phone}` : null;
  const wa = !!phone && env.whatsapp === "true";
  const whatsappUrl = (text: string) =>
    wa ? `https://wa.me/${phone!.replace(/^\+/, "")}?text=${encodeURIComponent(text)}` : null;
  const primary: "whatsapp" | "call" | "email" = wa ? "whatsapp" : phone ? "call" : "email";
  return { tel, whatsappUrl, primary };
}
