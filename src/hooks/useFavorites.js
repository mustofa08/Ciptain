import { useCallback, useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";
import { run } from "../lib/db";
import { useAuth } from "./useAuth";
import { useFeedback } from "./useFeedback";

export function useFavorites() {
  const { user, isAdmin } = useAuth();
  const { toast } = useFeedback();
  const navigate = useNavigate();
  const location = useLocation();
  const [ids, setIds] = useState(() => new Set());
  const userId = user?.id;

  useEffect(() => {
    let active = true;
    if (!userId) {
      setIds(new Set());
      return;
    }
    supabase
      .from("favorites")
      .select("template_id")
      .eq("user_id", userId)
      .then(({ data }) => {
        if (active) setIds(new Set((data || []).map((f) => f.template_id)));
      });
    return () => {
      active = false;
    };
  }, [userId]);

  const toggleFavorite = useCallback(
    async (template) => {
      if (!userId) {
        navigate("/login", { state: { from: location.pathname + location.search } });
        return;
      }
      if (isAdmin) {
        toast("Favorit hanya untuk akun pembeli.", "gagal");
        return;
      }

      const wasFavorite = ids.has(template.id);
      const apply = (add) =>
        setIds((prev) => {
          const next = new Set(prev);
          if (add) next.add(template.id);
          else next.delete(template.id);
          return next;
        });

      apply(!wasFavorite);
      try {
        if (wasFavorite) {
          await run(
            supabase
              .from("favorites")
              .delete()
              .eq("user_id", userId)
              .eq("template_id", template.id),
          );
        } else {
          await run(
            supabase.from("favorites").insert([
              {
                user_id: userId,
                template_id: template.id,
                name: template.name,
                category: template.category,
                subcategory: template.subcategory,
                price: template.price,
                image: template.image,
              },
            ]),
          );
        }
      } catch {
        apply(wasFavorite);
        toast("Favorit gagal disimpan. Coba lagi.", "gagal");
      }
    },
    [ids, userId, isAdmin, navigate, location, toast],
  );

  return { favoriteIds: ids, toggleFavorite };
}
