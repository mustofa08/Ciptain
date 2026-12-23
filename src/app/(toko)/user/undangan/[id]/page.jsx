import { notFound } from "next/navigation";
import Editor from "@/components/pembeli/Editor";
import KepalaUndangan from "@/components/pembeli/KepalaUndangan";
import { EmptyState } from "@/components/ui";
import { getOwnInvitation } from "@/lib/queries";
import { requireRole } from "@/lib/session";
import { coupleName, shownStatus, STATUS } from "@/lib/undangan";

export const metadata = { title: "Isi undangan" };

export default async function Page({ params, searchParams }) {
  const [{ id }, query] = await Promise.all([params, searchParams]);
  const viewer = await requireRole("user", `/user/undangan/${id}`);
  const invitation = await getOwnInvitation(viewer, id);
  if (!invitation) notFound();
  const { slug, design, palette, content, photos, status } = invitation;
  const current = shownStatus(invitation);
  return (
    <div className="wadah py-6">
      <KepalaUndangan id={id} slug={slug} title={coupleName(content)} status={current} />
      {query.baru === "1" && (
        <p role="status" className="mb-6 rounded-2xl bg-emerald-50 p-4 text-emerald-900">
          Undanganmu sudah tersimpan. Tambahkan foto kalau mau, lalu lanjut pilih paket.
        </p>
      )}
      {current === STATUS.ENDED ? (
        <EmptyState
          title="Masa aktif undangan ini sudah berakhir"
          text="Isinya tidak bisa diubah lagi. Daftar tamu dan ucapannya masih bisa kamu lihat."
        />
      ) : (
        <Editor
          key={id}
          invitation={{ id, photos, status }}
          initial={{ design, palette, content }}
        />
      )}
    </div>
  );
}
