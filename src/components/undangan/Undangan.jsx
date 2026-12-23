"use client";
import { useEffect, useRef, useState } from "react";
import { Copy, MailOpen, MapPin } from "lucide-react";
import { imageUrl } from "@/components/ui";
import { PALETTES } from "@/lib/desain";
import {
  activeEvents,
  coupleName,
  dotDate,
  firstDate,
  longDate,
  mapLink,
  startsAt,
  timeRange,
} from "@/lib/undangan";
import FormRsvp from "./FormRsvp";
import { fontClass } from "./fonts";
import {
  GarisKawung,
  GarisMelati,
  GarisSenja,
  MatahariSenja,
  PolaKawung,
  SudutMelati,
} from "./Hiasan";
import "./undangan.css";

const DIVIDERS = { melati: GarisMelati, senja: GarisSenja, kawung: GarisKawung };

const WATERMARK = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="240" height="176"><g transform="rotate(-24 120 88)" font-family="Arial,sans-serif" font-size="21" font-weight="700" text-anchor="middle"><text x="120" y="92" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="3">PRATINJAU CIPTAIN</text><text x="120" y="92" fill="#000" fill-opacity=".3">PRATINJAU CIPTAIN</text></g></svg>',
)}")`;

function CoverDecoration({ design, hasPhoto }) {
  if (design === "melati") {
    return [1, 2, 3, 4].map((n) => <SudutMelati key={n} className={`u-sudut u-sudut-${n}`} />);
  }
  if (design === "senja") return hasPhoto ? null : <MatahariSenja className="u-matahari" />;
  return ["atas", "bawah"].map((side) => (
    <div key={side} className={`u-pola u-pola-${side}`}>
      <PolaKawung />
    </div>
  ));
}

/** Menetapkan warna, huruf, dan ukuran. frame: "layar" | "bingkai" | "mini". */
function Root({ design, palette, frame, watermark, children }) {
  const p = PALETTES[palette];
  const style = {
    "--latar": p.bg,
    "--kartu": p.card,
    "--teks": p.text,
    "--teks-lembut": p.soft,
    "--aksen": p.accent,
    "--aksen2": p.accent2,
    "--di-aksen": p.on,
  };
  return (
    <div className={`u-wadah ${fontClass} ${frame === "layar" ? "" : `u-${frame}`}`}>
      <div className={`u u-${design}`} style={style}>
        {children}
        {watermark && <div className="u-tanda-air" style={{ backgroundImage: WATERMARK }} />}
      </div>
    </div>
  );
}

function Cover({ design, content, photos, children }) {
  const date = firstDate(content);
  return (
    <section className="u-sampul">
      <CoverDecoration design={design} hasPhoto={photos.length > 0} />
      {photos[0] && <img src={imageUrl(photos[0])} alt="" className="u-foto-sampul" />}
      <p>Undangan pernikahan</p>
      <h1 className="u-nama">
        <span>{content.bride.nick || "Nama wanita"}</span>
        <span className="u-dan">&amp; </span>
        <span>{content.groom.nick || "Nama pria"}</span>
      </h1>
      {date && <p>{dotDate(date)}</p>}
      {children}
    </section>
  );
}

/** Sampul kecil untuk kartu template. */
export function SampulMini({ design, palette, content }) {
  return (
    <Root design={design} palette={palette} frame="mini">
      <Cover design={design} content={content} photos={[]} />
    </Root>
  );
}

function Countdown({ target }) {
  const [now, setNow] = useState(null);
  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);
  const left = now === null ? null : Math.max(0, Math.floor((target - now) / 1000));
  if (left === 0) return <p>Acaranya sudah tiba. Terima kasih atas doa restunya.</p>;
  const parts = [
    ["Hari", 86400, Infinity],
    ["Jam", 3600, 24],
    ["Menit", 60, 60],
    ["Detik", 1, 60],
  ];
  return (
    <div className="u-hitung" role="timer" aria-live="off">
      {parts.map(([label, size, wrap]) => (
        <div key={label}>
          <strong>{left === null ? "-" : Math.floor(left / size) % wrap}</strong>
          {label}
        </div>
      ))}
    </div>
  );
}

function CopyButton({ value }) {
  const [state, setState] = useState("Salin nomor");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setState("Tersalin");
    } catch {
      setState("Tekan lama nomornya untuk menyalin");
    }
    setTimeout(() => setState("Salin nomor"), 2500);
  };
  return (
    <button type="button" className="u-tombol u-tombol-garis" onClick={copy}>
      <Copy size={16} aria-hidden="true" /> {state}
    </button>
  );
}

/**
 * Satu undangan utuh. Dipakai untuk halaman tamu, contoh, dan pratinjau.
 * guest: { name, attendance, headcount, message } atau null.
 * onRsvp: dipanggil dengan isian tamu, atau null kalau hanya pratinjau.
 */
