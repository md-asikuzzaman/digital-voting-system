"use client";

import { RegisterAction } from "@/app/actions/register";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { registerSchema } from "@/schema";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  EyeIcon,
  EyeOffIcon,
  LockIcon,
  MailIcon,
  UserIcon,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import z from "zod";
import SubmitButton from "./SubmitButton";

const RegisterForm = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const togglePasswordVisibility = () => {
    setShowPassword((prev) => !prev);
  };

  const form = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  function onSubmit(values: z.infer<typeof registerSchema>) {
    try {
      startTransition(async () => {
        const res = await RegisterAction(values);
        if (res.success) {
          toast.success(res.message);
          form.reset();
          router.replace("/auth/login");
        } else {
          toast.error(res.message);
        }
      });
    } catch (error) {
      console.log(error);
    }
  }

  return (
    <div className="min-h-screen bg-linear-to-br from-emerald-50 via-white to-green-50 px-4 py-10">
      <div className="mx-auto grid min-h-[calc(100vh-5rem)] max-w-6xl items-center gap-8">
        <div className="w-full">
          <div className="mx-auto w-full max-w-md rounded-3xl border border-emerald-100 bg-white/90 p-6 shadow-2xl backdrop-blur md:p-8">
            <div className="space-y-2">
              <p className="text-sm font-semibold uppercase tracking-[0.25em] text-emerald-700">
                Register
              </p>
              <h2 className="text-2xl font-bold text-gray-950">
                Create a new account
              </h2>
              <p className="text-sm text-muted-foreground">
                Enter your details to register
              </p>
            </div>

            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="mt-6 space-y-4"
              >
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <div className="relative flex items-center rounded-2xl border border-emerald-100 bg-white px-3 focus-within:ring-1 focus-within:ring-emerald-400">
                          <UserIcon className="h-5 w-5 text-muted-foreground" />
                          <Input
                            placeholder="Username"
                            type="text"
                            className="border-0 shadow-none focus-visible:ring-0"
                            {...field}
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <div className="relative flex items-center rounded-2xl border border-emerald-100 bg-white px-3 focus-within:ring-1 focus-within:ring-emerald-400">
                          <MailIcon className="h-5 w-5 text-muted-foreground" />
                          <Input
                            placeholder="Email"
                            type="text"
                            className="border-0 shadow-none focus-visible:ring-0"
                            {...field}
                          />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <div className="relative flex items-center rounded-2xl border border-emerald-100 bg-white px-3 focus-within:ring-1 focus-within:ring-emerald-400">
                          <LockIcon className="h-5 w-5 text-muted-foreground" />
                          <Input
                            type={showPassword ? "text" : "password"}
                            placeholder="Password"
                            className="border-0 shadow-none focus-visible:ring-0"
                            {...field}
                          />
                          <button
                            type="button"
                            onClick={togglePasswordVisibility}
                            className="ml-2"
                          >
                            {showPassword ? (
                              <EyeOffIcon className="h-5 w-5 text-muted-foreground" />
                            ) : (
                              <EyeIcon className="h-5 w-5 text-muted-foreground" />
                            )}
                          </button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <SubmitButton
                  text="Register"
                  loadingText="Registering..."
                  isPending={isPending}
                />
              </form>
            </Form>

            <p className="mt-6 text-center text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link
                href="/auth/login"
                className="text-emerald-700 hover:underline"
              >
                Log In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterForm;
