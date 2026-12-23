import { FeedbackProvider } from "@/components/Feedback";
import "./globals.css";

export const metadata = {
  title: { default: "Ciptain | Undangan pernikahan digital", template: "%s | Ciptain" },
  description:
    "Buat undangan pernikahan digital sendiri. Pilih template, isi data acara, lihat pratinjaunya gratis, lalu kirim ke tiap tamu lewat WhatsApp.",
  icons: { icon: "/logo-icon.svg" },
};

export const viewport = { themeColor: "#2563eb" };

export default function RootLayout({ children }) {
  return (
    <html lang="id" data-scroll-behavior="smooth">
      <body>
        <FeedbackProvider>{children}</FeedbackProvider>
      </body>
    </html>
  );
}
