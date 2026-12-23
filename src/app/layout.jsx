import { FeedbackProvider } from "@/components/Feedback";
import "./globals.css";

export const metadata = {
  title: { default: "Ciptain | Undangan digital dan portofolio", template: "%s | Ciptain" },
  description:
    "Ciptain menjual template undangan digital dan portofolio online. Pilih template, isi pesanan, lalu konfirmasi lewat WhatsApp.",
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
