"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ROUTES } from "@/constants/routes";
import { dashboardPath, dashboardSectionPath, type DashboardPortal } from "@/constants/routes";
import { useAuth } from "@/hooks/use-auth";
import { authService } from "@/services/auth.service";
import type { UserProfile } from "@/types/auth";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { FlowerIcon } from "@/components/ui/icons";
import { PasswordResetForm } from "@/components/features/password-management";

type MenuItem = { label: string; section: string; icon: string };
type MenuGroup = { label: string; items: MenuItem[] };

const menus: Record<DashboardPortal, MenuGroup[]> = {
  admin: [
    { label: "MARKETPLACE", items: [{ label: "Overview", section: "overview", icon: "grid" }, { label: "Products", section: "products", icon: "box" }, { label: "Categories", section: "categories", icon: "leaf" }] },
    { label: "MANAGEMENT", items: [{ label: "Sellers", section: "sellers", icon: "users" }, { label: "Buyers", section: "buyers", icon: "user" }] },
  ],
  seller: [
    { label: "FARM", items: [{ label: "Overview", section: "overview", icon: "grid" }, { label: "Products", section: "products", icon: "box" }, { label: "Harvests", section: "harvests", icon: "leaf" }] },
    { label: "FULFILMENT", items: [{ label: "Orders", section: "orders", icon: "receipt" }, { label: "Deliverers", section: "deliverers", icon: "truck" }, { label: "Sales", section: "sales", icon: "chart" }] },
    { label: "SHOP AS A BUYER", items: [{ label: "Browse produce", section: "shop", icon: "store" }, { label: "Cart", section: "cart", icon: "basket" }, { label: "Purchases", section: "purchases", icon: "receipt" }] },
  ],
  buyer: [
    { label: "SHOP", items: [{ label: "Overview", section: "overview", icon: "grid" }, { label: "Browse produce", section: "browse", icon: "store" }, { label: "Cart", section: "cart", icon: "basket" }] },
    { label: "YOUR ACCOUNT", items: [{ label: "Orders", section: "orders", icon: "receipt" }] },
  ],
  deliverer: [
    { label: "DELIVERY", items: [{ label: "Overview", section: "overview", icon: "grid" }, { label: "My deliveries", section: "deliveries", icon: "truck" }] },
    { label: "SHOP AS A BUYER", items: [{ label: "Browse produce", section: "shop", icon: "store" }, { label: "Cart", section: "cart", icon: "basket" }, { label: "Purchases", section: "purchases", icon: "receipt" }] },
  ],
};

