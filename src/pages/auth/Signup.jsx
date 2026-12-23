import React, { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import AuthCard, { PasswordInput } from "../../components/AuthCard";
import { Field, SubmitButton } from "../../components/ui";
import { useAuth } from "../../hooks/useAuth";
import { authErrorMessage } from "../../lib/authErrors";
import { normalizePhone } from "../../lib/format";
import { supabase } from "../../lib/supabaseClient";

export default function Signup() {
  const { user } = useAuth();
  const location = useLocation();
  const [form, setForm] = useState({ username: "", phone: "", email: "", password: "" });
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to={location.state?.from || "/user"} replace />;

  const change = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  async function handleSignup(e) {
    e.preventDefault();
    setError(null);

    const phone = normalizePhone(form.phone);
    if (!phone) return setError("Nomor WhatsApp tidak valid. Contoh: 081234567890.");
    if (form.password.length < 6) return setError("Password minimal 6 karakter.");

    setBusy(true);
    const { data, error: signUpError } = await supabase.auth.signUp({
      email: form.email.trim(),
      password: form.password,
      options: {
        data: { username: form.username.trim(), phone },
        emailRedirectTo: `${window.location.origin}/login`,
      },
    });
    setBusy(false);

    if (signUpError) setError(authErrorMessage(signUpError));
    // Supabase membalas sukses tanpa identitas kalau emailnya sudah terdaftar.
    else if (data.user?.identities?.length === 0)
      setError("Email ini sudah terdaftar. Silakan masuk.");
    else if (!data.session)
      setSuccess("Pendaftaran berhasil. Buka link verifikasi di emailmu, lalu masuk.");
  }

  return (
    <AuthCard
      title="Daftar ke Ciptain"
      error={error}
      success={success}
      onSubmit={handleSignup}
      footer={
        <p>
          Sudah punya akun?{" "}
          <Link
            to="/login"
            state={location.state}
            className="font-semibold text-utama hover:underline"
          >
            Masuk di sini
          </Link>
        </p>
      }
    >
      <Field label="Nama">
        <input
          name="username"
          autoComplete="name"
          value={form.username}
          onChange={change}
          className="kolom"
          required
        />
      </Field>
      <Field label="Nomor WhatsApp">
        <input
          name="phone"
          type="tel"
          autoComplete="tel"
          placeholder="081234567890"
          value={form.phone}
          onChange={change}
          className="kolom"
          required
        />
      </Field>
      <Field label="Email">
        <input
          name="email"
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={change}
          className="kolom"
          required
        />
      </Field>
      <Field label="Password" hint="Minimal 6 karakter">
        <PasswordInput
          name="password"
          autoComplete="new-password"
          value={form.password}
          onChange={change}
        />
      </Field>
      <SubmitButton busy={busy} className="btn-utama w-full">
        Daftar
      </SubmitButton>
    </AuthCard>
  );
}
