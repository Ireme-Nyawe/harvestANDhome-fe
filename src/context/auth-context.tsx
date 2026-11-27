"use client";

import { createContext, useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { authService } from "@/services/auth.service";
import { type UserProfile } from "@/types/auth";

export type AuthContextValue = {
  profile: UserProfile | null;
  isLoading: boolean;
  error: string | null;
  signIn: (credentials: { email: string; password: string }) => Promise<UserProfile>;
  signOut: () => Promise<void>;
  setProfile: (profile: UserProfile | null) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    authService.me()
      .then((user) => {
        if (active) setProfile(user);
      })
      .catch((cause: unknown) => {
        if (!active) return;
        if (cause instanceof Error && "status" in cause && cause.status === 401) {
          setProfile(null);
          return;
        }
        setError(cause instanceof Error ? cause.message : "Could not load your account.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const handleExpiredSession = () => {
      setProfile(null);
      router.replace("/join");
    };
    window.addEventListener("auth:session-expired", handleExpiredSession);
    return () => window.removeEventListener("auth:session-expired", handleExpiredSession);
  }, [router]);

  const signIn = useCallback(async (credentials: { email: string; password: string }) => {
    await authService.login(credentials);
    const user = await authService.me();
    setProfile(user);
    setError(null);
    return user;
  }, []);

  const signOut = useCallback(async () => {
    await authService.logout();
    setProfile(null);
    setError(null);
  }, []);

  const value = useMemo(() => ({
    profile, isLoading, error, signIn, signOut, setProfile,
  }), [profile, isLoading, error, signIn, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export { AuthContext };
