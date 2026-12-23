"use client";
import { useState } from "react";
import { ImageOff, Loader2 } from "lucide-react";

/** Kunci gambar ("templates/a.png") menjadi alamat. Pratinjau blob: dibiarkan. */
export const imageUrl = (src) => (!src || src.startsWith("blob:") ? src : `/files/${src}`);

export function Logo({ suffix, className = "" }) {
  return (
    <span className={`flex items-center gap-2 text-2xl font-extrabold tracking-tight ${className}`}>
      <img src="/logo-icon.svg" alt="" width="34" height="34" className="h-[34px] w-[34px]" />
      <span>Ciptain{suffix && <span className="font-medium text-teks-soft"> {suffix}</span>}</span>
    </span>
  );
}

/** pose: "slime" (diam), "slime-sapa", atau "slime-senang". Hanya hiasan. */
export const Maskot = ({ pose = "slime", className = "w-28" }) => (
  <img
    src={`/maskot/${pose}.svg`}
    alt=""
    width="540"
    height="424"
    className={`maskot h-auto ${className}`}
  />
);

// Letak dan besar tujuh titik mahkota maskot.
const CROWN = [
  [11, 53, 4.4],
  [29, 43.6, 5.6],
  [48.3, 37.8, 6.8],
  [67.5, 36, 8],
  [86.7, 37.8, 6.8],
  [106, 43.6, 5.6],
  [124, 53, 4.4],
];

/** Tujuh titik mahkota sebagai hiasan latar. */
export const TujuhTitik = ({ className }) => (
  <svg viewBox="4 26 127 34" className={`fill-current ${className}`} aria-hidden="true">
    {CROWN.map(([x, y, r]) => (
      <circle key={x} cx={x} cy={y} r={r} />
    ))}
  </svg>
);

/**
 * Tetesan slime dari seksi di atasnya. Taruh paling awal di dalam seksi yang
 * relative, dengan warna teks sama seperti latar seksi di atasnya.
 */
export const Gelombang = ({ className = "", flip = false }) => (
  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-x-0 -top-px overflow-hidden"
  >
    <svg
      viewBox="0 0 1440 90"
      preserveAspectRatio="none"
      className={`relative left-1/2 h-[56px] w-[max(100%+8px,1000px)] -translate-x-1/2 fill-current md:h-[90px] ${flip ? "-scale-x-100" : ""} ${className}`}
    >
      <path d="M0 0H1440V34C1390 34 1380 62 1335 62C1285 62 1285 26 1225 26C1160 26 1165 84 1105 84C1045 84 1050 36 985 36C915 36 905 56 850 56C790 56 790 22 725 22C655 22 660 74 600 74C540 74 545 32 480 32C410 32 415 60 355 60C295 60 300 20 235 20C165 20 175 88 115 88C60 88 60 34 0 34Z" />
    </svg>
  </div>
);

export function Loading({ text = "Memuat..." }) {
  return (
    <div role="status" className="flex flex-col items-center gap-3 py-20 text-teks-soft">
      <svg viewBox="4 26 127 34" className="titik-muat w-24 fill-slime" aria-hidden="true">
        {CROWN.map(([x, y, r], i) => (
          <circle key={x} cx={x} cy={y} r={r} style={{ animationDelay: `${i * 0.12}s` }} />
        ))}
      </svg>
      {text}
    </div>
  );
}

export function EmptyState({ title, text, pose = "slime", children }) {
  return (
    <div className="flex flex-col items-center rounded-[28px] bg-white px-6 py-12 text-center">
      <Maskot pose={pose} className="w-28" />
      <h2 className="mt-4 text-xl">{title}</h2>
      {text && <p className="mt-2 max-w-md text-teks-soft">{text}</p>}
      {children && <div className="mt-6 flex flex-wrap justify-center gap-3">{children}</div>}
    </div>
  );
}

export function LoadError({ text, onRetry }) {
  return (
    <EmptyState title={text} text="Periksa koneksi internetmu, lalu coba lagi.">
      <button type="button" className="btn btn-utama" onClick={onRetry}>
        Coba lagi
      </button>
    </EmptyState>
  );
}

export function SubmitButton({ busy, children, className = "btn-utama", ...props }) {
  return (
    <button type="submit" disabled={busy} className={`btn ${className}`} {...props}>
      {busy && <Loader2 className="animate-spin" size={18} aria-hidden="true" />}
      {children}
    </button>
  );
}

export function Field({ label, hint, children }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-semibold">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-sm text-teks-soft">{hint}</span>}
    </label>
  );
}

export function TemplateImage({ src, alt, className = "" }) {
  const url = imageUrl(src);
  const [failedUrl, setFailedUrl] = useState(null);

  if (!url || failedUrl === url) {
    return (
      <div
        role="img"
        aria-label={`${alt}, gambar belum tersedia`}
        className={`flex items-center justify-center bg-lembut text-teks ${className}`}
      >
        <ImageOff size={28} aria-hidden="true" />
      </div>
    );
  }
  return (
    <img
      // Gambar bisa gagal sebelum React aktif, saat onError belum terpasang.
      ref={(img) => {
        if (img?.complete && img.naturalWidth === 0) setFailedUrl(url);
      }}
      src={url}
      alt={alt}
      loading="lazy"
      onError={() => setFailedUrl(url)}
      className={`object-cover ${className}`}
    />
  );
}

const STATUS_COLOR = {
  "Menunggu bayar": "bg-amber-100 text-amber-900",
  Aktif: "bg-emerald-100 text-emerald-900",
  Lunas: "bg-emerald-100 text-emerald-900",
  Ditolak: "bg-red-100 text-red-900",
};

export function StatusBadge({ status }) {
  return (
    <span
      className={`inline-block whitespace-nowrap rounded-full px-3 py-1 text-[13px] font-semibold ${
        STATUS_COLOR[status] || "bg-[#e6edf3] text-teks"
      }`}
    >
      {status}
    </span>
  );
}

/** Sederet angka dalam satu panel. items: [label, nilai, catatan?]. */
export function Angka({ items, className = "sm:grid-cols-4" }) {
  return (
    <dl className={`panel grid grid-cols-2 gap-px overflow-hidden bg-teks-garis ${className}`}>
      {items.map(([label, value, note]) => (
        <div
          key={label}
          className="flex flex-col bg-white p-4 last:odd:col-span-2 sm:p-5 sm:last:odd:col-span-1"
        >
          <dt className="text-sm text-teks-soft">{label}</dt>
          <dd className="mt-1 text-2xl font-bold tabular-nums sm:text-3xl">{value}</dd>
          {note && <dd className="mt-1 text-sm text-teks-soft">{note}</dd>}
        </div>
      ))}
    </dl>
  );
}

export function PageHeader({ title, text, children }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight">{title}</h1>
        {text && <p className="mt-1 text-teks-soft">{text}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-3">{children}</div>}
    </div>
  );
}
