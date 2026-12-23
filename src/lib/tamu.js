import "server-only";
import { cache } from "react";
import { getGuestByCode, getInvitationBySlug, listWishes } from "./queries.js";
import { getViewer } from "./session.js";
import { siteUrl } from "./situs.js";
import { coupleName, firstDate, longDate, shownStatus, STATUS } from "./undangan.js";

/**
 * Data untuk halaman undangan. Undangan yang belum aktif hanya bisa dilihat
 * pemilik dan admin, selalu dengan tanda air.
 */
export const loadInvitation = cache(async (slug, code) => {
  const invitation = await getInvitationBySlug(slug);
  if (!invitation) return null;
  const status = shownStatus(invitation);
  if (status === STATUS.ENDED) return { invitation, state: "berakhir" };
  if (status !== STATUS.ACTIVE) {
    const viewer = await getViewer();
    const allowed = viewer && (viewer.isAdmin || viewer.id === invitation.userId);
    return { invitation, state: allowed ? "pratinjau" : "belum" };
  }
  const guest = code ? await getGuestByCode(invitation.id, code) : null;
  if (code && !guest) return null;
  return { invitation, state: "aktif", guest, wishes: await listWishes(invitation.id) };
});

/** Judul dan gambar yang muncul saat linknya dikirim di WhatsApp. */
export async function invitationMetadata(slug) {
  const loaded = await loadInvitation(slug);
  const robots = { index: false, follow: false };
  if (!loaded || loaded.state !== "aktif") return { title: "Undangan", robots };
  const { content, photos, updatedAt } = loaded.invitation;
  const title = `Undangan pernikahan ${coupleName(content)}`;
  const description = longDate(firstDate(content));
  const base = await siteUrl();
  const image = photos[0]
    ? `${base}/files/${photos[0]}`
    : `${base}/u/${slug}/gambar?v=${updatedAt.getTime()}`;
  return {
    title: { absolute: title },
    description,
    robots,
    openGraph: { title, description, type: "website", images: [image] },
  };
}
