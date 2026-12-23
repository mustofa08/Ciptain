import { useId } from "react";

/* Semua hiasan digambar sendiri dengan SVG, jadi bebas dijual kembali. */

function Leaf({ x, y, angle, size = 1, fill }) {
  return (
    <path
      d="M0 0C6 -9 19 -11 29 0C19 9 7 8 0 0Z"
      transform={`translate(${x} ${y}) rotate(${angle}) scale(${size})`}
      fill={fill}
    />
  );
}

function Jasmine({ x, y, size = 1, turn = 0 }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`}>
      {[0, 72, 144, 216, 288].map((a) => (
        <path
          key={a}
          d="M0 0C-11 -7 -9 -23 0 -27C9 -23 11 -7 0 0Z"
          transform={`rotate(${a})`}
          fill="var(--kartu)"
          stroke="var(--aksen)"
          strokeWidth="1.1"
        />
      ))}
      <circle r="4" fill="var(--aksen)" />
    </g>
  );
}

/** Rangkaian melati untuk sudut kiri atas. Sudut lain tinggal dicerminkan. */
export function SudutMelati({ className }) {
  const soft = "var(--aksen2)";
  const deep = "var(--aksen)";
  return (
    <svg viewBox="0 0 220 220" className={className} aria-hidden="true">
      <g fill="none" stroke={deep} strokeWidth="1.3" strokeLinecap="round">
        <path d="M-6 58C48 50 112 40 196 12" />
        <path d="M58 -6C50 48 40 112 12 196" />
        <path d="M20 20C62 58 92 74 128 82" />
      </g>
      <Leaf x={196} y={12} angle={-20} size={0.8} fill={deep} />
      <Leaf x={168} y={22} angle={-62} size={0.9} fill={soft} />
      <Leaf x={160} y={25} angle={28} size={0.9} fill={deep} />
      <Leaf x={134} y={33} angle={-58} fill={deep} />
      <Leaf x={122} y={37} angle={36} size={1.1} fill={soft} />
      <Leaf x={12} y={196} angle={108} size={0.8} fill={deep} />
      <Leaf x={22} y={168} angle={152} size={0.9} fill={soft} />
      <Leaf x={25} y={160} angle={62} size={0.9} fill={deep} />
      <Leaf x={33} y={134} angle={148} fill={deep} />
      <Leaf x={37} y={122} angle={54} size={1.1} fill={soft} />
      <Leaf x={128} y={82} angle={14} size={0.9} fill={deep} />
      <Leaf x={104} y={76} angle={68} size={0.9} fill={soft} />
      <Leaf x={96} y={72} angle={-24} size={0.9} fill={soft} />
      <Jasmine x={48} y={48} size={1.25} turn={12} />
      <Jasmine x={92} y={34} size={0.85} turn={40} />
      <Jasmine x={34} y={92} size={0.85} turn={-20} />
      <Jasmine x={82} y={84} size={0.6} turn={5} />
    </svg>
  );
}

export function GarisMelati({ className }) {
  return (
    <svg viewBox="0 0 200 40" className={className} aria-hidden="true">
      <path d="M10 20H72M128 20H190" stroke="var(--aksen)" strokeWidth="1" />
      <Leaf x={78} y={20} angle={180} size={0.6} fill="var(--aksen2)" />
      <Leaf x={122} y={20} angle={0} size={0.6} fill="var(--aksen2)" />
      <Jasmine x={100} y={20} size={0.62} />
    </svg>
  );
}

/** Matahari terbenam di balik garis cakrawala. */
export function MatahariSenja({ className }) {
  return (
    <svg viewBox="0 64 400 216" className={className} aria-hidden="true">
      <path d="M80 190A120 120 0 0 1 320 190Z" fill="var(--aksen2)" />
      <path d="M125 190A75 75 0 0 1 275 190Z" fill="var(--aksen)" />
      {[208, 226, 248, 274].map((y, i) => (
        <path
          key={y}
          d={`M${40 + i * 26} ${y}H${360 - i * 26}`}
          stroke="var(--aksen)"
          strokeWidth={5 - i}
          strokeLinecap="round"
        />
      ))}
      <path d="M0 190H400" stroke="var(--teks)" strokeWidth="1.5" />
    </svg>
  );
}

export function GarisSenja({ className }) {
  return (
    <svg viewBox="0 0 200 40" className={className} aria-hidden="true">
      <path d="M0 28H200" stroke="var(--teks)" strokeWidth="1.2" />
      <path d="M84 28A16 16 0 0 1 116 28Z" fill="var(--aksen)" />
    </svg>
  );
}

/** Motif kawung: empat bulatan lonjong yang bertemu di tengah. */
export function PolaKawung({ className }) {
  const id = useId();
  return (
    <svg className={className} aria-hidden="true" width="100%" height="100%">
      <defs>
        <pattern id={id} width="44" height="44" patternUnits="userSpaceOnUse">
          {[45, 135, 225, 315].map((a) => (
            <g key={a} transform={`translate(22 22) rotate(${a})`}>
              <ellipse
                cx="0"
                cy="-15"
                rx="7.5"
                ry="13"
                fill="none"
                stroke="var(--aksen)"
                strokeWidth="1.3"
              />
              <path d="M0 -20V-10" stroke="var(--aksen)" strokeWidth="1.3" strokeLinecap="round" />
            </g>
          ))}
          <circle cx="22" cy="22" r="1.6" fill="var(--aksen)" />
          <circle cx="0" cy="0" r="1.6" fill="var(--aksen)" />
          <circle cx="44" cy="0" r="1.6" fill="var(--aksen)" />
          <circle cx="0" cy="44" r="1.6" fill="var(--aksen)" />
          <circle cx="44" cy="44" r="1.6" fill="var(--aksen)" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

export function GarisKawung({ className }) {
  return (
    <svg viewBox="0 0 200 40" className={className} aria-hidden="true">
      <path d="M6 20H74M126 20H194" stroke="var(--aksen)" strokeWidth="1.2" />
      {[45, 135, 225, 315].map((a) => (
        <ellipse
          key={a}
          cx="0"
          cy="-10"
          rx="5"
          ry="9"
          transform={`translate(100 20) rotate(${a})`}
          fill="none"
          stroke="var(--aksen)"
          strokeWidth="1.4"
        />
      ))}
    </svg>
  );
}
