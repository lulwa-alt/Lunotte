import { useCallback, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";

export function useSupabaseAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    let receivedAuthEvent = false;
    let unsubscribe: (() => void) | undefined;

    void import("@/lib/supabase")
      .then(({ supabase }) => {
        if (!mounted) return;

        const {
          data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
          receivedAuthEvent = true;
          if (!mounted) return;
          setError("");
          setUser(session?.user ?? null);
          setIsLoading(false);
        });
        unsubscribe = () => subscription.unsubscribe();

        return supabase.auth.getSession().then(({ data, error: sessionError }) => {
          if (!mounted || receivedAuthEvent) return;
          if (sessionError) {
            setError(sessionError.message);
            setUser(null);
          } else {
            setError("");
            setUser(data.session?.user ?? null);
          }
          setIsLoading(false);
        });
      })
      .catch((authError: unknown) => {
        if (!mounted || receivedAuthEvent) return;
        setError(
          authError instanceof Error
            ? authError.message
            : "Supabase authentication could not be initialized.",
        );
        setUser(null);
        setIsLoading(false);
      });

    return () => {
      mounted = false;
      unsubscribe?.();
    };
  }, []);

  const signUp = useCallback(async (email: string, password: string) => {
    const { getAuthConfirmationRedirectUrl, supabase } = await import(
      "@/lib/supabase"
    );
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: getAuthConfirmationRedirectUrl() },
    });
    if (error) throw error;
    return { user: data.user, hasSession: Boolean(data.session) };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const { supabase } = await import("@/lib/supabase");
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
    return data.user;
  }, []);

  const signOut = useCallback(async () => {
    const { supabase } = await import("@/lib/supabase");
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }, []);

  return { user, isLoading, error, signUp, signIn, signOut };
}
