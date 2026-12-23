"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { setFavorite } from "@/actions/toko";
import { useFeedback } from "@/components/Feedback";
import { callAction } from "@/lib/panggil";

export function useFavorites(viewer, initialIds) {
  const { toast } = useFeedback();
  const router = useRouter();
  const [ids, setIds] = useState(() => new Set(initialIds));

  const toggleFavorite = async (id) => {
    if (!viewer) {
      const here = window.location.pathname + window.location.search;
      router.push(`/login?next=${encodeURIComponent(here)}`);
      return;
    }
    if (viewer.isAdmin) {
      toast("Simpan template hanya untuk akun pembeli.", "gagal");
      return;
    }
    const wanted = !ids.has(id);
    const apply = (add) =>
      setIds((prev) => {
        const next = new Set(prev);
        if (add) next.add(id);
        else next.delete(id);
        return next;
      });

    apply(wanted);
    const { error } = await callAction(setFavorite, id, wanted);
    if (error) {
      apply(!wanted);
      toast(error, "gagal");
    }
  };

  return { favoriteIds: ids, toggleFavorite };
}
