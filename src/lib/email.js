import "server-only";

export const emailEnabled = !!process.env.RESEND_API_KEY;

export async function sendEmail({ to, subject, text }) {
  if (!emailEnabled) {
    if (process.env.NODE_ENV === "production" && process.env.DATABASE_URL) {
      console.error("RESEND_API_KEY belum diisi, jadi email tidak terkirim:", subject);
      return;
    }
    console.log(
      `\n--- Email lokal ---\nKepada: ${to}\n${subject}\n\n${text}\n-------------------\n`,
    );
    return;
  }
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ from: process.env.EMAIL_FROM, to, subject, text }),
  });
  if (!response.ok) console.error("Email gagal dikirim:", response.status, await response.text());
}
