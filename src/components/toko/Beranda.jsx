import Link from "next/link";
import { ArrowRight, MapPin, Wallet } from "lucide-react";
import KartuPaket from "@/components/pembeli/KartuPaket";
import { Gelombang, Maskot, TujuhTitik } from "@/components/ui";
import SampulTemplate from "@/components/undangan/SampulTemplate";
import { formatRupiah } from "@/lib/format";
import { guestMessage } from "@/lib/undangan";

const STEPS = [
  ["Pilih template", "Buka contohnya dan pilih desain yang paling cocok."],
  [
    "Isi data acara",
    "Tulis nama, tanggal, dan tempat. Hasilnya langsung terlihat, belum perlu daftar.",
  ],
  [
    "Bayar lewat WhatsApp",
    "Pilih paket, bayar dengan QRIS atau transfer, lalu admin memeriksanya.",
  ],
  ["Kirim ke tamu", "Undanganmu aktif. Kirim ke tiap tamu dengan nama mereka."],
];

const SAMPLE_GUESTS = [
  ["Budi Santoso", "Hadir, 2 orang", true],
  ["Ibu Ratna dan keluarga", "Hadir, 4 orang", true],
  ["Dimas", "Belum menjawab", false],
];

const QUESTIONS = [
  [
    "Apakah isinya bisa diubah setelah undangan aktif?",
    "Bisa. Nama, jam, tempat, foto, desain, dan warna bisa kamu ubah kapan saja selama masa aktif. Link yang sudah dikirim tetap sama.",
  ],
  [
    "Apakah tamu perlu memasang aplikasi?",
    "Tidak. Tamu cukup menekan link dari WhatsApp, lalu undangannya terbuka di browser HP mereka.",
  ],
  [
    "Bagaimana cara membayarnya?",
    "Setelah memilih paket, kamu mengirim pesanan ke WhatsApp admin. Admin membalas dengan QRIS atau nomor rekening, lalu mengaktifkan undanganmu setelah pembayarannya masuk.",
  ],
  [
    "Apakah amplop digital lewat Ciptain?",
    "Tidak. Tamu melihat nomor rekening atau e-wallet kalian dan mengirim langsung ke sana.",
  ],
];

/** Contoh undangan di dalam HP, berdiri di atas badan slime. */
function Etalase({ templates }) {
  const [front, left, right] = templates;
  if (!front) return <Maskot pose="slime-sapa" className="mx-auto w-72" />;
  return (
    <div className="relative mx-auto w-full max-w-[540px] pt-4" aria-label="Contoh undangan">
      <div
        aria-hidden="true"
        className="slime-badan absolute inset-x-0 bottom-0 h-[62%] rounded-[50%_50%_44%_44%/78%_78%_22%_22%] bg-slime shadow-[inset_0_-16px_0_#2ba5ea]"
      />
      <div
        aria-hidden="true"
        className="absolute bottom-[41%] left-[9%] h-[4%] w-[13%] -rotate-[38deg] rounded-full bg-white/50"
      />
      <div className="relative flex items-end justify-center pb-10 sm:pb-12">
        {left && (
          <Link
            href={`/contoh/${left.id}`}
            className="hp lompat [--jeda:0.35s] -mr-8 mb-3 w-[31%] sm:-mr-10"
          >
            <SampulTemplate template={left} />
          </Link>
        )}
        <Link href={`/contoh/${front.id}`} className="hp lompat [--jeda:0.2s] z-10 w-[44%]">
          <SampulTemplate template={front} />
        </Link>
        {right && (
          <Link
            href={`/contoh/${right.id}`}
            className="hp lompat [--jeda:0.45s] -ml-8 mb-3 w-[31%] sm:-ml-10"
          >
            <SampulTemplate template={right} />
          </Link>
        )}
      </div>
    </div>
  );
}

function ContohPesan() {
  const message = guestMessage(null, {
    name: "Budi Santoso",
    couple: "Rani & Bagas",
    link: "ciptain/u/rani-bagas/budi",
  });
  return (
    <figure className="muncul rounded-[28px] bg-lembut p-5 sm:p-8">
      <div className="ml-auto max-w-sm whitespace-pre-line rounded-[20px] rounded-br-md bg-[#d9fdd3] p-4 text-[15px] leading-relaxed shadow-sm">
        {message}
      </div>
      <ul className="panel mt-5 divide-y">
        {SAMPLE_GUESTS.map(([name, answer, coming]) => (
          <li key={name} className="flex items-center justify-between gap-3 px-4 py-3">
            <span className="min-w-0 font-semibold">{name}</span>
            <span
              className={`shrink-0 rounded-full px-3 py-1 text-[13px] font-semibold ${
                coming ? "bg-emerald-100 text-emerald-900" : "bg-[#e6edf3]"
              }`}
            >
              {answer}
            </span>
          </li>
        ))}
      </ul>
      <figcaption className="mt-3 text-sm text-teks-soft">
        Nama dan jawaban di atas contoh.
      </figcaption>
    </figure>
  );
}

