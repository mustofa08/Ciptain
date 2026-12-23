import { displayPrice } from "./format";

export const ADMIN_WA = "6281515434168";

export const ORDER_STATUS = {
  PENDING: "Menunggu Pembayaran",
  PROCESS: "Diproses",
  DONE: "Selesai",
  CANCELLED: "Dibatalkan",
};

export const ORDER_STATUSES = Object.values(ORDER_STATUS);

export const PAYMENT_METHODS = ["Transfer Bank", "QRIS", "GoPay", "OVO", "Dana"];

export function whatsappLink(phone, message) {
  const query = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${phone}${query}`;
}

export function orderMessage(order) {
  return [
    "Halo Admin, saya ingin konfirmasi pesanan di *Ciptain*.",
    "",
    "*Detail pesanan*",
    `Nama: ${order.customer_name}`,
    `Email: ${order.customer_email}`,
    `WhatsApp: ${order.customer_phone}`,
    `Template: ${order.template_name}`,
    `Harga: ${displayPrice(order.price)}`,
    `Pembayaran: ${order.payment_method}`,
    "",
    `Catatan: ${order.note || "-"}`,
  ].join("\n");
}
