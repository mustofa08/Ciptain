"use client";
import { cancelOrder } from "@/actions/undangan";
import { useFeedback } from "@/components/Feedback";
import { callAction } from "@/lib/panggil";

export default function BatalkanPesanan({ id }) {
  const { toast, confirm } = useFeedback();
  const cancel = async () => {
    const agreed = await confirm({
      title: "Batalkan pesanan ini?",
      text: "Undanganmu kembali menjadi draf dan kamu bisa memilih paket lain. Jangan batalkan kalau kamu sudah membayar.",
      action: "Batalkan pesanan",
      danger: true,
    });
    if (!agreed) return;
    const { error } = await callAction(cancelOrder, id);
    toast(error || "Pesanan dibatalkan.", error ? "gagal" : "sukses");
  };
  return (
    <button type="button" onClick={cancel} className="btn btn-garis mt-3 w-full">
      Batalkan atau ganti paket
    </button>
  );
}
