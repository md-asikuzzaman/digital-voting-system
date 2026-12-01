"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Headset, LogIn, LogOut, Settings, UserCircle2 } from "lucide-react";
import { signOut, useSession } from "next-auth/react";
import Image from "next/image";
import { useRouter } from "next/navigation";

const NavbarProfileDropdown = () => {
  const router = useRouter();
  const { data: session, status } = useSession();

  const handleLogin = () => router.push("/auth/login");
  const handleLogout = async () => {
    await signOut({ callbackUrl: "/" });
  };

  const isLoading = status === "loading";

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          aria-label="User menu"
          className="rounded-full p-1 hover:bg-gray-200 cursor-pointer"
          disabled={isLoading}
        >
          {session?.user?.image ? (
            <Image
              src={session.user.image}
              alt="profile"
              width={32}
              height={32}
              className="rounded-full object-cover"
            />
          ) : (
            <>
              {session?.user?.name ? (
                <span className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center text-white text-sm font-semibold">
                  {session.user.name[0].toUpperCase()}
                </span>
              ) : (
                <UserCircle2 className="size-7 text-green-500" />
              )}
            </>
          )}
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent className="w-56" align="end">
        {session && (
          <>
            <DropdownMenuGroup className="px-3 py-2 space-y-0.5">
              <h4 className="text-sm font-semibold text-gray-800 line-clamp-1">
                {session.user?.name || "User"}
              </h4>
              <h5 className="text-xs text-gray-500 truncate max-w-[200px] line-clamp-1">
                {session.user?.email || ""}
              </h5>
              {session.user?.role && (
                <p className="text-xs text-green-600 font-medium capitalize">
                  {session.user.role}
                </p>
              )}
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
          </>
        )}

        <DropdownMenuLabel className="px-3 py-2">My Account</DropdownMenuLabel>
        <DropdownMenuGroup>
          {session ? (
            <>
              <DropdownMenuItem
                className="px-3 py-2 cursor-pointer"
                onClick={() =>
                  router.push(
                    session.user?.role === "admin" ? "/admin" : "/dashboard",
                  )
                }
              >
                <Settings className="size-5" />
                Dashboard
              </DropdownMenuItem>

              {session.user?.role === "voter" && (
                <DropdownMenuItem
                  className="px-3 py-2 cursor-pointer"
                  onClick={() => router.push("/profile")}
                >
                  <UserCircle2 className="size-5" />
                  Profile & verification
                </DropdownMenuItem>
              )}

              <DropdownMenuItem className="px-3 py-2 cursor-pointer">
                <Headset className="size-5" />
                Support
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                className="px-3 py-2 cursor-pointer"
                onClick={handleLogout}
              >
                <LogOut className="size-5 text-red-600" />
                <span className="text-red-600 font-medium">Logout</span>
              </DropdownMenuItem>
            </>
          ) : (
            <>
              <DropdownMenuItem className="px-3 py-2 cursor-pointer">
                <Headset className="size-5" />
                Support
              </DropdownMenuItem>

              <DropdownMenuSeparator />

              <DropdownMenuItem
                className="px-3 py-2 cursor-pointer"
                onClick={handleLogin}
              >
                <LogIn className="size-5 text-green-600" />
                <span className="text-green-600 font-medium">Login</span>
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default NavbarProfileDropdown;
