"use client";

import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu } from "lucide-react";
import React from "react";
import NavbarLinks from "./NavbarLinks";
import { DialogTitle } from "@radix-ui/react-dialog";
import { useSheetStore } from "@/store/useSheetStore";

const NavbarMobileMenu = () => {
  const { isOpen, toggle } = useSheetStore();

  return (
    <Sheet open={isOpen} onOpenChange={toggle}>
      <SheetTrigger asChild>
        <button
          type="button"
          aria-label="Open navigation menu"
          className="inline-flex size-9 items-center justify-center rounded-md hover:bg-muted"
        >
          <Menu className="size-5" />
        </button>
      </SheetTrigger>
      <SheetContent side="left" className="pt-10">
        <DialogTitle className="px-4 text-left text-base font-semibold">
          Navigation
        </DialogTitle>
        <div className="mt-4 px-2">
          <NavbarLinks />
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default NavbarMobileMenu;
