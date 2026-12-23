"use client";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { ChevronDown, X } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { Maskot } from "@/components/ui";
import { ADMIN_WA, whatsappLink } from "@/lib/orders";

const QUESTIONS = [
  [
    "Bagaimana cara memesan?",
    "Pilih template, isi data acaramu, simpan, lalu pilih paket. Pesananmu dikirim ke WhatsApp admin.",
  ],
  [
    "Bagaimana cara membayar?",
    "Admin membalas pesananmu dengan QRIS atau nomor rekening. Undangan aktif setelah admin memeriksa pembayaranmu.",
  ],
  [
    "Bagaimana mengirim ke tamu?",
    "Setelah undangan aktif, buka tab Tamu dan tempel daftar namanya. Tekan Kirim untuk membuka WhatsApp dengan pesan yang sudah terisi.",
  ],
  [
    "Isinya salah, bisa diubah?",
    "Bisa, selama masa aktif. Buka Undanganku, ubah isinya, lalu simpan. Link tamu tetap sama.",
  ],
];

// Halaman isi undangan punya bilah Simpan di bawah, jadi tombolnya naik di HP.
const EDITOR_PATH = /^\/(buat|user\/undangan)\/[^/]+$/;

/** Tombol bantuan yang selalu ada di pojok halaman toko dan pembeli. */
export default function Bantuan() {
  const [open, setOpen] = useState(false);
  const boxRef = useRef(null);
  const buttonRef = useRef(null);
  const isEditor = EDITOR_PATH.test(usePathname());

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event) => {
      if (!boxRef.current?.contains(event.target)) setOpen(false);
    };
    const onKeyDown = (event) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div
      ref={boxRef}
      className={`fixed right-3 z-[35] mb-[env(safe-area-inset-bottom)] md:bottom-4 md:right-4 ${
        isEditor ? "bottom-[144px]" : "bottom-[72px]"
      }`}
    >
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls="bantuan"
        className="btn-bantuan flex flex-col items-center"
      >
        <Maskot pose="slime-sapa" className="w-14 drop-shadow-md md:w-16" />
        <span className="-mt-1 rounded-full bg-teks px-2.5 py-1 text-xs font-bold text-white shadow-md">
          Bantuan
        </span>
      </button>

      {open && (
        <section
          id="bantuan"
          aria-label="Bantuan"
          className="mengembang absolute bottom-full right-0 mb-3 flex max-h-[min(30rem,calc(100dvh-250px))] w-[min(22rem,calc(100vw-1.5rem))] flex-col overflow-hidden rounded-[24px] border bg-white shadow-[0_24px_48px_-16px_rgba(11,42,69,0.45)]"
        >
          <div className="flex items-center justify-between gap-3 bg-lembut py-2 pl-5 pr-2">
            <h2 className="text-lg">Ada yang bisa dibantu?</h2>
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                buttonRef.current?.focus();
              }}
              aria-label="Tutup bantuan"
              className="btn-ikon"
            >
              <X size={20} aria-hidden="true" />
            </button>
          </div>
          <div className="min-h-0 flex-1 divide-y overflow-y-auto overscroll-contain px-5">
            {QUESTIONS.map(([question, answer]) => (
              <details key={question} name="bantuan" className="group">
                <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between gap-3 font-semibold [&::-webkit-details-marker]:hidden">
                  {question}
                  <ChevronDown
                    size={18}
                    aria-hidden="true"
                    className="shrink-0 text-utama transition-transform group-open:rotate-180"
                  />
                </summary>
                <p className="pb-4 text-sm leading-relaxed text-teks-soft">{answer}</p>
              </details>
            ))}
          </div>
          <div className="border-t p-4">
            <a
              href={whatsappLink(ADMIN_WA, "Halo Admin, saya butuh bantuan di Ciptain.")}
              target="_blank"
              rel="noreferrer"
              className="btn btn-utama w-full"
            >
              <FaWhatsapp size={20} aria-hidden="true" /> Chat admin
            </a>
          </div>
        </section>
      )}
    </div>
  );
}
