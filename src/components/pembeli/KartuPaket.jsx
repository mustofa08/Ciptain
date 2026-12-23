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
      <p className="text-lg font-semibold">{plan.name}</p>
      <p className="mt-1 text-2xl font-bold text-utama">{formatRupiah(plan.price)}</p>
      <ul className="mt-4 space-y-2 text-sm">
        {planPoints(plan).map(([point, included]) => (
          <li key={point} className={`flex gap-2 ${included ? "" : "text-gray-500"}`}>
            {included ? (
              <Check size={18} className="shrink-0 text-green-700" aria-hidden="true" />
            ) : (
              <X size={18} className="shrink-0" aria-hidden="true" />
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
