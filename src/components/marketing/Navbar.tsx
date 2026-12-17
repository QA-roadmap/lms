import { auth } from "@/auth";
import { SiteHeader } from "@/components/site/SiteHeader";

/** `overlay`: the page's first section sits under the fixed header (heroes) */
export async function Navbar({ overlay = false }: { overlay?: boolean } = {}) {
  const session = await auth();
  return <SiteHeader isAuthenticated={!!session} overlay={overlay} />;
}
