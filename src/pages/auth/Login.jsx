import React, { useState } from "react";
import { Link, Navigate, useLocation } from "react-router-dom";
import AuthCard, { PasswordInput } from "../../components/AuthCard";
import { Field, Loading, SubmitButton } from "../../components/ui";
import { useAuth } from "../../hooks/useAuth";
import { authErrorMessage } from "../../lib/authErrors";
import { supabase } from "../../lib/supabaseClient";

export default function Login() {
  const { user, isAdmin, loading } = useAuth();
  const location = useLocation();
  const [email, setEmail] = useState(() => localStorage.getItem("savedEmail") || "");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  if (user) {
    if (loading) return <Loading text="Membuka akunmu..." />;
    const target = location.state?.from || (isAdmin ? "/admin" : "/user");
    return <Navigate to={target} replace />;
  }

  async function handleLogin(e) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const { error: loginError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setBusy(false);
    if (loginError) setError(authErrorMessage(loginError));
    else localStorage.setItem("savedEmail", email.trim());
  }

  return (
    <AuthCard
      title="Masuk ke Ciptain"
      text={location.state?.from ? "Masuk dulu untuk melanjutkan." : null}
      error={error}
      onSubmit={handleLogin}
      footer={
        <p>
          Belum punya akun?{" "}
          <Link
            to="/signup"
            state={location.state}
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
        to="/lupa-password"
        className="block py-2 text-center text-sm font-medium text-utama hover:underline"
      >
        Lupa password?
      </Link>
    </AuthCard>
  );
}
