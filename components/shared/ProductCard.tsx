"use client";

import { useCartStore } from "@/store/useCartStore";
import Image from "next/image";
import Link from "next/link";
import { FaStar } from "react-icons/fa6";
import { Card, CardContent, CardFooter } from "../ui/card";
import { useRouter } from "next/navigation";
import slugify from "slugify";
import { Minus, Plus, Trash2 } from "lucide-react";

// ProductCard removed for voting app — keep placeholder to avoid import errors
export const ProductCard = () => null;
