import { notFound } from "next/navigation";
import { PortalPage } from "@/components/features/portal-page";
import { PORTAL_SECTIONS } from "@/constants/routes";

export const instant = false;

export default async function Page({ params }: PageProps<"/seller/[section]">) {
  const { section } = await params;
  if (!PORTAL_SECTIONS.seller.includes(section)) notFound();
  return <PortalPage portal="seller" section={section} />;
}
