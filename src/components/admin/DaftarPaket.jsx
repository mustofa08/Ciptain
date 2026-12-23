"use client";
import { useState } from "react";
import { Pencil, Plus } from "lucide-react";
import { savePackage } from "@/actions/admin";
import { useFeedback } from "@/components/Feedback";
import KartuPaket from "@/components/pembeli/KartuPaket";
import { Field, PageHeader, SubmitButton } from "@/components/ui";
import { formatRupiah } from "@/lib/format";
import { callAction } from "@/lib/panggil";

function PackageForm({ plan, onClose }) {
  const { toast } = useFeedback();
  const [form, setForm] = useState({
    name: plan?.name ?? "",
    price: plan ? formatRupiah(plan.price) : "",
    guestLimit: plan?.guestLimit ?? "",
    photoLimit: plan?.photoLimit ?? 10,
    activeDays: plan?.activeDays ?? 90,
    hasGift: plan?.hasGift ?? true,
    isActive: plan?.isActive ?? true,
  });
  const [busy, setBusy] = useState(false);
  const change = (e) =>
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.type === "checkbox" ? e.target.checked : e.target.value,
    }));

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    const { error } = await callAction(savePackage, plan?.id ?? null, form);
    setBusy(false);
    if (error) return toast(error, "gagal");
    toast("Paket disimpan.");
    onClose();
  };

  const number = (name, label, hint, props) => (
    <Field label={label} hint={hint}>
      <input
        name={name}
        type="number"
        inputMode="numeric"
        value={form[name]}
        onChange={change}
        className="kolom"
        {...props}
      />
    </Field>
  );

  return (
    <form
      method="post"
      onSubmit={submit}
      className="panel mb-8 grid gap-5 p-5 md:grid-cols-2 md:p-7"
    >
      <h2 className="text-lg md:col-span-2">{plan ? `Ubah paket ${plan.name}` : "Paket baru"}</h2>
      <Field label="Nama paket">
        <input
          name="name"
          value={form.name}
          onChange={change}
          maxLength={40}
          className="kolom"
          required
        />
      </Field>
      <Field label="Harga" hint="Pesanan yang sudah dibuat tetap memakai harga lama.">
        <input
          name="price"
          inputMode="numeric"
          placeholder="Rp 99.000"
          value={form.price}
          onChange={(e) => {
            const digits = e.target.value.replace(/\D/g, "");
            setForm((prev) => ({ ...prev, price: digits ? formatRupiah(digits) : "" }));
          }}
          className="kolom"
          required
        />
      </Field>
      {number("guestLimit", "Batas tamu", "Kosongkan untuk tanpa batas.", { min: 1 })}
      {number("photoLimit", "Batas foto", null, { min: 0, max: 100, required: true })}
      {number("activeDays", "Lama aktif setelah acara (hari)", null, {
        min: 1,
        max: 3650,
        required: true,
      })}
      <div className="flex flex-col justify-end">
        {[
          ["hasGift", "Termasuk amplop digital"],
          ["isActive", "Tampilkan ke pembeli"],
        ].map(([name, label]) => (
          <label key={name} className="flex min-h-[44px] items-center gap-3">
            <input
              type="checkbox"
              name={name}
              checked={form[name]}
              onChange={change}
              className="h-5 w-5"
            />
            {label}
          </label>
        ))}
      </div>
      <div className="flex justify-end gap-3 md:col-span-2">
        <button type="button" onClick={onClose} className="btn btn-garis" disabled={busy}>
          Batal
        </button>
        <SubmitButton busy={busy}>Simpan</SubmitButton>
      </div>
    </form>
  );
}

export default function DaftarPaket({ packages }) {
  // null | "baru" | id paket
  const [open, setOpen] = useState(null);
  const show = (value) => {
    setOpen(value);
    window.scrollTo({ top: 0 });
  };
  return (
    <>
      <PageHeader title="Paket dan harga" text="Harga berlaku untuk semua template.">
        <button type="button" onClick={() => show("baru")} className="btn btn-utama btn-kecil">
          <Plus size={18} aria-hidden="true" /> Tambah paket
        </button>
      </PageHeader>
      {open && (
        <PackageForm
          key={open}
          plan={packages.find((p) => p.id === open)}
          onClose={() => setOpen(null)}
        />
      )}
      <ul className="grid gap-4 md:grid-cols-3">
        {packages.map((plan) => (
          <li key={plan.id} className="panel flex flex-col p-5">
            {!plan.isActive && (
              <p className="mb-2 text-sm font-semibold text-amber-800">Disembunyikan</p>
            )}
            <KartuPaket plan={plan} />
            <button
              type="button"
              onClick={() => show(plan.id)}
              className="mt-auto inline-flex min-h-[44px] items-center gap-2 self-start pt-3 font-semibold text-utama hover:underline"
            >
              <Pencil size={16} aria-hidden="true" /> Ubah
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}
