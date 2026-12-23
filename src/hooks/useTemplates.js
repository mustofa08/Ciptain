import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { fetchAll } from "../lib/db";

export function useTemplates() {
  const [state, setState] = useState({ templates: [], loading: true, error: null });

  const reload = useCallback(async () => {
    setState((prev) => ({ ...prev, loading: true, error: null }));
    try {
      const templates = await fetchAll(() =>
        supabase
          .from("templates")
          .select("*")
          .order("created_at", { ascending: false })
          .order("id"),
      );
      setState({ templates, loading: false, error: null });
    } catch (error) {
      setState({ templates: [], loading: false, error });
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return { ...state, reload };
}
