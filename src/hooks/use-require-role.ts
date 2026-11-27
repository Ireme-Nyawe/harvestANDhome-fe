"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import type { UserRole } from "@/constants/roles";

export function useRequireRole(allowedRoles: readonly UserRole[] | null) {
  const router = useRouter();
  const { profile, isLoading } = useAuth();
  const isAllowed = Boolean(
    profile && (!allowedRoles || allowedRoles.includes(profile.role)),
  );

  useEffect(() => {
    if (!isLoading && !profile) router.replace("/join");
  }, [isLoading, profile, router]);

  return { profile, isLoading, isAllowed };
}
