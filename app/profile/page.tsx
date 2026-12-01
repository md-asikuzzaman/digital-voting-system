import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import { BadgeCheck, ChevronLeft, CircleUserRound } from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FaceVerification } from "./_components/FaceVerification";

export default async function ProfilePage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/auth/login?callbackUrl=/profile");
  }
  if (session.user.role !== "voter") {
    redirect("/admin");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      name: true,
      email: true,
      createdAt: true,
      faceStatus: true,
      faceProfile: { select: { id: true } },
    },
  });
  if (!user) {
    redirect("/auth/login");
  }

  return (
    <div className="min-h-screen bg-slate-50/70">
      <div className="container mx-auto max-w-4xl px-4 py-8 sm:py-12">
        <Link href="/dashboard">
          <Button variant="ghost" size="sm" className="mb-5 gap-2">
            <ChevronLeft className="h-4 w-4" />
            Dashboard
          </Button>
        </Link>
        <div className="mb-8 flex items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
            <CircleUserRound className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-3xl font-semibold tracking-tight">My profile</h1>
            <p className="text-muted-foreground">
              Account information and identity verification.
            </p>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-[0.8fr_1.2fr]">
          <Card className="h-fit">
            <CardHeader>
              <CardTitle>Account details</CardTitle>
              <CardDescription>Your voter account information.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Name
                </p>
                <p className="mt-1 font-medium">{user.name}</p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Email
                </p>
                <p className="mt-1 break-all font-medium">{user.email}</p>
              </div>
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Member since
                </p>
                <p className="mt-1 font-medium">
                  {user.createdAt.toLocaleDateString()}
                </p>
              </div>
              <div className="flex items-center justify-between border-t pt-4">
                <span className="text-sm text-muted-foreground">
                  Face verification
                </span>
                {user.faceStatus === "verified" ? (
                  <span className="inline-flex items-center gap-1 text-sm font-medium text-emerald-700">
                    <BadgeCheck className="h-4 w-4" />
                    Verified
                  </span>
                ) : (
                  <span className="text-sm font-medium capitalize">
                    {user.faceStatus}
                  </span>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Face verification</CardTitle>
              <CardDescription>
                {user.faceProfile
                  ? "Your one-time submission and its review status."
                  : "Submit a one-time face scan for administrator review."}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <FaceVerification
                status={user.faceStatus}
                hasSubmitted={Boolean(user.faceProfile)}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
