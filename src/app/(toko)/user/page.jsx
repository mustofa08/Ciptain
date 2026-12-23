import Link from "next/link";
import { LogOut, Plus, UserCog } from "lucide-react";
import HapusUndangan from "@/components/pembeli/HapusUndangan";
import TombolKeluar from "@/components/TombolKeluar";
import { EmptyState, PageHeader, StatusBadge } from "@/components/ui";
import SampulTemplate from "@/components/undangan/SampulTemplate";
import { orderCode } from "@/lib/orders";
import { listInvitationsOf } from "@/lib/queries";
import { requireRole } from "@/lib/session";
import {
  coupleName,
  firstDate,
  longDate,
  missingFields,
  shownStatus,
  STATUS,
} from "@/lib/undangan";

export const metadata = { title: "Undangan saya" };

/** Satu langkah berikutnya untuk tiap undangan, supaya pembeli tidak perlu menebak. */
function nextStep(invitation, status) {
  const base = `/user/undangan/${invitation.id}`;
  const { order, guests } = invitation;
  if (status === STATUS.ENDED) {
    return {
      text: "Masa aktifnya sudah berakhir.",
      label: "Lihat ucapan tamu",
      to: `${base}/tamu`,
    };
  }
  if (status === STATUS.ACTIVE) {
    return {
      text: guests.total
        ? `${guests.sent} dari ${guests.total} tamu sudah dikirimi, ${guests.coming} orang akan hadir.`
        : "Sudah aktif. Tambahkan tamu, lalu kirim linknya.",
      label: guests.total ? "Kelola tamu" : "Tambah tamu",
      to: `${base}/tamu`,
    };
  }
  if (status === STATUS.PENDING) {
    return {
      text: `Pesanan ${orderCode(order.number)} menunggu pembayaran dan pemeriksaan admin.`,
      label: "Bayar lewat WhatsApp",
      to: `${base}/pesan`,
    };
  }
  if (order?.status === "Ditolak") {
    return {
      text: `Pesanan ${orderCode(order.number)} ditolak: ${order.rejectReason}`,
      label: "Pesan lagi",
      to: `${base}/pesan`,
    };
  }
  const missing = missingFields(invitation.content).length;
  return missing
    ? { text: `Masih ada ${missing} isian yang perlu dilengkapi.`, label: "Lanjut isi", to: base }
    : { text: "Isinya sudah lengkap.", label: "Pilih paket", to: `${base}/pesan` };
}

const STAGES = ["Isi", "Pesan", "Aktif"];
const DONE = { [STATUS.DRAFT]: 0, [STATUS.PENDING]: 1, [STATUS.ACTIVE]: 3 };

/** Sejauh mana undangan ini, dari mengisi sampai aktif. */
function Kemajuan({ status }) {
  const done = DONE[status];
  return (
    <ol aria-hidden="true" className="mt-3 flex w-full max-w-[15rem] gap-1.5 text-[13px]">
      {STAGES.map((stage, i) => (
        <li key={stage} className="flex-1">
          <span
            className={`mb-1 block h-1.5 rounded-full ${i < done ? "bg-slime" : i === done ? "bg-lembut" : "bg-teks-garis"}`}
          />
          <span className={i <= done ? "font-semibold" : "text-teks-soft"}>{stage}</span>
        </li>
      ))}
    </ol>
  );
}

export default async function Page() {
  const viewer = await requireRole("user", "/user");
  const invitations = await listInvitationsOf(viewer.id);
  return (
    <div className="wadah py-10">
      <PageHeader title="Undangan saya" text={`Halo, ${viewer.name}.`}>
        <Link href="/shop" className="btn btn-utama btn-kecil">
          <Plus size={18} aria-hidden="true" /> Buat undangan
        </Link>
        <Link href="/user/profile" className="btn btn-garis btn-kecil">
          <UserCog size={18} aria-hidden="true" /> Profil
        </Link>
        <TombolKeluar className="btn btn-garis btn-kecil text-red-600">
          <LogOut size={18} aria-hidden="true" /> Keluar
        </TombolKeluar>
      </PageHeader>

      {invitations.length === 0 ? (
        <EmptyState
          pose="slime-sapa"
          title="Belum ada undangan"
          text="Pilih template dan isi datamu. Undangan yang kamu simpan muncul di sini."
        >
          <Link href="/shop" className="btn btn-utama">
            Pilih template
          </Link>
        </EmptyState>
      ) : (
        <ul className="grid gap-4 lg:grid-cols-2">
          {invitations.map((invitation) => {
            const { id, content, design, palette } = invitation;
            const status = shownStatus(invitation);
            const step = nextStep(invitation, status);
            const name = coupleName(content);
            return (
              <li key={id} className="panel flex gap-4 p-4 sm:gap-5 sm:p-5">
                <div className="w-24 shrink-0 sm:w-28">
                  <SampulTemplate
                    template={{ name, design, palette }}
                    content={content}
                    className="rounded-2xl"
                  />
                </div>
                <div className="flex min-w-0 flex-1 flex-col items-start">
                  <StatusBadge status={status} />
                  <h2 className="mt-2 break-words text-xl">{name}</h2>
                  <p className="text-sm text-teks-soft">
                    {longDate(firstDate(content)) || "Tanggal belum diisi"}
                  </p>
                  {status !== STATUS.ENDED && <Kemajuan status={status} />}
                  <p className="mt-3">{step.text}</p>
                  <div className="mt-auto flex w-full flex-wrap items-center pt-3">
                    <Link href={step.to} className="btn btn-utama btn-kecil">
                      {step.label}
                    </Link>
                    {status !== STATUS.ENDED && (
                      <Link href={`/user/undangan/${id}`} className="btn btn-kecil px-3 text-utama">
                        Ubah isi
                      </Link>
                    )}
                    <HapusUndangan id={id} name={name} status={status} />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
