"use client";

import { cn } from "@/lib/utils";
import { useSheetStore } from "@/store/useSheetStore";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "next-auth/react";

const NavbarLinks = () => {
  const pathname = usePathname();
  const { close } = useSheetStore();
  const { data: session, status } = useSession();

  // Define links based on authentication and role
  const getNavLinks = () => {
    const baseLinks = [
      { title: "Home", href: "/" },
      { title: "Elections", href: "/elections" },
    ];

    if (status === "loading") {
      return baseLinks;
    }

    if (!session) {
      return [...baseLinks, { title: "Login", href: "/auth/login" }];
    }

    if (session.user?.role === "admin") {
      return [...baseLinks, { title: "Admin", href: "/admin" }];
    }

    // Voter links
    return [
      ...baseLinks,
      { title: "Dashboard", href: "/dashboard" },
      { title: "Profile", href: "/profile" },
    ];
  };

  const navLinks = getNavLinks();

  return (
    <ul className="flex flex-col md:flex-row lg:items-center gap-5 md:gap-10">
      {navLinks.map((link) => {
        const isActive = pathname === link.href;
        return (
          <li
            key={link.href}
            onClick={close}
            className="font-semibold text-gray-700"
          >
            <Link
              key={link.title}
              href={link.href}
              className={cn(
                "relative px-2 py-1 text-base transition-colors duration-300",
                "hover:text-green-600",
                isActive
                  ? "text-green-700 font-medium"
                  : "text-gray-600 font-normal",
                "after:absolute after:-bottom-1 after:left-0 after:h-0.5 after:w-full after:scale-x-0 after:bg-green-600 after:origin-bottom-left after:transition-transform after:duration-300",
                isActive && "after:scale-x-100",
                !isActive && "hover:after:scale-x-100",
              )}
            >
              {link.title}
            </Link>
          </li>
        );
      })}
    </ul>
  );
};

export default NavbarLinks;
