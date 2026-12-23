import { ImageResponse } from "next/og";
import { PALETTES } from "@/lib/desain";
import { loadInvitation } from "@/lib/tamu";
import { firstDate, longDate } from "@/lib/undangan";

/** Gambar pratinjau WhatsApp untuk undangan tanpa foto. */
export async function GET(_request, { params }) {
  const loaded = await loadInvitation((await params).slug);
  if (loaded?.state !== "aktif") return new Response("Tidak ditemukan", { status: 404 });
  const { palette, content } = loaded.invitation;
  const p = PALETTES[palette];
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        background: p.bg,
        color: p.text,
        border: `16px solid ${p.accent}`,
        textAlign: "center",
      }}
    >
      <div style={{ fontSize: 34, color: p.soft }}>Undangan pernikahan</div>
      <div style={{ fontSize: 92, margin: "24px 48px", display: "flex" }}>
        {`${content.bride.nick} & ${content.groom.nick}`}
      </div>
      <div style={{ fontSize: 34, color: p.accent }}>{longDate(firstDate(content))}</div>
    </div>,
    { width: 1200, height: 630, headers: { "Cache-Control": "public, max-age=86400" } },
  );
}
