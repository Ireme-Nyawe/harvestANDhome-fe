"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRightIcon } from "@/components/ui/icons";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { useAuth } from "@/hooks/use-auth";
import { useRequireRole } from "@/hooks/use-require-role";
import { dashboardPath, ROUTES } from "@/constants/routes";
import { type UserRole } from "@/constants/roles";

const portalRoles: Record<string, UserRole | null> = {
  admin: "ADMIN",
  seller: "SELLER",
  buyer: null,
  deliverer: "DELIVERER",
};

const portalLabels: Record<string, string> = {
  admin: "Admin",
  seller: "Seller",
  buyer: "Buyer",
  deliverer: "Deliverer",
};

export function PortalPage({ portal }: { portal: string }) {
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
    return <main className="portal-message" role="status">Loading your dashboard…</main>;
  }
  if (!profile) return <main className="portal-message" role="status">Taking you to sign in…</main>;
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
    <>
      <SiteHeader />
      <main className="portal-message">
        <p className="eyebrow">Your {portalLabels[portal]} space</p>
        <h1>Welcome, {profile.first_name || profile.email}.</h1>
        <p>Your account is connected. The {portalLabels[portal].toLowerCase()} tools will appear here as the marketplace integrations are added.</p>
        {logoutError && <p className="portal-logout-error" role="alert">{logoutError}</p>}
        <div className="portal-actions">
          <Link className="button button-outline" href={ROUTES.home}>Back to the marketplace</Link>
          <Button type="button" onClick={handleLogout} disabled={isLoggingOut}>
            {isLoggingOut ? "Logging out…" : "Log out"}
          </Button>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
