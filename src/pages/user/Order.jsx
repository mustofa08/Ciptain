import React, { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, CheckCircle } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import {
  EmptyState,
  Field,
  LoadError,
  Loading,
  SubmitButton,
  TemplateImage,
} from "../../components/ui";
import { useAuth } from "../../hooks/useAuth";
import { useTemplate } from "../../hooks/useTemplate";
import { run } from "../../lib/db";
import { displayPrice, normalizePhone } from "../../lib/format";
import {
  ADMIN_WA,
  ORDER_STATUS,
  orderMessage,
  PAYMENT_METHODS,
  whatsappLink,
} from "../../lib/orders";
import { supabase } from "../../lib/supabaseClient";

export default function Order() {
  const { id } = useParams();
  const { user, profile } = useAuth();
  const { template, loading, error: loadError, reload } = useTemplate(id);
  const [form, setForm] = useState({
    name: profile.username || user.user_metadata?.username || "",
    email: user.email || "",
    phone: profile.phone || user.user_metadata?.phone || "",
    note: "",
    payment: PAYMENT_METHODS[0],
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [savedOrder, setSavedOrder] = useState(null);

  const change = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    const phone = normalizePhone(form.phone);
    if (!phone) return setError("Nomor WhatsApp tidak valid. Contoh: 081234567890.");

    setError(null);
    setBusy(true);
    const order = {
      user_id: user.id,
      template_id: template.id,
      template_name: template.name,
      price: template.price,
      customer_name: form.name.trim(),
      customer_email: form.email.trim(),
      customer_phone: phone,
      note: form.note.trim(),
      payment_method: form.payment,
      status: ORDER_STATUS.PENDING,
    };
    try {
      await run(supabase.from("orders").insert([order]));
      setSavedOrder(order);
      window.scrollTo({ top: 0 });
    } catch (err) {
      console.error("Gagal menyimpan pesanan:", err);
      setError("Pesanan gagal disimpan. Periksa internetmu, lalu coba lagi.");
    } finally {
      setBusy(false);
    }
  }

  if (loading) return <Loading text="Memuat template..." />;
  if (loadError || !template) {
    return (
      <div className="wadah py-16">
        {loadError ? (
          <LoadError text="Template gagal dimuat" onRetry={reload} />
        ) : (
          <EmptyState title="Template tidak ditemukan" text="Mungkin sudah tidak dijual lagi.">
            <Link to="/shop" className="btn btn-utama">
              Lihat template lain
            </Link>
          </EmptyState>
        )}
      </div>
    );
  }

  if (savedOrder) {
    return (
      <div className="wadah flex flex-col items-center py-16 text-center">
        <CheckCircle className="mb-4 text-green-600" size={64} aria-hidden="true" />
        <h1 className="text-2xl md:text-3xl">Pesanan tersimpan</h1>
        <p className="mt-2 max-w-md text-gray-600">
          Satu langkah lagi: kirim detailnya ke admin lewat WhatsApp untuk konfirmasi pembayaran.
        </p>
        {/* Link biasa, karena membuka tab otomatis sering diblokir browser HP. */}
        <a
          href={whatsappLink(ADMIN_WA, orderMessage(savedOrder))}
          target="_blank"
          rel="noreferrer"
          className="btn btn-utama mt-7"
        >
          <FaWhatsapp size={20} aria-hidden="true" /> Kirim ke WhatsApp admin
        </a>
        <Link to="/user" className="btn btn-garis mt-3">
          Lihat pesanan saya
        </Link>
      </div>
    );
  }

  return (
    <div className="wadah py-8 md:py-12">
      <Link
        to={`/template/${template.id}`}
        className="inline-flex min-h-[44px] items-center gap-2 font-medium text-gray-600 hover:text-utama"
      >
        <ArrowLeft size={18} aria-hidden="true" /> Kembali
      </Link>
      <div className="mt-2 rounded-3xl bg-white p-5 shadow-lg sm:p-8 md:p-10">
        <h1 className="text-2xl md:text-3xl">Pesan template</h1>

        <div className="mt-6 grid gap-8 md:grid-cols-[240px_1fr] md:gap-12">
          <div className="flex items-center gap-4 md:block">
            <TemplateImage
              src={template.image}
              alt={template.name}
              className="aspect-[9/16] w-24 shrink-0 rounded-2xl shadow md:w-full"
            />
            <div className="md:mt-4">
              <h2 className="text-lg">{template.name}</h2>
              <p className="text-gray-600">
                {[template.category, template.subcategory].filter(Boolean).join(", ")}
              </p>
              <p className="mt-1 text-lg font-bold text-utama">{displayPrice(template.price)}</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <Field label="Nama lengkap">
              <input
                name="name"
                autoComplete="name"
                value={form.name}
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
            <Field label="Catatan (boleh kosong)">
              <textarea
                name="note"
                rows="4"
                value={form.note}
                onChange={change}
                placeholder="Contoh: warna utama biru muda, acara 12 Juni"
                className="kolom"
              />
            </Field>
            <Field label="Metode pembayaran">
              <select name="payment" value={form.payment} onChange={change} className="kolom">
                {PAYMENT_METHODS.map((method) => (
                  <option key={method}>{method}</option>
                ))}
              </select>
            </Field>
            {error && (
              <p role="alert" className="rounded-lg bg-red-100 p-3 text-sm text-red-800">
                {error}
              </p>
            )}
            <SubmitButton busy={busy} className="btn-utama w-full">
              Buat pesanan
            </SubmitButton>
          </form>
        </div>
      </div>
    </div>
  );
}
