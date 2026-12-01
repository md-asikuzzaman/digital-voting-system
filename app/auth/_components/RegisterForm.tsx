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
import { signIn } from "next-auth/react";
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
    startTransition(async () => {
      try {
        const res = await RegisterAction(values);
        if (res.success) {
          const loginResult = await signIn("credentials", {
            email: values.email,
            password: values.password,
            redirect: false,
          });

          if (loginResult?.error || !loginResult?.ok) {
            toast.error(
              "Your account was created, but automatic sign in failed. Please sign in.",
            );
            router.replace("/auth/login");
            return;
          }

          toast.success(res.message);
          form.reset();
          router.replace("/dashboard");
          router.refresh();
        } else {
          toast.error(res.message);
        }
      } catch (error) {
        console.error("Registration failed:", error);
        toast.error("Could not complete registration. Please try again.");
      }
    });
  }

  return (
    <main className="min-h-[calc(100vh-3.5rem)] bg-muted/30 px-4 py-8">
      <div className="mx-auto flex min-h-[calc(100vh-7.5rem)] max-w-md items-center">
        <div className="w-full">
          <div className="w-full rounded-lg border bg-card p-5 shadow-sm sm:p-6">
            <div className="space-y-2">
              <h1 className="text-xl font-semibold tracking-tight">
                Create an account
              </h1>
              <p className="text-sm text-muted-foreground">
                Register to take part in elections.
              </p>
            </div>

            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="mt-5 space-y-3"
              >
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <div className="relative flex items-center rounded-md border bg-background px-3 focus-within:ring-1 focus-within:ring-ring">
                          <UserIcon className="h-5 w-5 text-muted-foreground" />
                          <Input
                            placeholder="Full name"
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
                        <div className="relative flex items-center rounded-md border bg-background px-3 focus-within:ring-1 focus-within:ring-ring">
                          <MailIcon className="h-5 w-5 text-muted-foreground" />
                          <Input
                            placeholder="Email"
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
                        <div className="relative flex items-center rounded-md border bg-background px-3 focus-within:ring-1 focus-within:ring-ring">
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

            <p className="mt-5 text-center text-sm text-muted-foreground">
              Already have an account?{" "}
              <Link
                href="/auth/login"
                className="font-medium text-primary hover:underline"
              >
                Log In
              </Link>
            </p>
          </div>
        </div>
      </div>
    </main>
  );
};

export default RegisterForm;
