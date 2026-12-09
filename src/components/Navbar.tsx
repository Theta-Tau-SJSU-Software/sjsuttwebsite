"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import logo from "../../public/images/logo.png";
import { useRouter, usePathname } from "next/navigation";

const NAV_ITEMS = [
  { label: "About", href: "/#about" },
  { label: "Brothers", href: "/brothers" },
  { label: "Rush", href: "/rush" },
  { label: "FAQ", href: "/FAQ" },
  { label: "Careers", href: "/careers" },
  { label: "Sponsorship", href: "/sponsorship" },
];

const Navbar: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [showNav, setShowNav] = useState(true);
  const pathname = usePathname();
  const router = useRouter();

  const closeMenu = () => setMenuOpen(false);

  // close mobile menu on resize ≥ md or on Escape
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) setMenuOpen(false);
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("resize", handleResize);
    window.addEventListener("keydown", handleKey);
    return () => {
      window.removeEventListener("resize", handleResize);
      window.removeEventListener("keydown", handleKey);
    };
  }, []);

  // close the mobile menu after any route change
  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  // track scroll direction
  useEffect(() => {
    let lastY = window.scrollY;
    const handleScroll = () => {
      const y = window.scrollY;
      // show if scrolling up OR near top of page
      setShowNav(y < lastY || y < 50);
      lastY = y;
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleAboutClick = (e: React.MouseEvent) => {
    // Handle navigation ourselves so the Link doesn't navigate a second time.
    e.preventDefault();
    if (pathname === "/") {
      document.getElementById("about")?.scrollIntoView({ behavior: "smooth" });
      window.history.replaceState(null, "", "/#about");
    } else {
      router.push("/#about");
    }
    setMenuOpen(false);
  };

  const isActive = (href: string) => href !== "/#about" && pathname?.startsWith(href);

  const renderLinks = (mobile: boolean) =>
    NAV_ITEMS.map(({ label, href }) => (
      <li key={href}>
        <Link
          href={href}
          scroll={href === "/#about" ? false : undefined}
          onClick={href === "/#about" ? handleAboutClick : closeMenu}
          aria-current={isActive(href) ? "page" : undefined}
          className={`hover:text-[#fecb33] transition-colors ${
            isActive(href) ? "text-[#fecb33]" : ""
          } ${mobile ? "block py-1" : ""}`}
        >
          {label}
        </Link>
      </li>
    ));

  const visible = showNav || menuOpen;

  return (
    <nav
      className={`
        fixed top-0 left-0 w-full z-50
        bg-[#141416] py-4 px-6
        transition-opacity duration-300 ease-in-out
        ${visible ? "opacity-100" : "opacity-0 pointer-events-none"}
      `}
    >
      <div className="max-w-[1100px] h-full mx-auto flex justify-between items-center">
        {/* Logo */}
        <Link href="/" className="flex items-center" aria-label="Theta Tau home">
          <Image src={logo} alt="" width={30} height={30} className="mr-2" priority />
          <div className="inline-flex flex-col font-semibold">
            <span className="text-white">THETA TAU</span>
            <span className="text-[#fecb33] text-[10px]">Omega Epsilon</span>
          </div>
        </Link>

        {/* Desktop menu */}
        <ul className="hidden md:flex items-center space-x-6 text-white">
          {renderLinks(false)}
          <li className="relative group">
            <span
              aria-disabled="true"
              className="inline-block px-4 py-2 bg-[#e2e8f0] text-[#94a3b8] rounded-full cursor-not-allowed select-none"
            >
              Apply
            </span>
            <span className="absolute top-full left-1/2 -translate-x-1/2 mt-2 p-2 rounded-md text-xs text-white text-center whitespace-nowrap bg-gray-700 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
              Apply soon
            </span>
          </li>
        </ul>

        {/* Mobile hamburger */}
        <button
          type="button"
          onClick={() => setMenuOpen((open) => !open)}
          className="md:hidden p-2 cursor-pointer"
          aria-label={menuOpen ? "Close menu" : "Open menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
        >
          <span className="block w-6 h-0.5 bg-white mb-1" />
          <span className="block w-6 h-0.5 bg-white mb-1" />
          <span className="block w-6 h-0.5 bg-white" />
        </button>

        {/* Mobile menu overlay */}
        {menuOpen && (
          <>
            <div className="fixed inset-0 bg-black/50 z-40 md:hidden" onClick={closeMenu} aria-hidden="true" />
            <div id="mobile-menu" className="fixed top-0 right-0 w-64 h-full bg-[#141416] z-50 p-6 md:hidden">
              <button
                type="button"
                onClick={closeMenu}
                className="absolute top-4 right-4 p-2 text-white text-2xl leading-none cursor-pointer hover:text-[#fecb33]"
                aria-label="Close menu"
              >
                ×
              </button>
              <ul className="mt-10 space-y-4 text-white font-thin">
                {renderLinks(true)}
                <li>
                  <span
                    aria-disabled="true"
                    className="inline-block px-4 py-2 bg-[#e2e8f0] text-[#94a3b8] rounded-full cursor-not-allowed select-none"
                  >
                    Apply (soon)
                  </span>
                </li>
              </ul>
            </div>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
