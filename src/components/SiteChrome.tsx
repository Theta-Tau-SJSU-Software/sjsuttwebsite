"use client";

import { usePathname } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

/**
 * Renders the global site chrome (navbar + footer) around page content, EXCEPT
 * inside the internal dashboard (`/applications`), which has its own shell.
 * The command center provides its own navigation, so the marketing-site
 * navbar/footer would be redundant there.
 */
export default function SiteChrome({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const inDashboard =
    pathname === "/applications" || pathname.startsWith("/applications/");

  if (inDashboard) {
    return <>{children}</>;
  }

  return (
    <>
      <Navbar />
      <main style={{ paddingTop: "var(--navbar-height)" }}>{children}</main>
      <Footer />
    </>
  );
}
