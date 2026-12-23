"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Eye, Plus, Save, Trash2, X } from "lucide-react";
import { saveInvitation } from "@/actions/undangan";
import { useFeedback } from "@/components/Feedback";
import { Field, SubmitButton } from "@/components/ui";
import Undangan from "@/components/undangan/Undangan";
import { DESIGNS, PALETTES } from "@/lib/desain";
import { callAction } from "@/lib/panggil";
import { cleanContent, cleanMapUrl, MAX_GIFTS, missingFields, ZONES } from "@/lib/undangan";
import FotoUndangan from "./FotoUndangan";

const PREVIEW_GUEST = { name: "Nama Tamu" };

function Section({ title, hint, children }) {
  return (
    <section className="panel space-y-4 p-5 sm:p-6">
      <div>
        <h2 className="text-lg">{title}</h2>
        {hint && <p className="mt-1 text-sm text-teks-soft">{hint}</p>}
      </div>
      {children}
    </section>
  );
}

function Toggle({ checked, onChange, children }) {
  return (
    <label className="flex min-h-[44px] items-center gap-3">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="h-5 w-5 shrink-0 accent-utama"
      />
      {children}
    </label>
  );
}

/**
 * Formulir isi undangan dengan pratinjau langsung.
 * invitation null berarti undangan baru: isinya disimpan sementara lewat onDraft.
 */
