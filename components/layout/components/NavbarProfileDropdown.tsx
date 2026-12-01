"use client";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { LogIn, LogOut, Settings, UserCircle2 } from "lucide-react";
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
          className="inline-flex size-9 items-center justify-center rounded-full border bg-background text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          disabled={isLoading}
        >
          {session?.user?.image ? (
            <Image
              src={session.user.image}
              alt="profile"
              width={32}
              height={32}
              className="size-8 rounded-full object-cover"
            />
          ) : (
            <>
              {session?.user?.name ? (
                <span className="flex size-7 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                  {session.user.name[0].toUpperCase()}
                </span>
              ) : (
                <UserCircle2 className="size-5" />
              )}
            </>
          )}
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent className="w-52" align="end">
        {session && (
          <>
            <div className="space-y-0.5 px-2 py-1.5">
              <p className="truncate text-sm font-medium">
                {session.user?.name || "User"}
              </p>
              <p className="max-w-[200px] truncate text-xs text-muted-foreground">
                {session.user?.email || ""}
              </p>
            </div>
            <DropdownMenuSeparator />
          </>
        )}

        {session ? (
          <>
            <DropdownMenuItem
              onClick={() =>
                router.push(
                  session.user?.role === "admin" ? "/admin" : "/dashboard",
                )
              }
            >
              <Settings className="size-4" />
              Dashboard
            </DropdownMenuItem>
            {session.user?.role === "voter" && (
              <DropdownMenuItem onClick={() => router.push("/profile")}>
                <UserCircle2 className="size-4" />
                Profile
              </DropdownMenuItem>
            )}
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={handleLogout}>
              <LogOut className="size-4" />
              Sign out
            </DropdownMenuItem>
          </>
        ) : (
          <>
            <DropdownMenuItem onClick={handleLogin}>
              <LogIn className="size-4" />
              Sign in
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => router.push("/auth/register")}>
              Create account
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default NavbarProfileDropdown;
