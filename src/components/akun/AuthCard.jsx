"use client";
import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export default function AuthCard({
  title,
  text,
  error,
  success,
  onSubmit,
  google,
  children,
  footer,
}) {
  return (
    <div className="flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-lg sm:p-8">
        <h1 className="text-center text-2xl font-semibold">{title}</h1>
        {text && <p className="mt-2 text-center text-gray-600">{text}</p>}
        {error && (
          <p role="alert" className="mt-5 rounded-lg bg-red-100 p-3 text-sm text-red-800">
            {error}
          </p>
        )}
        {success ? (
          <p role="status" className="mt-5 rounded-lg bg-green-100 p-3 text-sm text-green-800">
            {success}
          </p>
        ) : (
          <>
            {google && (
              <div className="mt-6">
                {google}
                <p className="mt-6 flex items-center gap-3 text-sm text-gray-600 before:h-px before:flex-1 before:bg-gray-300 after:h-px after:flex-1 after:bg-gray-300">
                  atau pakai email
                </p>
              </div>
            )}
            {/* post: kalau tombol ditekan sebelum React aktif, password tidak masuk ke alamat halaman. */}
            <form method="post" onSubmit={onSubmit} className="mt-6 space-y-4">
              {children}
            </form>
          </>
        )}
        {footer && <div className="mt-6 text-center text-sm text-gray-600">{footer}</div>}
      </div>
    </div>
  );
}

export function PasswordInput(props) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  return (
    <span className="relative block">
      <input {...props} type={visible ? "text" : "password"} className="kolom pr-12" required />
      <button
        type="button"
        onClick={() => setVisible(!visible)}
        aria-label={visible ? "Sembunyikan password" : "Tampilkan password"}
        className="absolute right-0 top-0 flex h-full w-12 items-center justify-center text-gray-500"
      >
        <Icon size={18} />
      </button>
    </span>
  );
}
