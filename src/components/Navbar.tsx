"use client";

import Link from "next/link";
import Image from "next/image";
import { useState, useEffect } from "react";
import logo from "../../public/images/logo.png";
import { useRouter, usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { logoutAction } from "@/app/auth/actions";

const NAV_ITEMS = ["about", "brothers", "rush", "FAQ", "careers", "sponsorship"];

const Navbar: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [showNav, setShowNav] = useState(true);
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  // subscribe to Supabase auth state so the nav reflects login/logout
  useEffect(() => {
    const supabase = createClient();

    supabase.auth.getUser().then(({ data }) => {
      setUserEmail(data.user?.email ?? null);
      setAuthReady(true);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUserEmail(session?.user?.email ?? null);
      setAuthReady(true);
    });

    return () => subscription.unsubscribe();
  }, []);

  // toggle mobile menu
  const toggleMenu = () => setMenuOpen(!menuOpen);

  // close mobile menu on resize ≥ md
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) setMenuOpen(false);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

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
    // already on home?
    if (pathname === "/") {
      e.preventDefault();
      const aboutSection = document.getElementById("about");
      if (aboutSection) {
        aboutSection.scrollIntoView({ behavior: "smooth" });
      }
    } else {
      // navigate to home with hash
      router.push("/#about");
    }
    setMenuOpen(false);
  };

  return (
    <nav
      className={`
        fixed top-0 left-0 w-full z-50
        bg-[#141416] py-4 px-6
        transition-opacity duration-300 ease-in-out
        ${showNav ? "opacity-100" : "opacity-0"}
      `}
    >
      <div className="max-w-[1100px] mx-auto flex justify-between items-center">
        {/* Logo */}
        <Link href="/" className="flex items-center">
          <Image src={logo} alt="logo" width={30} height={30} className="mr-2" />
          <div className="inline-flex flex-col font-semibold">
            <span className="text-white">THETA TAU</span>
            <span className="text-[#fecb33] text-[10px]">Omega Epsilon</span>
          </div>
        </Link>

        {/* Desktop menu */}
        <ul className="hidden md:flex space-x-6 text-white">
          {NAV_ITEMS.map((path) => {
            if (path === "about") {
              return (
                <li key="about">
                  <Link
                    href="/#about"
                    scroll={false}
                    onClick={handleAboutClick}
                    className="hover:text-[#fecb33]"
                  >
                    About
                  </Link>
                </li>
              );
            }
            return (
              <li key={path}>
                <Link href={`/${path}`} onClick={() => setMenuOpen(false)} className="hover:text-[#fecb33]">
                  {path[0].toUpperCase() + path.slice(1)}
                </Link>
              </li>
            );
          })}
          <li className="flex items-center gap-6">
            {!authReady ? null : userEmail ? (
              <>
                <Link
                  href="/applications"
                  onClick={() => setMenuOpen(false)}
                  className="hover:text-[#fecb33]"
                  title={userEmail}
                >
                  Dashboard
                </Link>
                <form action={logoutAction}>
                  <button type="submit" className="hover:text-[#fecb33] cursor-pointer">
                    Logout
                  </button>
                </form>
              </>
            ) : (
              <>
                <Link href="/login" onClick={() => setMenuOpen(false)} className="hover:text-[#fecb33]">
                  Login
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMenuOpen(false)}
                  className="text-[#fecb33] hover:text-white"
                >
                  Apply
                </Link>
              </>
            )}
          </li>
        </ul>

        {/* Mobile hamburger */}
        <button onClick={toggleMenu} className="md:hidden p-2">
          <span className="block w-6 h-0.5 bg-white mb-1" />
          <span className="block w-6 h-0.5 bg-white mb-1" />
          <span className="block w-6 h-0.5 bg-white" />
        </button>

        {/* Mobile menu overlay */}
        {menuOpen && (
          <>
            <div className="fixed inset-0 bg-black/50 z-40" onClick={toggleMenu} />
            <div className="fixed top-0 right-0 w-64 h-full bg-[#141416] z-50 p-6">
              <ul className="space-y-4 text-white font-thin">
                {NAV_ITEMS.map((path) => {
                  if (path === "about") {
                    return (
                      <li key="about">
                        <Link
                          href="/#about"
                          scroll={false}
                          onClick={handleAboutClick}
                          className="hover:text-[#fecb33]"
                        >
                          About
                        </Link>
                      </li>
                    );
                  }
                  return (
                    <li key={path}>
                      <Link href={`/${path}`} onClick={() => setMenuOpen(false)} className="hover:text-[#fecb33]">
                        {path[0].toUpperCase() + path.slice(1)}
                      </Link>
                    </li>
                  );
                })}
                {!authReady ? null : userEmail ? (
                  <>
                    <li>
                      <Link
                        href="/applications"
                        onClick={() => setMenuOpen(false)}
                        className="hover:text-[#fecb33]"
                      >
                        Dashboard
                      </Link>
                    </li>
                    <li>
                      <form action={logoutAction}>
                        <button type="submit" className="hover:text-[#fecb33] cursor-pointer">
                          Logout
                        </button>
                      </form>
                    </li>
                  </>
                ) : (
                  <>
                    <li>
                      <Link
                        href="/login"
                        onClick={() => setMenuOpen(false)}
                        className="hover:text-[#fecb33]"
                      >
                        Login
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/signup"
                        onClick={() => setMenuOpen(false)}
                        className="text-[#fecb33] hover:text-white"
                      >
                        Apply
                      </Link>
                    </li>
                  </>
                )}
              </ul>
            </div>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
