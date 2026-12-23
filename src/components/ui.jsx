"use client";
import { useState } from "react";
import { ImageOff, Loader2 } from "lucide-react";
import { ORDER_STATUS } from "@/lib/orders";

/** Kunci gambar ("templates/a.png") menjadi alamat. Pratinjau blob: dibiarkan. */
export const imageUrl = (src) => (!src || src.startsWith("blob:") ? src : `/files/${src}`);

export function Logo({ suffix = "Studio", className = "text-utama" }) {
  return (
    <span className={`text-2xl font-extrabold tracking-tight ${className}`}>
      Ciptain<span className="text-gray-700"> {suffix}</span>
    </span>
  );
}

export function Loading({ text = "Memuat..." }) {
  return (
    <div role="status" className="flex items-center justify-center gap-2 py-20 text-teks-soft">
      <Loader2 className="animate-spin" size={20} aria-hidden="true" />
      {text}
    </div>
  );
}

export function EmptyState({ title, text, children }) {
  return (
    <div className="flex flex-col items-center rounded-2xl bg-utama-muda px-6 py-14 text-center">
      <h2 className="text-xl">{title}</h2>
      {text && <p className="mt-2 max-w-md text-teks-soft">{text}</p>}
      {children && <div className="mt-5 flex flex-wrap justify-center gap-3">{children}</div>}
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
      <span className="mb-1.5 block text-sm font-medium text-gray-700">{label}</span>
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
  [ORDER_STATUS.PENDING]: "bg-yellow-100 text-yellow-800",
  [ORDER_STATUS.PROCESS]: "bg-sky-100 text-sky-800",
  [ORDER_STATUS.DONE]: "bg-green-100 text-green-800",
  [ORDER_STATUS.CANCELLED]: "bg-red-100 text-red-800",
};

export function StatusBadge({ status }) {
  return (
    <span
      className={`inline-block whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${
        STATUS_COLOR[status] || "bg-gray-100 text-teks"
      }`}
    >
      {status}
    </span>
  );
}

export function StatTile({ label, value, className = "from-blue-600 to-blue-500" }) {
  return (
    <div className={`rounded-2xl bg-gradient-to-r p-5 text-white shadow-lg ${className}`}>
      <p className="text-sm font-medium">{label}</p>
      <p className="mt-1 text-2xl font-bold tabular-nums sm:text-3xl">{value}</p>
    </div>
  );
}

export function PageHeader({ title, text, children }) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-extrabold text-utama sm:text-3xl">{title}</h1>
        {text && <p className="mt-1 text-teks-soft">{text}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-3">{children}</div>}
    </div>
  );
}
