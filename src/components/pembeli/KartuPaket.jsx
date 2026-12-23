import { Check, X } from "lucide-react";
import { formatRupiah } from "@/lib/format";

export const planPoints = (plan) => [
  [
    plan.guestLimit ? `Sampai ${plan.guestLimit.toLocaleString("id-ID")} tamu` : "Tamu tanpa batas",
    true,
  ],
  [plan.photoLimit ? `${plan.photoLimit} foto` : "Tanpa foto", plan.photoLimit > 0],
  ["Amplop digital", plan.hasGift],
  [`Aktif sampai ${plan.activeDays} hari setelah acara`, true],
];

/** Isi satu paket. Pembungkusnya diatur halaman yang memakainya. */
export default function KartuPaket({ plan }) {
  return (
    <>
      <p className="text-lg font-bold">{plan.name}</p>
      <p className="mt-1 text-3xl font-extrabold tracking-tight tabular-nums">
        {formatRupiah(plan.price)}
      </p>
      <ul className="mt-5 space-y-2.5">
        {planPoints(plan).map(([point, included]) => (
          <li key={point} className={`flex gap-2 ${included ? "" : "text-teks-soft"}`}>
            {included ? (
              <Check size={18} className="mt-0.5 shrink-0 text-utama" aria-hidden="true" />
            ) : (
              <X size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
            )}
            <span>
              {!included && <span className="sr-only">Tidak termasuk: </span>}
              {point}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}
