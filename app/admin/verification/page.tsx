import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { VerificationActions } from "./_components/VerificationActions";

export default async function AdminVerificationPage() {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    redirect("/auth/admin-login");
  }

  const submissions = await prisma.user.findMany({
    where: { faceProfile: { isNot: null } },
    select: {
      id: true,
      name: true,
      email: true,
      faceStatus: true,
      faceProfile: { select: { createdAt: true } },
    },
    orderBy: [{ faceStatus: "asc" }, { updatedAt: "desc" }],
  });
  const awaitingReview = submissions.filter(
    (submission) => submission.faceStatus === "pending",
  ).length;

  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-emerald-700">Administration</p>
          <h1 className="mt-1 text-3xl font-semibold tracking-tight">
            Face verification
          </h1>
          <p className="mt-2 text-muted-foreground">
            Review voter submissions and manage approval status.
          </p>
        </div>
        <Badge variant={awaitingReview ? "default" : "secondary"}>
          {awaitingReview} awaiting review
        </Badge>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Submissions</CardTitle>
          <CardDescription>
            Face descriptors are not displayed in the admin interface.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          {submissions.length === 0 ? (
            <p className="px-6 py-12 text-center text-sm text-muted-foreground">
              No face verification submissions yet.
            </p>
          ) : (
            <ul className="divide-y">
              {submissions.map((submission) => (
                <li
                  key={submission.id}
                  className="flex flex-col gap-4 px-6 py-5 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <p className="truncate font-medium">{submission.name}</p>
                    <p className="truncate text-sm text-muted-foreground">
                      {submission.email}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Submitted{" "}
                      {submission.faceProfile?.createdAt.toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex flex-col gap-3 sm:items-end">
                    <Badge
                      variant={
                        submission.faceStatus === "verified"
                          ? "default"
                          : submission.faceStatus === "rejected"
                            ? "destructive"
                            : "secondary"
                      }
                    >
                      {submission.faceStatus}
                    </Badge>
                    <VerificationActions
                      userId={submission.id}
                      status={submission.faceStatus}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
