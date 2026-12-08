import { useCallback, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import {
  getAuthConfirmationRedirectUrl,
  supabase,
} from "@/lib/supabase";

export function useSupabaseAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    let receivedAuthEvent = false;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      receivedAuthEvent = true;
      if (!mounted) return;
      setUser(session?.user ?? null);
      setIsLoading(false);
    });

    void supabase.auth.getSession()
      .then(({ data, error }) => {
        if (!mounted || receivedAuthEvent) return;
        setUser(error ? null : data.session?.user ?? null);
        setIsLoading(false);
      })
      .catch(() => {
        if (!mounted || receivedAuthEvent) return;
        setUser(null);
        setIsLoading(false);
      });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signUp = useCallback(async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: getAuthConfirmationRedirectUrl() },
    });
    if (error) throw error;
    return { user: data.user, hasSession: Boolean(data.session) };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) throw error;
    return data.user;
  }, []);

  const signOut = useCallback(async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  }, []);

  return { user, isLoading, signUp, signIn, signOut };
}
