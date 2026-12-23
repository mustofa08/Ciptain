import React, { useCallback, useEffect, useMemo, useState } from "react";
import { supabase } from "../lib/supabaseClient";
import { AuthContext } from "../hooks/useAuth";

const NO_PROFILE = { userId: null, data: null, error: null };

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [sessionReady, setSessionReady] = useState(false);
  const [profileState, setProfileState] = useState(NO_PROFILE);
  const [attempt, setAttempt] = useState(0);
  const userId = user?.id ?? null;

  // Supabase langsung mengirim sesi awal (INITIAL_SESSION) ke listener ini.
  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      setSessionReady(true);
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!userId) {
      setProfileState(NO_PROFILE);
      return;
    }
    let active = true;
    supabase
      .from("profiles")
      .select("*")
      .eq("id", userId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (active) setProfileState({ userId, data, error });
      });
    return () => {
      active = false;
    };
  }, [userId, attempt]);

  const reloadProfile = useCallback(() => {
    setProfileState(NO_PROFILE);
    setAttempt((n) => n + 1);
  }, []);

  const updateProfile = useCallback((changes) => {
    setProfileState((prev) => ({ ...prev, data: { ...prev.data, ...changes } }));
  }, []);

  const logout = useCallback(async () => {
    const { error } = await supabase.auth.signOut();
    // Kalau server tidak terjangkau, tetap keluar dari perangkat ini.
    if (error) await supabase.auth.signOut({ scope: "local" });
  }, []);

  const value = useMemo(() => {
    const current = profileState.userId === userId ? profileState : NO_PROFILE;
    return {
      user,
      profile: current.data,
      profileError: current.error,
      isAdmin: current.data?.role === "admin",
      loading: !sessionReady || (!!userId && current.userId === null),
      reloadProfile,
      updateProfile,
      logout,
    };
  }, [user, userId, sessionReady, profileState, reloadProfile, updateProfile, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
