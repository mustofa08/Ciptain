import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AuthCard, { PasswordInput } from "../../components/AuthCard";
import { EmptyState, Field, Loading, SubmitButton } from "../../components/ui";
import { useAuth } from "../../hooks/useAuth";
import { useFeedback } from "../../hooks/useFeedback";
import { authErrorMessage } from "../../lib/authErrors";
import { supabase } from "../../lib/supabaseClient";

export default function ResetPassword() {
  const { user, loading } = useAuth();
  const { toast } = useFeedback();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  if (loading) return <Loading text="Memeriksa link..." />;
  if (!user) {
    return (
      <div className="wadah py-16">
        <EmptyState
          title="Link sudah tidak berlaku"
          text="Minta link baru, lalu buka di browser yang sama dengan saat kamu memintanya."
        >
          <Link to="/lupa-password" className="btn btn-utama">
            Minta link baru
          </Link>
        </EmptyState>
      </div>
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (password.length < 6) return setError("Password minimal 6 karakter.");
    setError(null);
    setBusy(true);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (updateError) return setError(authErrorMessage(updateError));
    toast("Password berhasil diganti.");
    navigate("/login", { replace: true });
  }

  return (
    <AuthCard title="Buat password baru" error={error} onSubmit={handleSubmit}>
      <Field label="Password baru" hint="Minimal 6 karakter">
        <PasswordInput
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </Field>
      <SubmitButton busy={busy} className="btn-utama w-full">
        Simpan password
      </SubmitButton>
    </AuthCard>
  );
}
