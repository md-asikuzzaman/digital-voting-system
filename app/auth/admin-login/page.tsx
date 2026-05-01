"use client";

import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { loginSchema } from "@/schema";
import { zodResolver } from "@hookform/resolvers/zod";
import { EyeIcon, EyeOffIcon, LockIcon, MailIcon, Shield } from "lucide-react";
import { signIn } from "next-auth/react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import z from "zod";
import SubmitButton from "../_components/SubmitButton";

export default function AdminLogin() {
  const [showPassword, setShowPassword] = useState(false);
  const [isPending, setIsPending] = useState<boolean>(false);

  const togglePasswordVisibility = () => {
    setShowPassword((prev) => !prev);
  };

  const form = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  async function onSubmit(values: z.infer<typeof loginSchema>) {
    setIsPending(true);

    try {
      const { email, password } = values;
      const result = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (result?.error) {
        toast.error("Invalid admin credentials");
        setIsPending(false);
      } else if (result?.ok) {
        toast.success("Admin login successful!");
        form.reset();

        // Fetch the updated session to verify admin role
        const response = await fetch("/api/auth/session");
        const session = await response.json();

        // Redirect to home, which will auto-redirect admin to /admin
        if (session?.user?.role === "admin") {
          window.location.href = "/admin";
        } else {
          window.location.href = "/";
        }
      } else {
        toast.error("Unknown error occurred");
        setIsPending(false);
      }
    } catch (error: unknown) {
      if (error instanceof Error) {
        toast.error(error.message);
      }
      setIsPending(false);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-emerald-950 to-slate-900 px-4 py-10">
      <div className="mx-auto grid min-h-[calc(100vh-5rem)] max-w-6xl items-center gap-8 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="hidden lg:block">
          <div className="rounded-3xl border border-white/10 bg-white/5 p-8 text-white shadow-2xl backdrop-blur">
            <div className="mb-8 inline-flex rounded-full bg-white/10 px-4 py-2 text-sm font-medium backdrop-blur">
              Admin control panel
            </div>
            <h1 className="text-4xl font-bold tracking-tight">
              Secure administrative access for election management.
            </h1>
            <p className="mt-4 max-w-lg text-white/75">
              Create elections, manage candidates, and review live results from
              one controlled interface.
            </p>
            <div className="mt-8 space-y-4">
              <div className="rounded-2xl bg-white/10 p-4 backdrop-blur">
                <p className="font-semibold">Role restricted access</p>
                <p className="mt-1 text-sm text-white/70">
                  Only configured admin credentials can enter this dashboard.
                </p>
              </div>
              <div className="rounded-2xl bg-white/10 p-4 backdrop-blur">
                <p className="font-semibold">Election operations</p>
                <p className="mt-1 text-sm text-white/70">
                  Switch statuses, manage candidates, and monitor counts.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="w-full">
          <div className="mx-auto w-full max-w-md rounded-3xl border border-white/10 bg-white/95 p-6 shadow-2xl backdrop-blur md:p-8">
            <div className="space-y-2 text-center">
              <div className="flex justify-center mb-4">
                <div className="rounded-2xl bg-emerald-600 p-3 shadow-lg">
                  <Shield className="h-8 w-8 text-white" />
                </div>
              </div>
              <p className="text-sm font-semibold uppercase tracking-[0.25em] text-emerald-700">
                Admin Access
              </p>
              <h2 className="text-2xl font-bold text-gray-950">Admin Login</h2>
              <p className="text-sm text-muted-foreground">
                Enter your admin credentials to access the dashboard
              </p>
            </div>

            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="mt-6 space-y-4"
              >
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <div className="relative flex items-center rounded-2xl border border-emerald-100 px-3 focus-within:ring-1 focus-within:ring-emerald-400">
                          <MailIcon className="h-5 w-5 text-muted-foreground" />
                          <Input
                            placeholder="Admin Email"
                            type="email"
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
                        <div className="relative flex items-center rounded-2xl border border-emerald-100 px-3 focus-within:ring-1 focus-within:ring-emerald-400">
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
                  text="Login as Admin"
                  loadingText="Logging in..."
                  isPending={isPending}
                />
              </form>
            </Form>

            <p className="mt-6 text-center text-sm text-muted-foreground">
              Not an admin?{" "}
              <a
                href="/auth/login"
                className="text-emerald-700 hover:underline"
              >
                Login as Voter
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
