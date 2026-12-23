"use client";
import { useState } from "react";
import Link from "next/link";
import AuthCard from "./AuthCard";
import { Field, SubmitButton } from "@/components/ui";
import { authClient } from "@/lib/auth-client";
import { authErrorMessage } from "@/lib/authErrors";

export default function FormLupaPassword({ emailEnabled }) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const { error: resetError } = await authClient.requestPasswordReset({
      email: email.trim(),
      redirectTo: "/reset-password",
    });
    setBusy(false);
    if (resetError) setError(authErrorMessage(resetError));
    else
      setSuccess(
        emailEnabled
          ? "Kalau email itu terdaftar, link untuk mengganti password sudah dikirim."
          : "Email belum diaktifkan. Kalau emailnya terdaftar, linknya tampil di terminal tempat Ciptain dijalankan.",
      );
  }

  return (
    <AuthCard
      title="Lupa password"
      text="Masukkan emailmu untuk menerima link ganti password."
      error={error}
      success={success}
      onSubmit={handleSubmit}
      footer={
        <Link href="/login" className="font-semibold text-utama hover:underline">
          Kembali ke halaman masuk
        </Link>
      }
    >
      <Field label="Email">
        <input
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="kolom"
          required
        />
      </Field>
      <SubmitButton busy={busy} className="btn-utama w-full">
        Kirim link
      </SubmitButton>
    </AuthCard>
  );
}