export default function Beranda({ viewer, templates, packages }) {
  return (
    <>
      <section className="relative overflow-hidden">
        <div aria-hidden="true" className="pointer-events-none absolute inset-0">
          <div className="absolute -right-24 -top-32 h-[26rem] w-[34rem] rounded-[46%_54%_58%_42%/52%_44%_56%_48%] bg-lembut/70" />
          <div className="absolute -left-40 bottom-6 h-72 w-[26rem] rounded-[55%_45%_42%_58%/60%_55%_45%_40%] bg-lembut/60" />
          <TujuhTitik className="absolute left-[38%] top-8 hidden w-56 text-slime/25 md:block" />
        </div>
        <div className="wadah relative grid items-center gap-12 pb-16 pt-12 md:grid-cols-[1.05fr_1fr] md:gap-8 md:pb-24 md:pt-20">
          <div>
            <h1 className="max-w-xl text-[2.6rem] font-extrabold leading-[1.05] tracking-[-0.03em] sm:text-6xl">
              Undangan pernikahan, siap dikirim lewat WhatsApp
            </h1>
            <p className="mt-5 max-w-lg text-lg leading-relaxed text-teks-soft">
              Pilih desain, isi data acaramu, dan lihat hasilnya langsung. Setiap tamu menerima
              undangan atas nama mereka sendiri.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/shop" className="btn btn-utama px-8">
                Pilih template
              </Link>
              {viewer ? (
                <Link href={viewer.isAdmin ? "/admin" : "/user"} className="btn btn-garis px-8">
                  {viewer.isAdmin ? "Buka admin" : "Undangan saya"}
                </Link>
              ) : (
                templates[0] && (
                  <Link href={`/contoh/${templates[0].id}`} className="btn btn-garis px-8">
                    Lihat contoh
                  </Link>
                )
              )}
            </div>
            <p className="mt-5 text-teks-soft">
              Coba gratis tanpa daftar.
              {packages[0] && (
                <>
                  {" "}
                  Aktifkan mulai{" "}
                  <span className="whitespace-nowrap">{formatRupiah(packages[0].price)}</span>.
                </>
              )}
            </p>
          </div>
          <Etalase templates={templates} />
        </div>
      </section>

      <section className="relative bg-white pb-16 pt-28 md:pb-24 md:pt-44">
        <Gelombang className="text-latar" />
        <div className="wadah">
          <h2 className="judul-bagian">Empat langkah sampai ke tamu</h2>
          <ol className="mt-10 grid gap-8 md:grid-cols-4 md:gap-6">
            {STEPS.map(([title, text], i) => (
              <li key={title} className="muncul relative flex gap-4 md:block">
                {i < STEPS.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="absolute left-[23px] top-14 h-[calc(100%-1.75rem)] border-l-4 border-dotted border-slime md:left-16 md:top-[22px] md:h-0 md:w-[calc(100%-3.5rem)] md:border-l-0 md:border-t-4"
                  />
                )}
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-slime text-lg font-bold shadow-[inset_0_-4px_0_#2ba5ea]">
                  {i + 1}
                </span>
                <div>
                  <h3 className="text-lg md:mt-4">{title}</h3>
                  <p className="mt-1 text-teks-soft">{text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="relative pb-16 pt-28 md:pb-24 md:pt-44">
        <Gelombang flip className="text-white" />
        <div className="wadah grid items-center gap-10 md:grid-cols-2 md:gap-16">
          <div>
            <h2 className="judul-bagian">Satu link untuk satu tamu</h2>
            <p className="mt-4 text-lg leading-relaxed text-teks-soft">
              Tempel daftar tamu dari Excel atau catatan. Pesan WhatsApp-nya sudah berisi nama dan
              link mereka, jadi kamu tinggal menekan kirim. Jawaban hadir dan ucapan masuk ke
              halamanmu.
            </p>
            <ul className="mt-6 space-y-4">
              <li className="flex gap-3">
                <MapPin className="mt-0.5 shrink-0 text-utama" aria-hidden="true" />
                Tombol peta langsung membuka Google Maps ke tempat acara.
              </li>
              <li className="flex gap-3">
                <Wallet className="mt-0.5 shrink-0 text-utama" aria-hidden="true" />
                Amplop digital dikirim tamu langsung ke rekening atau e-wallet kalian.
              </li>
            </ul>
          </div>
          <ContohPesan />
        </div>
      </section>

      {packages.length > 0 && (
        <section className="relative bg-white pb-16 pt-28 md:pb-24 md:pt-44">
          <Gelombang className="text-latar" />
          <div className="wadah">
            <h2 className="judul-bagian">Harga paket</h2>
            <p className="mt-3 text-lg text-teks-soft">
              Sekali bayar per undangan. Semua desain bisa dipakai di paket mana pun.
            </p>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {packages.map((plan) => (
                <div key={plan.id} className="muncul rounded-[24px] bg-latar p-6 sm:p-7">
                  <KartuPaket plan={plan} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className={`relative pb-16 md:pb-20 ${packages.length ? "pt-28 md:pt-44" : "pt-4"}`}>
        {packages.length > 0 && <Gelombang flip className="text-white" />}
        <div className="wadah grid gap-8 md:grid-cols-[1fr_1.6fr] md:gap-16">
          <h2 className="judul-bagian">Yang sering ditanyakan</h2>
          <div className="divide-y rounded-[24px] bg-white px-5 sm:px-7">
            {QUESTIONS.map(([question, answer]) => (
              <details key={question} className="group py-1">
                <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold [&::-webkit-details-marker]:hidden">
                  {question}
                  <ArrowRight
                    size={20}
                    aria-hidden="true"
                    className="shrink-0 text-utama transition-transform group-open:rotate-90"
                  />
                </summary>
                <p className="max-w-prose pb-5 leading-relaxed text-teks-soft">{answer}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
