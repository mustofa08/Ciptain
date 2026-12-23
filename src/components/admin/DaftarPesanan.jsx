"use client";
import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { RefreshCw } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { decideOrder } from "@/actions/admin";
import { useFeedback } from "@/components/Feedback";
import { EmptyState, PageHeader, StatusBadge } from "@/components/ui";
import { formatDate, formatRupiah } from "@/lib/format";
import { ORDER_STATUS, ORDER_STATUSES, orderCode, whatsappLink } from "@/lib/orders";
import { callAction } from "@/lib/panggil";

const ALL = "Semua";
const REFRESH_MS = 30_000;

const QUESTIONS = {
  verifikasi: (o) => ({
    title: `Verifikasi ${orderCode(o.number)}?`,
    text: `Pastikan ${formatRupiah(o.price)} dari ${o.customerName} sudah masuk di mutasi. Undangannya langsung aktif tanpa tanda air.`,
    action: "Verifikasi",
  }),
  tolak: (o) => ({
    title: `Tolak ${orderCode(o.number)}?`,
    text: "Undangan kembali menjadi draf dan pembeli bisa memesan lagi.",
    input: { label: "Alasan, dibaca pembeli" },
    action: "Tolak pesanan",
    danger: true,
  }),
  batal: (o) => ({
    title: `Batalkan verifikasi ${orderCode(o.number)}?`,
    text: "Undangan langsung nonaktif dan tamu tidak bisa membukanya sampai diverifikasi lagi.",
    action: "Batalkan verifikasi",
    danger: true,
  }),
};
const DONE = {
  verifikasi: "Pesanan lunas dan undangan aktif.",
  tolak: "Pesanan ditolak.",
  batal: "Verifikasi dibatalkan.",
};

export default function DaftarPesanan({ orders }) {
  const { toast, confirm } = useFeedback();
  const router = useRouter();
  const [loading, startRefresh] = useTransition();
  const [filter, setFilter] = useState(ALL);
  const [savingId, setSavingId] = useState(null);
  const knownIds = useRef(null);

  const refresh = () => startRefresh(() => router.refresh());

  // Cek pesanan baru hanya saat halaman terlihat, supaya Neon bisa tidur.
  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") router.refresh();
    }, REFRESH_MS);
    return () => clearInterval(timer);
  }, [router]);

  useEffect(() => {
    const fresh = knownIds.current ? orders.filter((o) => !knownIds.current.has(o.id)) : [];
    knownIds.current = new Set(orders.map((o) => o.id));
    if (fresh.length === 1) {
      toast(`Pesanan baru dari ${fresh[0].customerName}: ${orderCode(fresh[0].number)}`);
    } else if (fresh.length > 1) toast(`${fresh.length} pesanan baru masuk.`);
  }, [orders, toast]);

  const decide = async (order, decision) => {
    const answer = await confirm(QUESTIONS[decision](order));
    if (!answer) return;
    setSavingId(order.id);
    const { error } = await callAction(decideOrder, order.id, decision, answer);
    setSavingId(null);
    toast(error || DONE[decision], error ? "gagal" : "sukses");
  };

  const count = (status) => orders.filter((o) => o.status === status).length;
  const revenue = orders
    .filter((o) => o.status === ORDER_STATUS.PAID)
    .reduce((sum, o) => sum + o.price, 0);
  const shown = filter === ALL ? orders : orders.filter((o) => o.status === filter);

  return (
    <>
      <PageHeader
        title="Pesanan"
        text={`Cocokkan mutasi rekening atau QRIS dulu, baru verifikasi. Sudah lunas ${formatRupiah(revenue)}.`}
      >
        <button
          type="button"
          onClick={refresh}
          disabled={loading}
          className="btn btn-garis btn-kecil"
        >
          <RefreshCw size={18} className={loading ? "animate-spin" : ""} aria-hidden="true" />
          Muat ulang
        </button>
      </PageHeader>

      <div role="group" aria-label="Filter status" className="mb-5 flex flex-wrap gap-2">
        {[ALL, ...ORDER_STATUSES].map((status) => (
          <button
            key={status}
            type="button"
            className="chip"
            aria-pressed={filter === status}
            onClick={() => setFilter(status)}
          >
            {status} ({status === ALL ? orders.length : count(status)})
          </button>
        ))}
      </div>

      {shown.length === 0 ? (
        <EmptyState title="Tidak ada pesanan di sini" />
      ) : (
        <ul className="panel divide-y">
          {shown.map((order) => (
            <li
              key={order.id}
              className={`grid gap-x-6 gap-y-3 p-5 first:rounded-t-[20px] last:rounded-b-[20px] lg:grid-cols-[minmax(0,1fr)_9rem_9.5rem] ${
                order.status === ORDER_STATUS.PENDING ? "bg-amber-50/60" : ""
              }`}
            >
              <div className="min-w-0">
                <p className="text-lg font-bold">{order.customerName}</p>
                <p className="break-words text-sm text-teks-soft">
                  {orderCode(order.number)}, {formatDate(order.createdAt)}, undangan {order.title}
                </p>
                <p className="break-words text-sm text-teks-soft">
                  +{order.customerPhone}, {order.customerEmail}
                </p>
                {order.rejectReason && (
                  <p className="mt-2 text-sm">
                    <strong>Alasan ditolak:</strong> {order.rejectReason}
                  </p>
                )}
              </div>
              <div className="flex items-baseline gap-3 lg:block">
                <p className="text-lg font-bold tabular-nums">{formatRupiah(order.price)}</p>
                <p className="text-sm text-teks-soft">Paket {order.plan.name}</p>
              </div>
              <div>
                <StatusBadge status={order.status} />
              </div>
              <div className="flex flex-wrap items-center gap-2 lg:col-span-3">
                {order.status === ORDER_STATUS.PENDING && (
                  <>
                    <button
                      type="button"
                      disabled={savingId === order.id}
                      onClick={() => decide(order, "verifikasi")}
                      className="btn btn-utama btn-kecil"
                    >
                      Verifikasi
                    </button>
                    <button
                      type="button"
                      disabled={savingId === order.id}
                      onClick={() => decide(order, "tolak")}
                      className="btn btn-garis btn-kecil text-red-700"
                    >
                      Tolak
                    </button>
                  </>
                )}
                {order.status === ORDER_STATUS.PAID && (
                  <button
                    type="button"
                    disabled={savingId === order.id}
                    onClick={() => decide(order, "batal")}
                    className="btn btn-garis btn-kecil"
                  >
                    Batalkan verifikasi
                  </button>
                )}
                {order.slug && (
                  <a
                    href={`/u/${order.slug}`}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-garis btn-kecil"
                  >
                    Lihat undangan
                  </a>
                )}
                <a
                  href={whatsappLink(
                    order.customerPhone,
                    `Halo ${order.customerName}, ini admin Ciptain tentang pesanan ${orderCode(order.number)}.`,
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-garis btn-kecil"
                >
                  <FaWhatsapp size={18} aria-hidden="true" /> Chat
                </a>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
