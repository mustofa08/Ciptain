"use client";
import { useRouter } from "next/navigation";
import { submitRsvp } from "@/actions/undangan";
import { callAction } from "@/lib/panggil";
import Undangan from "./Undangan";

export default function UndanganTamu({ code, ...props }) {
  const router = useRouter();
  const send = async (form) => {
    const result = await callAction(submitRsvp, code, form);
    // Ucapan yang baru dikirim langsung muncul di daftar.
    if (!result.error) router.refresh();
    return result;
  };
  return <Undangan {...props} onRsvp={code ? send : null} />;
}
