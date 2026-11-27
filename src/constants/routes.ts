import type { UserRole } from "@/constants/roles";

export const ROUTES = {
  home: "/home",
  about: "/about",
  browse: "/browse",
  cart: "/cart",
  contact: "/contact",
  join: "/join",
  admin: "/admin",
  seller: "/seller",
  buyer: "/buyer",
  deliverer: "/deliverer",
  dashboard: "/dashboard",
} as const;

export type DashboardPortal = "admin" | "seller" | "buyer" | "deliverer";

export const PORTAL_SECTIONS: Record<DashboardPortal, readonly string[]> = {
  admin: ["overview", "products", "categories", "sellers", "buyers"],
  seller: ["overview", "products", "harvests", "orders", "deliverers", "sales", "shop", "cart", "purchases"],
  buyer: ["overview", "browse", "cart", "orders"],
  deliverer: ["overview", "deliveries", "shop", "cart", "purchases"],
};

export function dashboardSectionPath(portal: DashboardPortal, section: string): string {
  const base = ROUTES[portal];
  return section === "overview" ? base : `${base}/${section}`;
}

export function dashboardPath(role: UserRole): string {
  switch (role) {
    case "ADMIN": return ROUTES.admin;
    case "SELLER": return ROUTES.seller;
    case "BUYER": return ROUTES.buyer;
    case "DELIVERER": return ROUTES.deliverer;
    default: return ROUTES.dashboard;
  }
}
