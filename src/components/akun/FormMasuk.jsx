"use client";
import { useState } from "react";
import Link from "next/link";
import AuthCard, { PasswordInput } from "./AuthCard";
import TombolGoogle from "./TombolGoogle";
import { Field, SubmitButton } from "@/components/ui";
import { authClient } from "@/lib/auth-client";
import { authErrorMessage } from "@/lib/authErrors";

export default function FormMasuk({ next, google, googleError }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(googleError);
  const [busy, setBusy] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const { data, error: loginError } = await authClient.signIn.email({
      email: email.trim(),
      password,
    });
    if (loginError) {
      setBusy(false);
      setError(authErrorMessage(loginError));
      return;
    }
    // Muat ulang penuh, supaya menu dan halaman memakai akun yang baru masuk.
    window.location.assign(next || (data.user.role === "admin" ? "/admin" : "/user"));
  }

  return (
    <AuthCard
      title="Masuk ke Ciptain"
      text={next ? "Masuk dulu untuk melanjutkan." : null}
      error={error}
      onSubmit={handleLogin}
      google={
        google && <TombolGoogle next={next} from="/login" status={google} onError={setError} />
      }
      footer={
        <p>
          Belum punya akun?{" "}
          <Link
            href={next ? `/signup?next=${encodeURIComponent(next)}` : "/signup"}
            className="font-semibold text-utama hover:underline"
          >
            Daftar di sini
          </Link>
        </p>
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
      <Field label="Password">
        <PasswordInput
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </Field>
      <SubmitButton busy={busy} className="btn-utama w-full">
        Masuk
      </SubmitButton>
      <Link
        href="/lupa-password"
        className="block py-2 text-center text-sm font-medium text-utama hover:underline"
      >
        Lupa password?
      </Link>
    </AuthCard>
  );
}
