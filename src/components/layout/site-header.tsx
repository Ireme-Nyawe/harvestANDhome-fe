"use client";

import Link from "next/link";
import { ArrowRightIcon, FlowerIcon, ShoppingCartIcon } from "@/components/ui/icons";
import { useAuth } from "@/hooks/use-auth";
import { dashboardPath, ROUTES } from "@/constants/routes";
import { useCart } from "@/context/cart-context";
import { usePathname } from "next/navigation";
import { ThemeToggle } from "@/components/layout/theme-toggle";

export function SiteHeader() {
  const { profile, isLoading } = useAuth();
  const { itemCount } = useCart();
  const pathname = usePathname();
  const currentPath = pathname === "/" ? ROUTES.home : pathname;

  return (
    <header className="site-header">
      <div className="header-inner">
        <Link className="brand" href={ROUTES.home} aria-label="Harvest & Home homepage">
          <span className="brand-mark" aria-hidden="true"><FlowerIcon /></span>
          <span>harvest<span className="brand-amp">&</span>home</span>
        </Link>
        <nav className="main-nav" aria-label="Main navigation">
          <Link className={currentPath === ROUTES.home ? "main-nav-active" : undefined} href={ROUTES.home} aria-current={currentPath === ROUTES.home ? "page" : undefined}>Home</Link>
          <Link className={currentPath === ROUTES.about ? "main-nav-active" : undefined} href={ROUTES.about} aria-current={currentPath === ROUTES.about ? "page" : undefined}>About</Link>
          <Link className={currentPath === ROUTES.browse || currentPath.startsWith("/product/") ? "main-nav-active" : undefined} href={ROUTES.browse} aria-current={currentPath === ROUTES.browse || currentPath.startsWith("/product/") ? "page" : undefined}>Browse</Link>
          <Link className={currentPath === ROUTES.contact ? "main-nav-active" : undefined} href={ROUTES.contact} aria-current={currentPath === ROUTES.contact ? "page" : undefined}>Contact</Link>
        </nav>
        <div className="header-action">
          <ThemeToggle variant="storefront" />
          <Link className="header-cart-link" href={ROUTES.cart} aria-label={`Cart with ${itemCount} items`}>
            <ShoppingCartIcon />
            {itemCount > 0 && <span className="header-cart-count">{itemCount}</span>}
          </Link>
          {!isLoading && profile ? (
            <Link href={dashboardPath(profile.role)} className="button button-primary button-small">Dashboard <ArrowRightIcon /></Link>
          ) : (
            <Link href={ROUTES.join} className="button button-primary button-small">Join us <ArrowRightIcon /></Link>
          )}
        </div>
      </div>
    </header>
  );
}
