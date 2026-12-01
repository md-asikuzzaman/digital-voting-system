import Link from "next/link";
import { UserRound } from "lucide-react";

export function HomeProfileShortcut({ role }: { role?: string | null }) {
  const href =
    role === "admin" ? "/admin" : role === "voter" ? "/profile" : "/auth/login";
  const label =
    role === "admin"
      ? "Go to admin dashboard"
      : role === "voter"
        ? "Go to your profile"
        : "Sign in";

  return (
    <Link
      href={href}
      aria-label={label}
      title={label}
      className="fixed bottom-5 right-5 z-30 flex size-11 items-center justify-center rounded-full border bg-background text-foreground shadow-sm transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <UserRound className="size-5" />
    </Link>
  );
}
