import Link from "next/link";
import { FlowerIcon } from "@/components/ui/icons";
import { ROUTES } from "@/constants/routes";

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <Link className="brand footer-brand" href={ROUTES.home}>
          <span className="brand-mark" aria-hidden="true"><FlowerIcon /></span>
          <span>harvest<span className="brand-amp">&</span>home</span>
        </Link>
        <p>Good food, grown close.</p>
        <div className="footer-links">
          <Link href={ROUTES.about}>Our story</Link>
          <Link href={ROUTES.browse}>Browse</Link>
          <Link href={ROUTES.contact}>Contact</Link>
          <Link href={ROUTES.join}>Join us</Link>
        </div>
        <span className="footer-copyright">© Harvest & Home  <span className=""> by <a href="https://akimana.andasy.dev/" target="_blank" rel="noopener noreferrer" className="footer-copyright-link text-priamry font-bold">AKIMANA .</a></span></span> 
      </div>
    </footer>
  );
}
