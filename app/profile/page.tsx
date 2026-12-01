import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import Link from "next/link";
import { BadgeCheck, ChevronLeft, CircleUserRound } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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
  const faceStatus = user.faceProfile ? user.faceStatus : "unverified";

  return (
    <main className="min-h-[calc(100vh-3.5rem)] bg-muted/30">
      <div className="border-b bg-background px-4 py-4 sm:px-6">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-primary">
              <CircleUserRound className="size-4" />
            </div>
            <div>
              <h1 className="text-xl font-semibold tracking-tight">Profile</h1>
              <p className="text-sm text-muted-foreground">
                Account and face verification
              </p>
            </div>
          </div>
          <Link href="/dashboard">
            <Button variant="outline" size="sm" className="gap-1.5">
              <ChevronLeft className="size-4" />
              Dashboard
            </Button>
          </Link>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6">
        <div className="grid gap-4 md:grid-cols-[0.85fr_1.15fr]">
          <Card className="h-fit">
            <CardHeader className="px-4 pb-2 pt-4">
              <CardTitle className="text-base">Account details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 px-4 pb-4">
              <div className="flex items-center gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <p className="truncate font-medium">{user.name}</p>
                  <p className="truncate text-sm text-muted-foreground">
                    {user.email}
                  </p>
                </div>
              </div>

              <dl className="divide-y rounded-md border px-3 text-sm">
                <div className="flex items-center justify-between gap-4 py-2.5">
                  <dt className="text-muted-foreground">Member since</dt>
                  <dd className="text-right font-medium">
                    {user.createdAt.toLocaleDateString()}
                  </dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-2.5">
                  <dt className="text-muted-foreground">Face status</dt>
                  <dd>
                    {faceStatus === "verified" ? (
                      <Badge className="gap-1">
                        <BadgeCheck className="size-3.5" />
                        Verified
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="capitalize">
                        {faceStatus}
                      </Badge>
                    )}
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="px-4 pb-2 pt-4">
              <CardTitle className="text-base">Face verification</CardTitle>
              <p className="text-sm text-muted-foreground">
                {user.faceProfile
                  ? "Your one-time submission and review status."
                  : "Submit one face scan for administrator review."}
              </p>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              <FaceVerification
                status={faceStatus}
                hasSubmitted={Boolean(user.faceProfile)}
              />
            </CardContent>
          </Card>
        </div>
      </div>
    </main>
  );
}
