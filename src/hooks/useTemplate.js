import { useCallback, useEffect, useState } from "react";
import { supabase } from "../lib/supabaseClient";

export function useTemplate(id) {
  const [state, setState] = useState({ template: null, loading: true, error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    setState({ template: null, loading: true, error: null });
    supabase
      .from("templates")
      .select("*")
      .eq("id", id)
      .maybeSingle()
      .then(({ data, error }) => {
        // 22P02: format ID tidak cocok, artinya template memang tidak ada.
        const realError = error?.code === "22P02" ? null : error;
        if (active) setState({ template: data, loading: false, error: realError });
      });
    return () => {
      active = false;
    };
  }, [id, attempt]);

  const reload = useCallback(() => setAttempt((n) => n + 1), []);
  return { ...state, reload };
}
