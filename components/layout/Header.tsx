"use client";

import { usePathname } from "next/navigation";
import NavbarLinks from "./components/NavbarLinks";
import NavbarLogo from "./components/NavbarLogo";
import NavbarMobileMenu from "./components/NavbarMobileMenu";
import NavbarProfileDropdown from "./components/NavbarProfileDropdown";

const Header = () => {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur">
      <nav className="mx-auto flex h-14 max-w-7xl items-center gap-6 px-4 sm:px-6">
        <div className="flex shrink-0 items-center">
          <NavbarLogo />
        </div>

        {pathname === "/admin" || pathname.startsWith("/admin/") ? null : (
          <div className="hidden flex-1 items-center md:flex">
            <NavbarLinks />
          </div>
        )}

        <div className="ml-auto flex items-center gap-2">
          <NavbarProfileDropdown />
          {pathname === "/admin" || pathname.startsWith("/admin/") ? null : (
            <div className="md:hidden">
              <NavbarMobileMenu />
            </div>
          )}
        </div>
      </nav>
    </header>
  );
};

export default Header;
