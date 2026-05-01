"use client";

import { Button } from "@/components/ui/button";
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
import { EyeIcon, EyeOffIcon, LockIcon, MailIcon } from "lucide-react";
import { signIn } from "next-auth/react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";
import { FcGoogle } from "react-icons/fc";
import z from "zod";
import SubmitButton from "./SubmitButton";

const LoginForm = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [isPending, setIsPending] = useState<boolean>(false);
  // const router = useRouter();

  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/";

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
        toast.error("Invalid credentials");
        setIsPending(false);
      } else if (result?.ok) {
        toast.success("Login successful!");
        form.reset();

        // Fetch the updated session to get user role
        const response = await fetch("/api/auth/session");
        const session = await response.json();

        // Redirect based on role
        if (session?.user?.role === "admin") {
          window.location.href = "/admin";
        } else {
          // Voter or default: redirect to home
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

  const handleGoogleLogin = () => {
    signIn("google", { callbackUrl });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-green-50 px-4 py-10">
      <div className="mx-auto grid min-h-[calc(100vh-5rem)] max-w-6xl items-center gap-8">
        <div className="w-full">
          <div className="mx-auto w-full max-w-md rounded-3xl border border-emerald-100 bg-white/90 p-6 shadow-2xl backdrop-blur md:p-8">
            <div className="space-y-2">
              <p className="text-sm font-semibold uppercase tracking-[0.25em] text-emerald-700">
                Sign In
              </p>
              <h2 className="text-2xl font-bold text-gray-950">
                Login to your account
              </h2>
              <p className="text-sm text-muted-foreground">
                Enter your credentials to continue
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
                  text="Log In"
                  loadingText="Logging in..."
                  isPending={isPending}
                />
              </form>
            </Form>

            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-emerald-100" />
              </div>
              <div className="relative flex justify-center text-sm uppercase text-muted-foreground">
                <span className="bg-white px-3">or</span>
              </div>
            </div>

            <Button
              variant="outline"
              className="w-full justify-center gap-2 rounded-2xl border-emerald-200"
              onClick={handleGoogleLogin}
              type="button"
            >
              <FcGoogle size={18} />
              Login with Google
            </Button>

            <p className="mt-6 text-center text-sm text-muted-foreground">
              Don&apos;t have an account?{" "}
              <Link
                href="/auth/register"
                className="text-emerald-700 hover:underline"
              >
                Register
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;
