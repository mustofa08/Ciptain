"use client";
import { Trash2 } from "lucide-react";
import { deleteInvitation } from "@/actions/undangan";
import { useFeedback } from "@/components/Feedback";
import { callAction } from "@/lib/panggil";

export default function HapusUndangan({ id, name, status }) {
  const { toast, confirm } = useFeedback();
  const remove = async () => {
    const agreed = await confirm({
      title: `Hapus undangan ${name}?`,
      text: `Isi, foto, daftar tamu, dan ucapannya terhapus permanen.${
        status === "Aktif" ? " Link yang sudah dikirim ke tamu tidak bisa dibuka lagi." : ""
      }${status === "Menunggu bayar" ? " Pesanannya ikut dibatalkan." : ""}`,
      action: "Hapus undangan",
      danger: true,
    });
    if (!agreed) return;
    const { error } = await callAction(deleteInvitation, id);
    toast(error || "Undangan dihapus.", error ? "gagal" : "sukses");
  };
  return (
    <button
      type="button"
      onClick={remove}
      aria-label={`Hapus undangan ${name}`}
      className="btn-ikon ml-auto text-red-600"
    >
      <Trash2 size={18} />
    </button>
  );
}
