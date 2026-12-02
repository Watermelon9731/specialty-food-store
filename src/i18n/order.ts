// Pure, no imports: the node tests import this file directly.
type OrderItem = {
  name: string;
  nameEn?: string;
  price: number;
  quantity: number;
  unitType: string;
};

export function formatVND(amount: number, locale = "vi-VN") {
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: "VND",
  }).format(amount);
}

/**
 * Build the order message text used across all channels.
 * `units` maps a raw unit (e.g. "cây") to its EN label; unknown units stay raw.
 */
export function buildOrderMessage(
  items: OrderItem[],
  subtotal: number,
  lang: "vi" | "en",
  units: Record<string, string>,
): string {
  if (lang === "en") {
    const lines = [
      "🛒 NEW ORDER - Tré Bà Liên",
      "━━━━━━━━━━━━━━━━━",
      "",
      ...items.map(
        (item, idx) =>
          `${idx + 1}. ${item.nameEn || item.name} x${item.quantity} ${units[item.unitType] ?? item.unitType}\n   Unit price: ${formatVND(item.price, "en-US")}\n   Line total: ${formatVND(item.price * item.quantity, "en-US")}`,
      ),
      "",
      "━━━━━━━━━━━━━━━━━",
      `💰 Total: ${formatVND(subtotal, "en-US")}`,
      "",
      "📦 Delivery details:",
      "Full name: ",
      "Phone: ",
      "Address: ",
      "",
      "Thank you for ordering from Tré Bà Liên! 🙏",
    ];
    return lines.join("\n");
  }
  const lines = [
    "🛒 ĐƠN HÀNG MỚI - Tré Bà Liên",
    "━━━━━━━━━━━━━━━━━",
    "",
    ...items.map(
      (item, idx) =>
        `${idx + 1}. ${item.name}\n   Số lượng: ${item.quantity} ${item.unitType}\n   Đơn giá: ${formatVND(item.price)}\n   Thành tiền: ${formatVND(item.price * item.quantity)}`,
    ),
    "",
    "━━━━━━━━━━━━━━━━━",
    `💰 Tổng cộng: ${formatVND(subtotal)}`,
    "",
    "📦 Thông tin giao hàng:",
    "Họ tên: ",
    "SĐT: ",
    "Địa chỉ: ",
    "",
    "Cảm ơn bạn đã đặt hàng tại Tré Bà Liên! 🙏",
  ];
  return lines.join("\n");
}
