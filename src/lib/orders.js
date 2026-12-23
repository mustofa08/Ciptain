import { formatRupiah } from "./format.js";

export const ADMIN_WA = "6281515434168";

export const ORDER_STATUS = {
  PENDING: "Menunggu bayar",
  PAID: "Lunas",
  REJECTED: "Ditolak",
  CANCELLED: "Dibatalkan",
};

export const ORDER_STATUSES = Object.values(ORDER_STATUS);

export const orderCode = (number) => `CPT-${String(number).padStart(4, "0")}`;

export function whatsappLink(phone, message) {
  const query = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${phone}${query}`;
}

export const orderMessage = (order) =>
  [
    `Halo Ciptain, saya mau bayar pesanan *${orderCode(order.number)}*.`,
    "",
    `Undangan: ${order.title}`,
    `Paket: ${order.plan.name}`,
    `Total: ${formatRupiah(order.price)}`,
    `Nama: ${order.customerName}`,
    "",
    "Mohon dikirim QRIS atau nomor rekeningnya.",
  ].join("\n");