export default function Editor({
  invitation = null,
  template = null,
  initial,
  signedIn = true,
  autoSave = false,
  onDraft,
  onSaved,
}) {
  const { toast } = useFeedback();
  const router = useRouter();
  const [form, setForm] = useState(initial);
  const [photos, setPhotos] = useState(invitation?.photos ?? []);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const previewButton = useRef(null);
  const autoSaved = useRef(false);

  const { design, palette, content } = form;
  const update = (changes) => {
    setForm((prev) => ({ ...prev, ...changes }));
    setDirty(true);
  };
  const set = (changes) => update({ content: { ...content, ...changes } });
  const setPart = (key, changes) => set({ [key]: { ...content[key], ...changes } });
  const setGift = (index, changes) =>
    set({ gifts: content.gifts.map((g, i) => (i === index ? { ...g, ...changes } : g)) });

  // Draf dan pratinjau memakai isi yang sudah dirapikan, sama seperti yang disimpan server.
  const shown = cleanContent(content);
  const missing = missingFields(shown);
  const badMap = (value) => !!value.trim() && !cleanMapUrl(value);

  useEffect(() => {
    if (dirty) onDraft?.(form);
  }, [dirty, form, onDraft]);

  useEffect(() => {
    if (!dirty || !invitation) return;
    const warn = (e) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, invitation]);

  const save = useCallback(
    async (then) => {
      if (!signedIn) {
        onDraft(form);
        const back = `/buat/${template.id}?simpan=1`;
        router.push(`/login?next=${encodeURIComponent(back)}`);
        return;
      }
      setBusy(true);
      const { data, error } = await callAction(
        saveInvitation,
        invitation?.id ?? null,
        template?.id ?? null,
        form,
      );
      setBusy(false);
      if (error) return toast(error, "gagal");
      setDirty(false);
      if (!invitation) onSaved(data);
      else {
        toast("Perubahan disimpan.");
        if (then) router.push(then);
      }
    },
    [form, invitation, onDraft, onSaved, router, signedIn, template, toast],
  );

  // Pembeli baru saja masuk setelah menekan Simpan, jadi langsung lanjutkan.
  useEffect(() => {
    if (!autoSave || autoSaved.current) return;
    autoSaved.current = true;
    save();
  }, [autoSave, save]);

  useEffect(() => {
    if (!showPreview) return;
    const opener = previewButton.current;
    const close = (e) => e.key === "Escape" && setShowPreview(false);
    window.addEventListener("keydown", close);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", close);
      document.body.style.overflow = "";
      opener?.focus();
    };
  }, [showPreview]);

  const field = (part, key, label, props = {}) => (
    <Field label={label} hint={props.hint}>
      <input
        value={content[part][key]}
        onChange={(e) => setPart(part, { [key]: e.target.value })}
        className="kolom"
        type={props.type ?? "text"}
        placeholder={props.placeholder}
        maxLength={props.maxLength ?? 100}
      />
    </Field>
  );

  const eventFields = (part) =>
    content[part].on && (
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">{field(part, "date", "Tanggal", { type: "date" })}</div>
        {field(part, "start", "Jam mulai", { type: "time" })}
        {field(part, "end", "Jam selesai (boleh kosong)", { type: "time" })}
        <div className="sm:col-span-2">
          {field(part, "place", "Nama tempat", { placeholder: "Gedung Serbaguna" })}
        </div>
        <div className="sm:col-span-2">
          {field(part, "address", "Alamat lengkap", { maxLength: 300 })}
        </div>
        <div className="sm:col-span-2">
          {field(part, "mapUrl", "Link Google Maps (boleh kosong)", {
            placeholder: "https://maps.app.goo.gl/...",
            maxLength: 600,
            hint: badMap(content[part].mapUrl)
              ? "Link ini bukan dari Google Maps, jadi tidak akan dipakai."
              : "Di Google Maps: Bagikan, lalu Salin link. Kalau kosong, tombol peta mencari nama tempatnya.",
          })}
        </div>
      </div>
    );

  const preview = (
    <Undangan
      design={design}
      palette={palette}
      content={shown}
      photos={photos}
      guest={PREVIEW_GUEST}
      watermark={invitation?.status !== "Aktif"}
      frame="bingkai"
      startOpened
    />
  );

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px] xl:gap-12">
      <form
        method="post"
        onSubmit={(e) => {
          e.preventDefault();
          save();
        }}
        className="min-w-0 space-y-5"
      >
        <Section title="Desain dan warna">
          <div role="group" aria-label="Desain" className="flex flex-wrap gap-2">
            {Object.entries(DESIGNS).map(([key, d]) => (
              <button
                key={key}
                type="button"
                className="chip"
                aria-pressed={design === key}
                onClick={() => update({ design: key, palette: d.palettes[0] })}
              >
                {d.name}
              </button>
            ))}
          </div>
          <div role="group" aria-label="Warna" className="flex flex-wrap gap-2">
            {DESIGNS[design].palettes.map((key) => (
              <button
                key={key}
                type="button"
                className="chip inline-flex items-center gap-2 pl-3"
                aria-pressed={palette === key}
                onClick={() => update({ palette: key })}
              >
                <span
                  aria-hidden="true"
                  className="h-6 w-6 rounded-full border border-black/20"
                  style={{
                    background: `linear-gradient(135deg, ${PALETTES[key].bg} 50%, ${PALETTES[key].accent} 50%)`,
                  }}
                />
                {PALETTES[key].name}
              </button>
            ))}
          </div>
        </Section>

        {[
          ["bride", "Mempelai wanita", "Putri dari Bapak ... dan Ibu ..."],
          ["groom", "Mempelai pria", "Putra dari Bapak ... dan Ibu ..."],
        ].map(([part, title, parents]) => (
          <Section key={part} title={title}>
            <div className="grid gap-4 sm:grid-cols-2">
              {field(part, "nick", "Nama panggilan", { maxLength: 30 })}
              {field(part, "full", "Nama lengkap dan gelar", { maxLength: 80 })}
            </div>
            {field(part, "parents", "Nama orang tua (boleh kosong)", {
              placeholder: parents,
              maxLength: 160,
            })}
          </Section>
        ))}

        <Section title="Acara">
          <Field label="Zona waktu">
            <select
              value={content.zone}
              onChange={(e) => set({ zone: e.target.value })}
              className="kolom sm:w-40"
            >
              {Object.keys(ZONES).map((zone) => (
                <option key={zone}>{zone}</option>
              ))}
            </select>
          </Field>
          <Toggle checked={content.akad.on} onChange={(on) => setPart("akad", { on })}>
            Ada akad nikah atau pemberkatan
          </Toggle>
          {content.akad.on && (
            <Field label="Nama acara">
              <input
                value={content.akadName}
                onChange={(e) => set({ akadName: e.target.value })}
                maxLength={40}
                className="kolom"
              />
            </Field>
          )}
          {eventFields("akad")}
          <div className="border-t pt-2">
            <Toggle checked={content.resepsi.on} onChange={(on) => setPart("resepsi", { on })}>
              Ada resepsi
            </Toggle>
          </div>
          {content.akad.on && content.resepsi.on && (
            <button
              type="button"
              className="btn btn-garis btn-kecil"
              onClick={() => {
                const { date, place, address, mapUrl } = content.akad;
                setPart("resepsi", { date, place, address, mapUrl });
              }}
            >
              Samakan tanggal dan tempat dengan akad
            </button>
          )}
          {eventFields("resepsi")}
        </Section>

        <Section title="Kalimat pembuka">
          <textarea
            aria-label="Kalimat pembuka"
            rows="4"
            maxLength={600}
            value={content.greeting}
            onChange={(e) => set({ greeting: e.target.value })}
            className="kolom"
          />
        </Section>

        <Section title="Foto">
          {invitation ? (
            <FotoUndangan id={invitation.id} photos={photos} onChange={setPhotos} />
          ) : (
            <p className="text-teks-soft">
              Foto bisa ditambahkan setelah undangan disimpan ke akunmu.
            </p>
          )}
        </Section>

        <Section
          title="Amplop digital"
          hint="Tamu melihat nomor ini dan mengirim langsung ke rekening atau e-wallet kalian. Tidak lewat Ciptain."
        >
          {content.gifts.map((gift, i) => (
            <fieldset key={i} className="grid gap-4 rounded-xl border p-4 sm:grid-cols-2">
              <legend className="px-1 text-sm font-semibold">Tujuan {i + 1}</legend>
              {[
                ["bank", "Bank atau e-wallet", 40],
                ["number", "Nomor", 40],
                ["holder", "Atas nama", 80],
              ].map(([key, label, max]) => (
                <Field key={key} label={label}>
                  <input
                    value={gift[key]}
                    maxLength={max}
                    inputMode={key === "number" ? "numeric" : undefined}
                    onChange={(e) => setGift(i, { [key]: e.target.value })}
                    className="kolom"
                  />
                </Field>
              ))}
              <button
                type="button"
                onClick={() => set({ gifts: content.gifts.filter((_, n) => n !== i) })}
                className="btn btn-garis btn-kecil self-end text-red-700"
              >
                <Trash2 size={18} aria-hidden="true" /> Hapus tujuan {i + 1}
              </button>
            </fieldset>
          ))}
          {content.gifts.length < MAX_GIFTS && (
            <button
              type="button"
              className="btn btn-garis btn-kecil"
              onClick={() =>
                set({ gifts: [...content.gifts, { bank: "", number: "", holder: "" }] })
              }
            >
              <Plus size={18} aria-hidden="true" /> Tambah rekening atau e-wallet
            </button>
          )}
        </Section>

        <Section title="Pengaturan">
          <Toggle checked={content.showCountdown} onChange={(v) => set({ showCountdown: v })}>
            Tampilkan hitung mundur
          </Toggle>
          <Toggle checked={content.showRsvp} onChange={(v) => set({ showRsvp: v })}>
            Terima konfirmasi kehadiran dan ucapan
          </Toggle>
        </Section>

        {missing.length > 0 && (
          <div className="rounded-2xl bg-amber-50 p-4 text-sm text-amber-900">
            <p className="font-semibold">Perlu diisi sebelum memesan:</p>
            <ul className="mt-1 list-disc pl-5">
              {missing.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </div>
        )}

        {invitation?.status === "Draf" && (
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              const next = `/user/undangan/${invitation.id}/pesan`;
              if (dirty) save(next);
              else router.push(next);
            }}
            className="btn btn-garis w-full sm:w-auto"
          >
            Lanjut pilih paket <ArrowRight size={18} aria-hidden="true" />
          </button>
        )}

        <div className="sticky bottom-[60px] z-20 -mx-5 flex flex-wrap items-center gap-2 border-t bg-white/95 px-5 py-3 backdrop-blur md:bottom-0 md:mx-0 md:rounded-t-2xl md:border md:border-b-0">
          <button
            ref={previewButton}
            type="button"
            onClick={() => setShowPreview(true)}
            className="btn btn-garis flex-1 px-4 lg:hidden"
          >
            <Eye size={18} aria-hidden="true" /> Pratinjau
          </button>
          <SubmitButton busy={busy} className="btn-utama flex-1 px-4 lg:flex-none lg:px-6">
            {!busy && <Save size={18} aria-hidden="true" />} Simpan
          </SubmitButton>
          <p role="status" className="w-full text-sm text-teks-soft empty:hidden">
            {dirty
              ? invitation
                ? "Ada perubahan yang belum disimpan."
                : "Isian ini tersimpan sementara di perangkat ini."
              : ""}
          </p>
        </div>
      </form>

      <aside
        aria-label="Pratinjau"
        className="sticky top-[84px] hidden h-[calc(100vh-100px)] max-h-[680px] overflow-y-auto rounded-[2rem] border-[7px] border-teks bg-white shadow-[0_24px_48px_-20px_rgba(11,42,69,0.45)] [scrollbar-width:none] lg:block"
      >
        {preview}
      </aside>

      {showPreview && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Pratinjau undangan"
          className="fixed inset-0 z-50 overflow-y-auto bg-teks lg:hidden"
        >
          <button
            type="button"
            autoFocus
            onClick={() => setShowPreview(false)}
            className="btn btn-garis btn-kecil fixed right-3 top-3 z-10 shadow-lg"
          >
            <X size={18} aria-hidden="true" /> Tutup
          </button>
          <div className="mx-auto max-w-[480px]">{preview}</div>
        </div>
      )}
    </div>
  );
}
