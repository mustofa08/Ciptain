"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Upload, User } from "lucide-react";
import { createPassword, updateAvatar, updateProfile } from "@/actions/akun";
import { PasswordInput } from "./AuthCard";
import TombolGoogle from "./TombolGoogle";
import { useFeedback } from "@/components/Feedback";
import { Field, imageUrl, PageHeader, SubmitButton } from "@/components/ui";
import { authClient } from "@/lib/auth-client";
import { authErrorMessage } from "@/lib/authErrors";
import { callAction } from "@/lib/panggil";

export default function PengaturanAkun({
  viewer,
  path,
  google,
  googleError,
  hasGoogle,
  hasPassword,
}) {
  const { toast } = useFeedback();
  const router = useRouter();
  const [name, setName] = useState(viewer.name);
  const [phone, setPhone] = useState(viewer.phone);
  const [currentPassword, setCurrentPassword] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(null);
  const [linkError, setLinkError] = useState(googleError);

  const save = async (part, done, action, input) => {
    setBusy(part);
    const { error } = await callAction(action, input);
    setBusy(null);
    toast(error || done, error ? "gagal" : "sukses");
    if (!error) router.refresh();
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    save("profil", "Profil diperbarui.", updateProfile, { name, phone });
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    const data = new FormData();
    data.set("file", file);
    save("foto", "Foto profil diperbarui.", updateAvatar, data);
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (password.length < 8) {
      toast("Password minimal 8 karakter.", "gagal");
      return;
    }
    if (!hasPassword) {
      await save("password", "Password dibuat.", createPassword, password);
      setPassword("");
      return;
    }
    setBusy("password");
    const { error } = await authClient.changePassword({
      currentPassword,
      newPassword: password,
      revokeOtherSessions: true,
    });
    setBusy(null);
    if (error) toast(authErrorMessage(error), "gagal");
    else {
      setCurrentPassword("");
      setPassword("");
      toast("Password berhasil diganti.");
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Akun saya" />

      <form onSubmit={handleSaveProfile} className="panel space-y-5 p-5 sm:p-8">
        <div className="flex items-center gap-5">
          {viewer.image ? (
            <img
              src={imageUrl(viewer.image)}
              alt="Foto profil"
              className="h-20 w-20 rounded-full border-4 border-blue-100 object-cover"
            />
          ) : (
            <span className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-100 text-utama">
              <User size={36} aria-hidden="true" />
            </span>
          )}
          <label className="btn btn-garis btn-kecil cursor-pointer focus-within:ring-2 focus-within:ring-blue-500">
            {busy === "foto" ? (
              <Loader2 size={16} className="animate-spin" aria-hidden="true" />
            ) : (
              <Upload size={16} aria-hidden="true" />
            )}
            Ganti foto
            <input
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
              disabled={!!busy}
              className="sr-only"
            />
          </label>
        </div>

        <Field label="Nama">
          <input
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="kolom"
            required
          />
        </Field>
        <Field label="Nomor WhatsApp">
          <input
            type="tel"
            autoComplete="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="kolom"
          />
        </Field>
        <Field label="Email">
          <input type="email" value={viewer.email} className="kolom" disabled />
        </Field>
        <SubmitButton busy={busy === "profil"}>Simpan profil</SubmitButton>
      </form>

      {(google || hasGoogle) && (
        <section className="panel mt-6 space-y-4 p-5 sm:p-8">
          <h2 className="text-lg">Masuk dengan Google</h2>
          {linkError && (
            <p role="alert" className="rounded-lg bg-red-100 p-3 text-sm text-red-800">
              {linkError}
            </p>
          )}
          {hasGoogle ? (
            <p>Akun Google {viewer.email} sudah terhubung.</p>
          ) : (
            <>
              <p className="text-gray-600">
                Hubungkan akun Google {viewer.email} supaya bisa masuk tanpa password.
              </p>
              <TombolGoogle link from={path} status={google} onError={setLinkError}>
                Hubungkan Google
              </TombolGoogle>
            </>
          )}
        </section>
      )}

      <form
        method="post"
        onSubmit={handlePasswordChange}
        className="panel mt-6 space-y-5 p-5 sm:p-8"
      >
        <h2 className="text-lg">{hasPassword ? "Ganti password" : "Buat password"}</h2>
        {!hasPassword && (
          <p className="text-gray-600">
            Kamu masuk lewat Google. Buat password kalau ingin bisa masuk dengan email juga.
          </p>
        )}
        {hasPassword && (
          <Field label="Password sekarang">
            <PasswordInput
              autoComplete="current-password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
          </Field>
        )}
        <Field label="Password baru" hint="Minimal 8 karakter">
          <PasswordInput
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </Field>
        <SubmitButton busy={busy === "password"}>Simpan password</SubmitButton>
      </form>
    </div>
  );
}
