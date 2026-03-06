"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { toast } from "sonner";
import { z } from "zod";

import RichTextEditor from "@/components/shared/rich-text-editor";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { convertToBase64 } from "@/utils";
import Image from "next/image";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import SubmitButton from "@/app/auth/_components/SubmitButton";
import { Product } from "@prisma/client";
import { productSchema } from "@/schema";

type ProductSchema = z.infer<typeof productSchema>;

interface Props {
  product?: Product;
}

const ProductForm = () => null;

export default ProductForm;
