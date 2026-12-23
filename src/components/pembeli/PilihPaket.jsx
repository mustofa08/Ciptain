"use client";
import { useState } from "react";
import { createOrder } from "@/actions/undangan";
import { EmptyState, Field, SubmitButton } from "@/components/ui";
import { normalizePhone } from "@/lib/format";
import { callAction } from "@/lib/panggil";
import KartuPaket from "./KartuPaket";

export default function PilihPaket({ id, phone: savedPhone, packages }) {
  const [chosen, setChosen] = useState(null);
  const [phone, setPhone] = useState(savedPhone);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  if (!packages.length) {
    return (
      <EmptyState title="Belum ada paket yang dijual" text="Hubungi admin lewat WhatsApp dulu." />
    );
  }

  const submit = async (e) => {
    e.preventDefault();
    const plan = packages.find((p) => p.id === chosen);
    if (!plan) return setError("Pilih paketnya dulu.");
    if (!normalizePhone(phone)) {
      return setError("Nomor WhatsApp tidak valid. Contoh: 081234567890.");
    }
    setError(null);
    setBusy(true);
    const result = await callAction(createOrder, id, {
      packageId: plan.id,
      price: plan.price,
      phone,
    });
    setBusy(false);
    if (result.error) setError(result.error);
    else window.scrollTo({ top: 0 });
  };

  return (
    <form method="post" onSubmit={submit}>
      <fieldset>
        <legend className="mb-4 text-xl font-bold">Pilih paket</legend>
        <div className="grid gap-4 md:grid-cols-3">
          {packages.map((plan) => {
            const blocked = plan.problems.length > 0;
            return (
              <label
                key={plan.id}
                className={`panel relative block p-6 transition-colors focus-within:ring-2 focus-within:ring-utama ${
                  blocked ? "bg-latar" : "cursor-pointer hover:border-utama"
                } ${chosen === plan.id ? "border-utama bg-utama-muda ring-1 ring-utama" : ""}`}
              >
                <input
                  type="radio"
                  name="paket"
                  value={plan.id}
                  checked={chosen === plan.id}
                  disabled={blocked}
                  onChange={() => setChosen(plan.id)}
                  className="absolute right-5 top-6 h-5 w-5 accent-utama"
                />
                <KartuPaket plan={plan} />
                {blocked && (
                  <p className="mt-4 rounded-xl bg-amber-100 p-3 text-sm text-amber-900">
                    Belum cocok dengan isi undanganmu: {plan.problems.join(". ")}.
                  </p>
                )}
              </label>
            );
          })}
        </div>
      </fieldset>
      <div className="mt-6 max-w-md space-y-4">
        <Field label="Nomor WhatsApp-mu" hint="Dipakai admin untuk mencocokkan pembayaranmu.">
          <input
            type="tel"
            autoComplete="tel"
            placeholder="081234567890"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="kolom"
            required
          />
        </Field>
        {error && (
          <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-900">
            {error}
          </p>
        )}
        <SubmitButton busy={busy} className="btn-utama w-full">
          Buat pesanan
        </SubmitButton>
      </div>
    </form>
  );
}
