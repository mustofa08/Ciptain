import Link from "next/link";
import { notFound } from "next/navigation";
import DaftarTamu from "@/components/pembeli/DaftarTamu";
import KepalaUndangan from "@/components/pembeli/KepalaUndangan";
import { EmptyState } from "@/components/ui";
import { getOwnInvitation, listGuests } from "@/lib/queries";
import { requireRole } from "@/lib/session";
import { siteUrl } from "@/lib/situs";
import { coupleName, shownStatus, STATUS } from "@/lib/undangan";

export const metadata = { title: "Tamu" };

export default async function Page({ params }) {
  const { id } = await params;
  const viewer = await requireRole("user", `/user/undangan/${id}/tamu`);
  const invitation = await getOwnInvitation(viewer, id);
  if (!invitation) notFound();
  const { slug, content, messageTemplate, plan } = invitation;
  const status = shownStatus(invitation);
  const waiting = status === STATUS.DRAFT || status === STATUS.PENDING;
  const [guests, origin] = await Promise.all([listGuests(id), siteUrl()]);
  return (
    <div className="wadah py-6">
      <KepalaUndangan id={id} slug={slug} title={coupleName(content)} status={status} />
      {waiting && !guests.length ? (
        <EmptyState
          title="Tamu bisa ditambahkan setelah undangan aktif"
          text="Link untuk tamu baru bisa dibuka setelah pesananmu diverifikasi admin."
        >
          <Link href={`/user/undangan/${id}/pesan`} className="btn btn-utama">
            {status === STATUS.PENDING ? "Lihat pesanan" : "Pilih paket"}
          </Link>
        </EmptyState>
      ) : (
        <DaftarTamu
          id={id}
          couple={coupleName(content)}
          baseLink={`${origin}/u/${slug}`}
          messageTemplate={messageTemplate}
          limit={plan?.guestLimit ?? null}
          active={status === STATUS.ACTIVE}
          guests={guests}
        />
      )}
    </div>
  );
}
