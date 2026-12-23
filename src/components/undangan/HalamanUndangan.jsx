import { notFound } from "next/navigation";
import { loadInvitation } from "@/lib/tamu";
import { backdrop } from "@/lib/desain";
import UndanganTamu from "./UndanganTamu";

const CLOSED = {
  belum: [
    "Undangan ini belum aktif",
    "Coba buka lagi nanti, atau tanyakan ke yang mengirim link ini.",
  ],
  berakhir: ["Undangan ini sudah berakhir", "Terima kasih atas doa dan perhatiannya."],
};

export default async function HalamanUndangan({ slug, code }) {
  const loaded = await loadInvitation(slug, code);
  if (!loaded) notFound();
  const { invitation, state, guest, wishes } = loaded;

  if (CLOSED[state]) {
    const [title, text] = CLOSED[state];
    return (
      <main className="flex min-h-screen flex-col items-center justify-center bg-[#f7f5f1] px-6 text-center">
        <h1 className="text-2xl">{title}</h1>
        <p className="mt-2 max-w-md text-teks-soft">{text}</p>
      </main>
    );
  }

  const { design, palette, photos } = invitation;
  const preview = state === "pratinjau";
  // Data yang tidak perlu dilihat tamu tidak ikut dikirim ke browser.
  const showGifts = preview || invitation.plan.hasGift;
  const content = showGifts ? invitation.content : { ...invitation.content, gifts: [] };
  return (
    <main
      className={`min-h-screen ${preview ? "[--bilah:64px]" : ""}`}
      style={{ background: backdrop(palette) }}
    >
      {preview && (
        <p className="bg-teks px-4 py-3 text-center text-sm text-white">
          Pratinjau. Hanya kamu dan admin yang bisa melihatnya sampai undangan ini aktif.
        </p>
      )}
      <div className="mx-auto max-w-[480px] shadow-[0_0_60px_rgba(0,0,0,0.12)]">
        <UndanganTamu
          code={guest?.code ?? null}
          design={design}
          palette={palette}
          content={content}
          photos={photos}
          watermark={preview}
          wishes={wishes}
          guest={
            preview
              ? { name: "Nama Tamu" }
              : guest && {
                  name: guest.name,
                  attendance: guest.attendance,
                  headcount: guest.headcount,
                  message: guest.message,
                }
          }
        />
      </div>
    </main>
  );
}
