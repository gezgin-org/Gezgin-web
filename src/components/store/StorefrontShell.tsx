import type { ReactNode } from "react";
import { CartDrawer } from "@/components/store/CartDrawer";
import { CartFlyOverlay } from "@/components/store/CartFlyOverlay";
import { Footer } from "@/components/store/Footer";
import { Navbar } from "@/components/store/Navbar";
import { QuickOrderModal } from "@/components/store/QuickOrderModal";
import { SearchModal } from "@/components/store/SearchModal";
import { fetchSiteContent } from "@/lib/data";

export async function StorefrontShell({ children }: { children: ReactNode }) {
  const siteContent = await fetchSiteContent();

  return (
    <div className="flex min-h-screen flex-col bg-ivory-100 text-ink-900">
      <Navbar announcement={siteContent.contact.announcementText} />
      <main className="flex-1">{children}</main>
      <Footer contact={siteContent.contact} />
      <CartDrawer contact={siteContent.contact} charity={siteContent.charity} />
      <QuickOrderModal contact={siteContent.contact} />
      <SearchModal currency={siteContent.contact.currencySymbol} />
      <CartFlyOverlay />
    </div>
  );
}
