import React, { useState } from "react";
import { Link } from "react-router-dom";
import AuthCard from "../../components/AuthCard";
import { Field, SubmitButton } from "../../components/ui";
import { authErrorMessage } from "../../lib/authErrors";
import { supabase } from "../../lib/supabaseClient";

export default function ForgotPassword() {
  const [email, setEmail] = useState(() => localStorage.getItem("savedEmail") || "");
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setBusy(false);
    if (resetError) setError(authErrorMessage(resetError));
    else
      setSuccess(
        "Kalau email itu terdaftar, link untuk mengganti password sudah dikirim. Buka linknya di browser ini.",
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
        <Link to="/login" className="font-semibold text-utama hover:underline">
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
