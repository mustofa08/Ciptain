"use client";
import { useMemo, useState } from "react";
import { Copy, Eye, EyeOff, Pencil, RefreshCw, Search, Trash2, Undo2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { FaWhatsapp } from "react-icons/fa";
import {
  addGuests,
  deleteGuest,
  saveMessage,
  setGuestSent,
  setWishHidden,
  updateGuest,
} from "@/actions/undangan";
import { useFeedback } from "@/components/Feedback";
import { EmptyState, Field, StatTile, SubmitButton } from "@/components/ui";
import { callAction } from "@/lib/panggil";
import { DEFAULT_MESSAGE, guestMessage, parseGuests } from "@/lib/undangan";

const FILTERS = {
  Semua: () => true,
  "Belum dikirim": (g) => !g.sentAt,
  "Sudah dikirim": (g) => !!g.sentAt,
  Hadir: (g) => g.attendance === "Hadir",
  "Belum pasti": (g) => g.attendance === "Belum pasti",
  "Tidak hadir": (g) => g.attendance === "Tidak hadir",
  "Belum menjawab": (g) => !g.attendance,
  "Ada ucapan": (g) => !!g.message,
};

function AddGuests({ id, guests, limit }) {
  const { toast } = useFeedback();
  const [pasted, setPasted] = useState("");
  const [busy, setBusy] = useState(false);
  const rows = useMemo(
    () => parseGuests(pasted, guests.map((g) => g.phone).filter(Boolean)),
    [pasted, guests],
  );
  const good = rows.filter((r) => !r.problem);
  const bad = rows.filter((r) => r.problem);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    const { data, error } = await callAction(addGuests, id, pasted);
    setBusy(false);
    if (error) return toast(error, "gagal");
    // Baris bermasalah tetap di kotak supaya bisa diperbaiki.
    setPasted(bad.map((r) => r.line).join("\n"));
    toast(`${data} tamu ditambahkan.`);
  };

  return (
    <form method="post" onSubmit={submit} className="panel space-y-4 p-5 sm:p-6">
      <Field
        label="Tambah tamu"
        hint={`Satu baris satu tamu. Bisa tempel banyak sekaligus dari Excel atau catatan. Nomor boleh kosong.${
          limit ? ` Terisi ${guests.length} dari ${limit}.` : ""
        }`}
      >
        <textarea
          rows="5"
          value={pasted}
          onChange={(e) => setPasted(e.target.value)}
          placeholder={"Budi Santoso 0812 3456 7890\nIbu Ratna dan keluarga, 0857-1234-5678"}
          className="kolom"
        />
      </Field>
      {rows.length > 0 && (
        <div className="text-sm" role="status">
          <p className="font-semibold">
            {good.length} siap disimpan{bad.length > 0 && `, ${bad.length} perlu diperbaiki`}
          </p>
          <ul className="mt-2 max-h-56 divide-y overflow-y-auto rounded-lg border">
            {[...bad, ...good].slice(0, 200).map((r, i) => (
              <li key={i} className="flex flex-wrap justify-between gap-x-4 px-3 py-2">
                <span className="min-w-0 break-words">{r.name || r.line}</span>
                {r.problem ? (
                  <span className="font-semibold text-red-700">{r.problem}</span>
                ) : (
                  <span className="text-gray-600">{r.phone ? `+${r.phone}` : "Tanpa nomor"}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
      <SubmitButton busy={busy} disabled={busy || !good.length}>
        Simpan {good.length > 0 && `${good.length} `}tamu
      </SubmitButton>
    </form>
  );
}

function MessageEditor({ id, saved, couple }) {
  const { toast } = useFeedback();
  const [message, setMessage] = useState(saved || DEFAULT_MESSAGE);
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    const { error } = await callAction(saveMessage, id, message);
    setBusy(false);
    toast(error || "Pesan disimpan.", error ? "gagal" : "sukses");
  };
  return (
    <details className="panel p-5 sm:p-6">
      <summary className="min-h-[28px] cursor-pointer font-semibold">
        Ubah isi pesan WhatsApp
      </summary>
      <form method="post" onSubmit={submit} className="mt-4 space-y-4">
        <Field
          label="Isi pesan"
          hint={`{nama} diganti nama tamu, {mempelai} diganti ${couple}, {link} diganti link khusus tamu itu.`}
        >
          <textarea
            rows="9"
            maxLength={1500}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="kolom"
          />
        </Field>
        <div className="flex flex-wrap gap-3">
          <SubmitButton busy={busy} className="btn-utama btn-kecil">
            Simpan pesan
          </SubmitButton>
          <button
            type="button"
            className="btn btn-garis btn-kecil"
            onClick={() => setMessage(DEFAULT_MESSAGE)}
          >
            Pakai pesan bawaan
          </button>
        </div>
      </form>
    </details>
  );
}

function EditGuest({ guest, onClose }) {
  const { toast } = useFeedback();
  const [form, setForm] = useState({ name: guest.name, phone: guest.phone ?? "" });
  const [busy, setBusy] = useState(false);
  const change = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    const { error } = await callAction(updateGuest, guest.id, form);
    setBusy(false);
    if (error) return toast(error, "gagal");
    onClose();
  };
  return (
    <form
      method="post"
      onSubmit={submit}
      className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end"
    >
      <Field label="Nama tamu">
        <input
          name="name"
          value={form.name}
          onChange={change}
          maxLength={80}
          className="kolom"
          required
        />
      </Field>
      <Field label="Nomor WhatsApp">
        <input name="phone" type="tel" value={form.phone} onChange={change} className="kolom" />
      </Field>
      <div className="flex gap-2">
        <SubmitButton busy={busy} className="btn-utama btn-kecil">
          Simpan
        </SubmitButton>
        <button type="button" onClick={onClose} className="btn btn-garis btn-kecil">
          Batal
        </button>
      </div>
    </form>
  );
}

export default function DaftarTamu({
  id,
  couple,
  baseLink,
  messageTemplate,
  limit,
  active,
  guests,
}) {
  const { toast, confirm } = useFeedback();
  const router = useRouter();
  const [filter, setFilter] = useState("Semua");
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null);
  // Tamu yang baru ditekan langsung dianggap terkirim, tanpa menunggu server.
  const [justSent, setJustSent] = useState({});

  const list = guests.map((g) => (g.id in justSent ? { ...g, sentAt: justSent[g.id] } : g));
  const next = list.find((g) => !g.sentAt);
  const query = search.trim().toLowerCase();
  const shown = list.filter(
    (g) => FILTERS[filter](g) && `${g.name} ${g.phone ?? ""}`.toLowerCase().includes(query),
  );
  const count = (name) => list.filter(FILTERS[name]).length;
  const coming = list
    .filter((g) => g.attendance === "Hadir")
    .reduce((sum, g) => sum + g.headcount, 0);

  const link = (g) => `${baseLink}/${g.code}`;
  // Tanpa nomor, WhatsApp meminta pembeli memilih kontaknya sendiri.
  const chat = (g) =>
    `https://wa.me/${g.phone ?? ""}?text=${encodeURIComponent(
      guestMessage(messageTemplate, { name: g.name, link: link(g), couple }),
    )}`;

  const markSent = async (guest, sent) => {
    setJustSent((prev) => ({ ...prev, [guest.id]: sent ? true : null }));
    const { error } = await callAction(setGuestSent, guest.id, sent);
    setJustSent(({ [guest.id]: _, ...rest }) => rest);
    if (error) toast(error, "gagal");
  };

  const copy = async (guest) => {
    try {
      await navigator.clipboard.writeText(link(guest));
      toast(`Link untuk ${guest.name} disalin.`);
    } catch {
      toast("Link tidak bisa disalin dari browser ini.", "gagal");
    }
  };

  const remove = async (guest) => {
    const agreed = await confirm({
      title: `Hapus ${guest.name}?`,
      text: "Link undangannya tidak bisa dibuka lagi. Jawaban dan ucapannya ikut terhapus.",
      action: "Hapus tamu",
      danger: true,
    });
    if (!agreed) return;
    const { error } = await callAction(deleteGuest, guest.id);
    toast(error || "Tamu dihapus.", error ? "gagal" : "sukses");
  };

  const toggleWish = async (guest) => {
    const { error } = await callAction(setWishHidden, guest.id, !guest.messageHidden);
    if (error) toast(error, "gagal");
  };

  const sendButton = (guest, className, label) => (
    <a
      href={chat(guest)}
      target="_blank"
      rel="noreferrer"
      onClick={() => markSent(guest, true)}
      className={`btn ${className}`}
    >
      <FaWhatsapp size={18} aria-hidden="true" /> {label}
    </a>
  );

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatTile label="Tamu" value={list.length} />
        <StatTile label="Sudah dikirim" value={count("Sudah dikirim")} />
        <StatTile
          label="Orang akan hadir"
          value={coming}
          className="from-emerald-700 to-teal-700"
        />
        <StatTile
          label="Belum menjawab"
          value={count("Belum menjawab")}
          className="from-amber-700 to-orange-700"
        />
      </div>

      {active && next && (
        <section className="panel flex flex-col gap-4 border-utama p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">
            <p className="text-sm text-gray-600">
              Berikutnya, sisa {count("Belum dikirim")} tamu belum dikirim
            </p>
            <p className="break-words text-xl font-bold">{next.name}</p>
            <p className="text-sm text-gray-600">
              {next.phone ? `+${next.phone}` : "Tanpa nomor, pilih kontaknya di WhatsApp"}
            </p>
          </div>
          {sendButton(next, "btn-utama", "Kirim, lalu kembali ke sini")}
        </section>
      )}

      {active && (
        <>
          <AddGuests id={id} guests={guests} limit={limit} />
          <MessageEditor id={id} saved={messageTemplate} couple={couple} />
        </>
      )}

      {list.length === 0 ? (
        <EmptyState title="Belum ada tamu" text="Tambahkan tamu pertamamu di kotak di atas." />
      ) : (
        <section aria-label="Daftar tamu">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search
                size={18}
                aria-hidden="true"
                className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500"
              />
              <input
                type="search"
                aria-label="Cari tamu"
                placeholder="Cari nama atau nomor"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="kolom pl-11"
              />
            </div>
            <div className="flex gap-2">
              <select
                aria-label="Saring tamu"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="kolom sm:w-56"
              >
                {Object.keys(FILTERS).map((name) => (
                  <option key={name} value={name}>
                    {name} ({count(name)})
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => router.refresh()}
                aria-label="Muat jawaban terbaru"
                title="Muat jawaban terbaru"
                className="btn-ikon border bg-white"
              >
                <RefreshCw size={18} />
              </button>
            </div>
          </div>

          {shown.length === 0 && (
            <p className="py-8 text-center text-gray-600">Tidak ada tamu yang cocok.</p>
          )}
          <ul className="space-y-3">
            {shown.map((g) => (
              <li key={g.id} className="panel p-4">
                {editing === g.id ? (
                  <EditGuest guest={g} onClose={() => setEditing(null)} />
                ) : (
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="min-w-0">
                      <p className="break-words font-semibold">{g.name}</p>
                      <p className="text-sm text-gray-600">
                        {[
                          g.phone ? `+${g.phone}` : "Tanpa nomor",
                          g.sentAt ? "sudah dikirim" : "belum dikirim",
                        ].join(", ")}
                      </p>
                      {g.attendance && (
                        <p className="mt-1 text-sm font-semibold">
                          {g.attendance}
                          {g.headcount > 0 && `, ${g.headcount} orang`}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-1">
                      {active &&
                        sendButton(g, "btn-garis btn-kecil", g.sentAt ? "Kirim lagi" : "Kirim")}
                      {active && g.sentAt && (
                        <button
                          type="button"
                          onClick={() => markSent(g, false)}
                          aria-label={`Tandai ${g.name} belum dikirim`}
                          title="Tandai belum dikirim"
                          className="btn-ikon"
                        >
                          <Undo2 size={18} />
                        </button>
                      )}
                      {active && (
                        <button
                          type="button"
                          onClick={() => copy(g)}
                          aria-label={`Salin link ${g.name}`}
                          title="Salin link"
                          className="btn-ikon"
                        >
                          <Copy size={18} />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setEditing(g.id)}
                        aria-label={`Ubah ${g.name}`}
                        title="Ubah"
                        className="btn-ikon"
                      >
                        <Pencil size={18} />
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(g)}
                        aria-label={`Hapus ${g.name}`}
                        title="Hapus"
                        className="btn-ikon text-red-600"
                      >
                        <Trash2 size={18} />
                      </button>
                    </div>
                  </div>
                )}
                {g.message && (
                  <div className="mt-3 flex items-start justify-between gap-3 rounded-lg bg-gray-50 p-3">
                    <p
                      className={`min-w-0 whitespace-pre-line break-words text-sm ${g.messageHidden ? "text-gray-500 line-through" : ""}`}
                    >
                      {g.message}
                    </p>
                    <button
                      type="button"
                      onClick={() => toggleWish(g)}
                      className="btn btn-garis btn-kecil shrink-0"
                    >
                      {g.messageHidden ? (
                        <Eye size={16} aria-hidden="true" />
                      ) : (
                        <EyeOff size={16} aria-hidden="true" />
                      )}
                      {g.messageHidden ? "Tampilkan" : "Sembunyikan"}
                    </button>
                  </div>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
