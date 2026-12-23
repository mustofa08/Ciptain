"use client";
import { useState } from "react";
import Link from "next/link";
import AuthCard, { PasswordInput } from "./AuthCard";
import TombolGoogle from "./TombolGoogle";
import { Field, SubmitButton } from "@/components/ui";
import { authClient } from "@/lib/auth-client";
import { authErrorMessage } from "@/lib/authErrors";
import { normalizePhone } from "@/lib/format";

export default function FormDaftar({ next, google, googleError }) {
  const [form, setForm] = useState({ username: "", phone: "", email: "", password: "" });
  const [error, setError] = useState(googleError);
  const [success, setSuccess] = useState(null);
  const [busy, setBusy] = useState(false);

  const change = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  async function handleSignup(e) {
    e.preventDefault();
    setError(null);

    const phone = normalizePhone(form.phone);
    if (!phone) return setError("Nomor WhatsApp tidak valid. Contoh: 081234567890.");
    if (form.password.length < 8) return setError("Password minimal 8 karakter.");

    setBusy(true);
    const { data, error: signUpError } = await authClient.signUp.email({
      name: form.username.trim(),
      email: form.email.trim(),
      password: form.password,
      phone,
      callbackURL: next || "/user",
    });
    if (data?.token) {
      window.location.assign(next || "/user");
      return;
    }
    setBusy(false);
    if (signUpError) setError(authErrorMessage(signUpError));
    else setSuccess("Hampir selesai. Buka link verifikasi yang kami kirim ke emailmu.");
  }

  return (
    <AuthCard
      title="Daftar ke Ciptain"
      error={error}
      success={success}
      onSubmit={handleSignup}
      google={
        google && <TombolGoogle next={next} from="/signup" status={google} onError={setError} />
      }
      footer={
        <p>
          Sudah punya akun?{" "}
          <Link
            href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"}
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
      <Field label="Password" hint="Minimal 8 karakter">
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
