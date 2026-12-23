import Link from "next/link";
import { notFound } from "next/navigation";
import { FaWhatsapp } from "react-icons/fa";
import BatalkanPesanan from "@/components/pembeli/BatalkanPesanan";
import KartuPaket from "@/components/pembeli/KartuPaket";
import KepalaUndangan from "@/components/pembeli/KepalaUndangan";
import PilihPaket from "@/components/pembeli/PilihPaket";
import { EmptyState, Maskot } from "@/components/ui";
import { formatDate, formatRupiah } from "@/lib/format";
import { ADMIN_WA, ORDER_STATUS, orderCode, orderMessage, whatsappLink } from "@/lib/orders";
import { getOwnInvitation, listActivePackages, listGuests } from "@/lib/queries";
import { requireRole } from "@/lib/session";
import { coupleName, missingFields, planProblems, shownStatus, STATUS } from "@/lib/undangan";

export const metadata = { title: "Paket" };

function Pending({ id, order }) {
  return (
    <div className="panel mx-auto max-w-2xl overflow-hidden">
      <div className="flex items-center gap-5 bg-utama-muda p-6 sm:px-8">
        <Maskot pose="slime-sapa" className="w-24 shrink-0" />
        <div>
          <h2 className="text-xl">Pesanan {orderCode(order.number)} sudah dibuat</h2>
          <p className="mt-1 text-teks-soft">Paket {order.plan.name}, tinggal dibayar</p>
          <p className="text-3xl font-extrabold tracking-tight">{formatRupiah(order.price)}</p>
        </div>
      </div>
      <div className="p-6 sm:p-8">
        <ol className="list-decimal space-y-2 pl-5 marker:font-bold marker:text-utama">
          <li>Tekan tombol di bawah, lalu kirim pesannya ke admin.</li>
          <li>Admin membalas dengan QRIS atau nomor rekening. Bayar sesuai total.</li>
          <li>Kirim bukti bayar di chat yang sama.</li>
          <li>Setelah admin memeriksa, undanganmu aktif dan tanda airnya hilang.</li>
        </ol>
        <a
          href={whatsappLink(ADMIN_WA, orderMessage(order))}
          target="_blank"
          rel="noreferrer"
          className="btn btn-utama mt-6 w-full"
        >
          <FaWhatsapp size={20} aria-hidden="true" /> Pesan lewat WhatsApp
        </a>
        <BatalkanPesanan id={id} />
      </div>
    </div>
  );
}

function Active({ id, invitation }) {
  return (
    <div className="mx-auto max-w-md">
      <Maskot pose="slime-senang" className="mx-auto -mb-[9px] w-32" />
      <div className="panel p-6 sm:p-8">
        <h2 className="mb-5 text-xl">Undanganmu sudah aktif</h2>
        <KartuPaket plan={{ ...invitation.plan, price: invitation.order.price }} />
        <p className="mt-5 rounded-xl bg-latar p-3 text-sm">
          Aktif sampai <strong>{formatDate(invitation.activeUntil)}</strong>. Kalau tanggal acaramu
          berubah, masa aktifnya ikut menyesuaikan.
        </p>
        <Link href={`/user/undangan/${id}/tamu`} className="btn btn-utama mt-5 w-full">
          Kirim ke tamu
        </Link>
      </div>
    </div>
  );
}

export default async function Page({ params }) {
  const { id } = await params;
  const viewer = await requireRole("user", `/user/undangan/${id}/pesan`);
  const invitation = await getOwnInvitation(viewer, id);
  if (!invitation) notFound();
  const { content, photos, slug, order } = invitation;
  const status = shownStatus(invitation);
  const missing = missingFields(content);

  let body;
  if (status === STATUS.ENDED) {
    body = (
      <EmptyState
        title="Masa aktif undangan ini sudah berakhir"
        text={`Undangan ini aktif sampai ${formatDate(invitation.activeUntil)}.`}
      />
    );
  } else if (status === STATUS.ACTIVE) body = <Active id={id} invitation={invitation} />;
  else if (status === STATUS.PENDING) body = <Pending id={id} order={order} />;
  else if (missing.length) {
    body = (
      <EmptyState title="Lengkapi isinya dulu" text={`Yang masih kosong: ${missing.join(", ")}.`}>
        <Link href={`/user/undangan/${id}`} className="btn btn-utama">
          Lengkapi undangan
        </Link>
      </EmptyState>
    );
  } else {
    const [packages, guests] = await Promise.all([listActivePackages(), listGuests(id)]);
    body = (
      <>
        {order?.status === ORDER_STATUS.REJECTED && (
          <div className="mb-6 rounded-2xl bg-red-50 p-5 text-red-900">
            <p className="font-semibold">Pesanan {orderCode(order.number)} ditolak admin</p>
            <p className="mt-1">Alasannya: {order.rejectReason}</p>
            <p className="mt-1">Kamu bisa memesan lagi di bawah ini.</p>
          </div>
        )}
        <PilihPaket
          id={id}
          phone={viewer.phone}
          packages={packages.map((plan) => ({
            ...plan,
            problems: planProblems(plan, { content, photos, guestCount: guests.length }),
          }))}
        />
      </>
    );
  }

  return (
    <div className="wadah py-6">
      <KepalaUndangan id={id} slug={slug} title={coupleName(content)} status={status} />
      {body}
    </div>
  );
}
