"use client";
import { useState } from "react";
import { ATTENDANCE } from "@/lib/undangan";

const MAX_HEADCOUNT = 10;

export default function FormRsvp({ guest, onRsvp }) {
  const [form, setForm] = useState({
    attendance: guest?.attendance ?? "",
    headcount: guest?.headcount || 1,
    message: guest?.message ?? "",
  });
  const [answered, setAnswered] = useState(!!guest?.attendance);
  const [status, setStatus] = useState(null);
  const [busy, setBusy] = useState(false);
  const change = (e) => setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!onRsvp) return setStatus("Ini pratinjau. Tamu bisa mengirim setelah undangan aktif.");
    setBusy(true);
    const { error } = await onRsvp(form);
    setBusy(false);
    setStatus(error || "Terima kasih, jawabanmu sudah kami terima.");
    if (!error) setAnswered(true);
  };

  return (
    <form
      method="post"
      onSubmit={submit}
      className="u-kartu"
      style={{ display: "grid", gap: "1em" }}
    >
      <fieldset>
        <legend style={{ marginBottom: "0.6em" }}>Apakah Anda akan hadir?</legend>
        <div className="u-pilihan">
          {ATTENDANCE.map((value) => (
            <label key={value}>
              <input
                type="radio"
                name="attendance"
                value={value}
                checked={form.attendance === value}
                onChange={change}
                className="sr-only"
                required
              />
              {value}
            </label>
          ))}
        </div>
      </fieldset>
      {form.attendance !== "Tidak hadir" && (
        <label>
          Jumlah orang
          <select name="headcount" value={form.headcount} onChange={change} className="u-kolom">
            {Array.from({ length: MAX_HEADCOUNT }, (_, i) => (
              <option key={i} value={i + 1}>
                {i + 1}
              </option>
            ))}
          </select>
        </label>
      )}
      <label>
        Ucapan dan doa (boleh kosong)
        <textarea
          name="message"
          rows="3"
          maxLength={500}
          value={form.message}
          onChange={change}
          className="u-kolom"
        />
      </label>
      <button type="submit" className="u-tombol" disabled={busy}>
        {answered ? "Perbarui jawaban" : "Kirim jawaban"}
      </button>
      {status && <p role="status">{status}</p>}
    </form>
  );
}
