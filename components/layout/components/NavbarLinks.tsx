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
  const navLinks =
    status === "loading" || !session
      ? [
          { title: "Home", href: "/" },
          { title: "Elections", href: "/elections" },
        ]
      : session.user?.role === "admin"
        ? [
            { title: "Dashboard", href: "/admin" },
            { title: "Elections", href: "/admin/elections" },
            { title: "Verification", href: "/admin/verification" },
          ]
        : [
            { title: "Home", href: "/" },
            { title: "Elections", href: "/elections" },
            { title: "Dashboard", href: "/dashboard" },
          ];

  return (
    <ul className="flex flex-col md:flex-row lg:items-center gap-5 md:gap-10">
      {navLinks.map((link) => {
        const isActive =
          pathname === link.href ||
          (link.href !== "/" && pathname.startsWith(`${link.href}/`));
        return (
          <li
            key={link.href}
            onClick={close}
            className="font-medium"
          >
            <Link
              key={link.title}
              href={link.href}
              className={cn(
                "rounded-md px-2 py-1.5 text-sm transition-colors hover:bg-muted hover:text-foreground",
                isActive
                  ? "bg-muted text-foreground"
                  : "text-muted-foreground",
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
