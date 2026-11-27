"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRightIcon } from "@/components/ui/icons";
import { useRouter } from "next/navigation";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { useAuth } from "@/hooks/use-auth";
import { useRequireRole } from "@/hooks/use-require-role";
import { dashboardPath } from "@/constants/routes";
import { type UserRole } from "@/constants/roles";
import { AdminPortal, BuyerPortal, DelivererPortal, SellerPortal } from "@/components/features/role-portals";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import { LoadingSpinner } from "@/components/ui/loading-spinner";

const portalRoles: Record<string, UserRole | null> = {
  admin: "ADMIN",
  seller: "SELLER",
  buyer: null,
  deliverer: "DELIVERER",
};

export function PortalPage({ portal, section = "overview" }: { portal: string; section?: string }) {
  const router = useRouter();
  const requiredRole = portalRoles[portal];
  const { profile, isLoading, isAllowed } = useRequireRole(requiredRole ? [requiredRole] : null);
  const { signOut } = useAuth();
  const [logoutError, setLogoutError] = useState("");
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  async function handleLogout() {
    setLogoutError("");
    setIsLoggingOut(true);
    try {
      await signOut();
      router.replace("/join");
    } catch (cause) {
      setLogoutError(cause instanceof Error ? cause.message : "Could not log out. Please try again.");
      setIsLoggingOut(false);
    }
  }

  useEffect(() => {
    if (isLoading) return;
    if (!profile) {
      router.replace("/join");
    } else if (portal === "dashboard") {
      router.replace(dashboardPath(profile.role));
    }
  }, [isLoading, portal, profile, router]);

  if (isLoading || (profile && portal === "dashboard")) {
    return <main className="portal-message"><LoadingSpinner label="Loading your dashboard" /></main>;
  }
  if (!profile) return <main className="portal-message"><LoadingSpinner label="Taking you to sign in" /></main>;
  if (!isAllowed) {
    return (
      <>
        <SiteHeader />
        <main className="portal-message">
          <p className="eyebrow">This area isn’t available for your account</p>
          <h1>Let’s get you to the right place.</h1>
          <p>You’re signed in as {profile.role.toLowerCase()}. Your account doesn’t have access to the {portal} portal.</p>
          <Link className="button button-primary" href={dashboardPath(profile.role)}>Go to my dashboard <ArrowRightIcon /></Link>
        </main>
        <SiteFooter />
      </>
    );
  }

  return (
    <DashboardShell
      portal={portal}
      section={section}
      profile={profile}
      onLogout={() => void handleLogout()}
      isLoggingOut={isLoggingOut}
      logoutError={logoutError}
    >
      {portal === "admin" && <AdminPortal section={section} />}
      {portal === "seller" && <SellerPortal section={section} />}
      {portal === "buyer" && <BuyerPortal section={section} />}
      {portal === "deliverer" && <DelivererPortal section={section} />}
    </DashboardShell>
  );
}