export default function Undangan({
  design,
  palette,
  content,
  photos = [],
  guest = null,
  wishes = [],
  watermark = false,
  frame = "layar",
  startOpened = false,
  onRsvp = null,
}) {
  const [opened, setOpened] = useState(startOpened);
  const bodyRef = useRef(null);
  const Divider = DIVIDERS[design];
  const events = activeEvents(content);
  const target = startsAt(content);
  const gifts = content.gifts.filter((g) => g.bank && g.number);
  const divider = <Divider className="u-garis" />;

  useEffect(() => {
    if (!opened || startOpened) return;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    bodyRef.current?.scrollIntoView({ behavior: calm ? "auto" : "smooth" });
  }, [opened, startOpened]);

  return (
    <Root design={design} palette={palette} frame={frame} watermark={watermark}>
      <Cover design={design} content={content} photos={photos}>
        {guest && (
          <div>
            <p className="u-lembut">Kepada Yth.</p>
            <p className="u-tamu">{guest.name}</p>
          </div>
        )}
        {!opened && (
          <button type="button" className="u-tombol" onClick={() => setOpened(true)}>
            <MailOpen size={18} aria-hidden="true" /> Buka undangan
          </button>
        )}
      </Cover>

      {opened && (
        <div ref={bodyRef} className={startOpened ? undefined : "u-buka"}>
          <section>
            {content.greeting && <p style={{ whiteSpace: "pre-line" }}>{content.greeting}</p>}
            {divider}
            {[content.bride, content.groom].map((p, i) => (
              <div key={i} style={{ marginTop: i ? "1.6em" : 0 }}>
                {i > 0 && (
                  <p className="u-judul" style={{ color: "var(--aksen)" }}>
                    &amp;
                  </p>
                )}
                <h2 className="u-mempelai">
                  {p.full || p.nick || (i ? "Mempelai pria" : "Mempelai wanita")}
                </h2>
                {p.parents && <p className="u-lembut">{p.parents}</p>}
              </div>
            ))}
          </section>

          {events.length > 0 && (
            <section>
              <h2 className="u-judul">Waktu dan tempat</h2>
              {divider}
              {content.showCountdown && target && <Countdown target={target} />}
              {events.map((e) => (
                <div key={e.name} className="u-kartu">
                  <h3 className="u-acara">{e.name}</h3>
                  <p style={{ fontWeight: 600 }}>{longDate(e.date) || "Tanggal belum diisi"}</p>
                  <p>{timeRange(e, content.zone)}</p>
                  <p style={{ marginTop: "0.8em", fontWeight: 600 }}>{e.place}</p>
                  <p className="u-lembut">{e.address}</p>
                  {(e.mapUrl || e.place) && (
                    <a
                      className="u-tombol"
                      style={{ marginTop: "1.1em" }}
                      href={mapLink(e)}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <MapPin size={17} aria-hidden="true" /> Buka peta
                    </a>
                  )}
                </div>
              ))}
            </section>
          )}

          {photos.length > 1 && (
            <section>
              <h2 className="u-judul">Galeri</h2>
              {divider}
              <div className="u-galeri">
                {photos.slice(1).map((key, i) => (
                  <img
                    key={key}
                    src={imageUrl(key)}
                    alt={`Foto mempelai ${i + 1}`}
                    loading="lazy"
                  />
                ))}
              </div>
            </section>
          )}

          {content.showRsvp && guest && (
            <section>
              <h2 className="u-judul">Konfirmasi kehadiran</h2>
              {divider}
              <FormRsvp guest={guest} onRsvp={onRsvp} />
            </section>
          )}

          {wishes.length > 0 && (
            <section>
              <h2 className="u-judul">Ucapan dan doa</h2>
              {divider}
              <ul className="u-ucapan">
                {wishes.map((w) => (
                  <li key={w.id}>
                    <strong>{w.name}</strong>
                    <p style={{ whiteSpace: "pre-line" }}>{w.message}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {gifts.length > 0 && (
            <section>
              <h2 className="u-judul">Amplop digital</h2>
              {divider}
              <p>
                Doa restu Anda sudah sangat berarti. Bila ingin mengirim tanda kasih, bisa melalui:
              </p>
              {gifts.map((g, i) => (
                <div key={i} className="u-kartu">
                  <p>{g.bank}</p>
                  <p className="u-nomor">{g.number}</p>
                  <p className="u-lembut" style={{ marginBottom: "1em" }}>
                    a.n. {g.holder}
                  </p>
                  <CopyButton value={g.number.replace(/\s/g, "")} />
                </div>
              ))}
            </section>
          )}

          <section>
            <p>Atas kehadiran dan doa restunya, kami ucapkan terima kasih.</p>
            {divider}
            <p className="u-mempelai">{coupleName(content)}</p>
          </section>
        </div>
      )}
    </Root>
  );
}
