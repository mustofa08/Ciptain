import React, { useState } from "react";
import { Loader2, Upload, User } from "lucide-react";
import { PasswordInput } from "../components/AuthCard";
import { Field, PageHeader, SubmitButton } from "../components/ui";
import { useAuth } from "../hooks/useAuth";
import { useFeedback } from "../hooks/useFeedback";
import { authErrorMessage } from "../lib/authErrors";
import { mutate, run } from "../lib/db";
import { normalizePhone } from "../lib/format";
import { safeFileName } from "../lib/images";
import { supabase } from "../lib/supabaseClient";

export default function AccountSettings() {
  const { user, profile, updateProfile } = useAuth();
  const { toast } = useFeedback();
  const [username, setUsername] = useState(profile.username || "");
  const [phone, setPhone] = useState(profile.phone || "");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(null);

  const saveChanges = async (changes) => {
    await mutate(supabase.from("profiles").update(changes).eq("id", user.id));
    updateProfile(changes);
  };

  const work = async (name, task) => {
    setBusy(name);
    try {
      await task();
    } catch (err) {
      console.error(err);
      toast("Perubahan gagal disimpan. Coba lagi.", "gagal");
    } finally {
      setBusy(null);
    }
  };

  const handleSaveProfile = (e) => {
    e.preventDefault();
    const cleanPhone = phone.trim() ? normalizePhone(phone) : null;
    if (phone.trim() && !cleanPhone) {
      toast("Nomor WhatsApp tidak valid. Contoh: 081234567890.", "gagal");
      return;
    }
    work("profil", async () => {
      await saveChanges({ username: username.trim(), phone: cleanPhone });
      toast("Profil diperbarui.");
    });
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    e.target.value = "";
    if (!file) return;
    work("foto", async () => {
      const path = `avatars/${user.id}-${Date.now()}-${safeFileName(file.name)}`;
      const bucket = supabase.storage.from("avatars");
      await run(bucket.upload(path, file, { contentType: file.type }));
      await saveChanges({ avatar_url: bucket.getPublicUrl(path).data.publicUrl });
      toast("Foto profil diperbarui.");
    });
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (password.length < 6) {
      toast("Password minimal 6 karakter.", "gagal");
      return;
    }
    setBusy("password");
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(null);
    if (error) toast(authErrorMessage(error), "gagal");
    else {
      setPassword("");
      toast("Password berhasil diganti.");
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <PageHeader title="Akun saya" />

      <form onSubmit={handleSaveProfile} className="panel space-y-5 p-5 sm:p-8">
        <div className="flex items-center gap-5">
          {profile.avatar_url ? (
            <img
              src={profile.avatar_url}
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
            value={username}
            onChange={(e) => setUsername(e.target.value)}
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
          <input type="email" value={user.email || ""} className="kolom" disabled />
        </Field>
        <SubmitButton busy={busy === "profil"}>Simpan profil</SubmitButton>
      </form>

      <form onSubmit={handlePasswordChange} className="panel mt-6 space-y-5 p-5 sm:p-8">
        <h2 className="text-lg">Ganti password</h2>
        <Field label="Password baru" hint="Minimal 6 karakter">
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
