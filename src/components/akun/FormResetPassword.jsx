"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import AuthCard, { PasswordInput } from "./AuthCard";
import { useFeedback } from "@/components/Feedback";
import { EmptyState, Field, SubmitButton } from "@/components/ui";
import { authClient } from "@/lib/auth-client";
import { authErrorMessage } from "@/lib/authErrors";

export default function FormResetPassword({ token }) {
  const { toast } = useFeedback();
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  if (!token) {
    return (
      <div className="wadah py-16">
        <EmptyState
          title="Link sudah tidak berlaku"
          text="Link ganti password hanya bisa dipakai sekali dan berlaku 1 jam."
        >
          <Link href="/lupa-password" className="btn btn-utama">
            Minta link baru
          </Link>
        </EmptyState>
      </div>
    );
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (password.length < 8) return setError("Password minimal 8 karakter.");
    setError(null);
    setBusy(true);
    const { error: updateError } = await authClient.resetPassword({
      newPassword: password,
      token,
    });
    setBusy(false);
    if (updateError) return setError(authErrorMessage(updateError));
    toast("Password berhasil diganti.");
    router.replace("/login");
  }

  return (
    <AuthCard title="Buat password baru" error={error} onSubmit={handleSubmit}>
      <Field label="Password baru" hint="Minimal 8 karakter">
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