export function DashboardShell({
  portal,
  section,
  profile,
  onLogout,
  isLoggingOut,
  logoutError,
  children,
}: {
  portal: string;
  section: string;
  profile: UserProfile;
  onLogout: () => void;
  isLoggingOut: boolean;
  logoutError: string;
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [dropdownError, setDropdownError] = useState("");

  return (
    <div className={`dashboard-app${collapsed ? " dashboard-app-collapsed" : ""}`}>
      <header className="dashboard-topbar">
        <Link className="dashboard-brand" href={ROUTES.home}>
          <span className="dashboard-brand-mark" aria-hidden="true"><FlowerIcon /></span>
          <span>harvest<span className="brand-amp">&amp;</span>home</span>
        </Link>
        <div className="dashboard-topbar-actions">
          <ThemeToggle />
          <div className="dashboard-user-menu">
            <button
              type="button"
              className="dashboard-user-trigger"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
            >
              <span className="dashboard-avatar">{initials(profile)}</span>
              <span className="dashboard-user-name">{displayName(profile)}</span>
              <span aria-hidden="true">⌄</span>
            </button>
            {menuOpen && (
              <div className="dashboard-user-dropdown">
                <div className="dashboard-dropdown-identity">
                  <strong>{displayName(profile)}</strong>
                  <span>{profile.email}</span>
                </div>
                {profile.role !== portalRole(portal) && (
                  <Link href={dashboardPath(profile.role)} onClick={() => setMenuOpen(false)}>
                    <MenuIcon name="grid" /> My dashboard
                  </Link>
                )}
                <button type="button" onClick={() => { setProfileOpen(true); setMenuOpen(false); }}>
                  <MenuIcon name="user" /> Profile
                </button>
                <button type="button" disabled={isLoggingOut} onClick={onLogout}>
                  <MenuIcon name="logout" /> {isLoggingOut ? "Signing out…" : "Log out"}
                </button>
                {dropdownError && <p role="alert">{dropdownError}</p>}
              </div>
            )}
          </div>
        </div>
      </header>

      <aside className="dashboard-sidebar" aria-label="Dashboard navigation">
        <button
          type="button"
          className="dashboard-sidebar-toggle"
          onClick={() => setCollapsed((value) => !value)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!collapsed}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          <span aria-hidden="true">{collapsed ? "›" : "‹"}</span>
          {!collapsed && <span>Collapse menu</span>}
        </button>
        <nav>
          {menus[portal as DashboardPortal]?.map((group) => (
            <div className="dashboard-menu-group" key={group.label}>
              {!collapsed && <p>{group.label}</p>}
              {group.items.map((item) => (
                <Link
                  className={`dashboard-menu-item${section === item.section ? " dashboard-menu-active" : ""}`}
                  href={dashboardSectionPath(portal as DashboardPortal, item.section)}
                  key={item.label}
                  title={collapsed ? item.label : undefined}
                  aria-current={section === item.section ? "page" : undefined}
                >
                  <MenuIcon name={item.icon} />
                  {!collapsed && <span>{item.label}</span>}
                </Link>
              ))}
            </div>
          ))}
        </nav>
        <Link className="dashboard-marketplace-link" href={ROUTES.browse} title={collapsed ? "Go to marketplace" : undefined}>
          <MenuIcon name="store" />
          {!collapsed && <span>Go to marketplace</span>}
        </Link>
      </aside>

      <main className="dashboard-main">
        {logoutError && <p className="portal-logout-error dashboard-logout-error" role="alert">{logoutError}</p>}
        {children}
      </main>

      {profileOpen && (
        <ProfileDialog
          profile={profile}
          onClose={() => setProfileOpen(false)}
          onSaved={() => { setProfileOpen(false); setDropdownError(""); }}
          onError={setDropdownError}
        />
      )}
    </div>
  );
}

function ProfileDialog({
  profile,
  onClose,
  onSaved,
  onError,
}: {
  profile: UserProfile;
  onClose: () => void;
  onSaved: () => void;
  onError: (message: string) => void;
}) {
  const { setProfile } = useAuth();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      const updated = await authService.updateProfile({
        first_name: String(form.get("first_name")),
        last_name: String(form.get("last_name")),
        phone: String(form.get("phone")),
        email: String(form.get("email")),
      });
      setProfile(updated);
      onSaved();
    } catch (cause) {
      const message = cause instanceof Error ? cause.message : "Profile could not be updated.";
      setError(message);
      onError(message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="dashboard-modal-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="dashboard-modal" role="dialog" aria-modal="true" aria-labelledby="profile-title">
        <div className="dashboard-modal-heading">
          <div><p className="eyebrow">Account</p><h2 id="profile-title">Your profile</h2></div>
          <button type="button" className="dashboard-modal-close" onClick={onClose} aria-label="Close profile">×</button>
        </div>
        <form className="dashboard-form" onSubmit={(event) => void save(event)}>
          <label>First name<Input name="first_name" defaultValue={profile.first_name ?? ""} required /></label>
          <label>Last name<Input name="last_name" defaultValue={profile.last_name ?? ""} required /></label>
          <label>Email<Input name="email" type="email" defaultValue={profile.email} required /></label>
          <label>Phone<Input name="phone" defaultValue={profile.phone ?? ""} /></label>
          {error && <p className="dashboard-status dashboard-error" role="alert">{error}</p>}
          <div className="dashboard-modal-actions">
            <Button type="button" variant="outline" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save changes"}</Button>
          </div>
        </form>
        <section className="profile-password-section" aria-labelledby="profile-password-title">
          <h3 id="profile-password-title">Change password</h3>
          <PasswordResetForm target={{ mode: "self" }} />
        </section>
      </section>
    </div>
  );
}

function displayName(profile: UserProfile) {
  return [profile.first_name, profile.last_name].filter(Boolean).join(" ") || profile.email;
}

function initials(profile: UserProfile) {
  const value = displayName(profile);
  return value.split(/[\s@.]+/).filter(Boolean).slice(0, 2).map((part) => part[0].toUpperCase()).join("");
}

function MenuIcon({ name }: { name: string }) {
  const paths: Record<string, React.ReactNode> = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
    box: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 8 9 5 9-5M3 8v9l9 5 9-5V8M12 13v9" /></>,
    basket: <><path d="m4 10 2 10h12l2-10H4Z" /><path d="m8 10 4-7 4 7M9 14v3m6-3v3" /></>,
    users: <><circle cx="9" cy="8" r="3" /><path d="M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 5v1" /></>,
    user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
    leaf: <><path d="M20 4C10 4 4 9 4 17c0 2 1 3 3 3 8 0 13-6 13-16Z" /><path d="M4 20 15 9" /></>,
    receipt: <><path d="M5 3h14v18l-3-2-4 2-4-2-3 2V3Z" /><path d="M9 8h6M9 12h6M9 16h3" /></>,
    truck: <><path d="M3 6h12v11H3zM15 10h4l3 4v3h-7" /><circle cx="7" cy="19" r="2" /><circle cx="18" cy="19" r="2" /></>,
    chart: <><path d="M4 20h17M6 17v-5m5 5V5m5 12V9m5 8v-8" /></>,
    store: <><path d="M3 10v10h18V10M2 4h20l-2 6H4L2 4Z" /><path d="M8 20v-6h8v6" /></>,
    logout: <><path d="M10 17l5-5-5-5m5 5H3" /><path d="M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7" /></>,
  };
  return <svg className="dashboard-menu-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name] ?? paths.grid}</svg>;
}

function portalRole(portal: string) {
  switch (portal) {
    case "admin": return "ADMIN";
    case "seller": return "SELLER";
    case "buyer": return "BUYER";
    case "deliverer": return "DELIVERER";
    default: return "";
  }
}
