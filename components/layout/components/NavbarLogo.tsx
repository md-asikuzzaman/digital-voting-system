import Link from "next/link";
import { Vote } from "lucide-react";

const NavbarLogo = () => {
  return (
    <Link href="/" className="flex items-center gap-2 font-semibold tracking-tight">
      <span className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
        <Vote className="size-4" />
      </span>
      <span className="text-sm sm:text-base">Digital Voting</span>
    </Link>
  );
};

export default NavbarLogo;
