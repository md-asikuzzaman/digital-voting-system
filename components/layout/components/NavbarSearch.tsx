"use client";

import { Input } from "@/components/ui/input";
import debounce from "lodash.debounce";
import { Search } from "lucide-react";
import { useRouter } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";
import slugify from "slugify";

interface SearchType {
  id: string;
  title: string;
  slug: string;
  price: number;
}

interface ApiResponse {
  success: boolean;
  data: SearchType[];
}

// Navbar product search removed for voting app. Keep minimal placeholder.
export default function NavbarSearch() {
  return null;
}
