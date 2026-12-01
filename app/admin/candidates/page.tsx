import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import Link from "next/link";

export default async function AdminCandidatesPage() {
  const session = await auth();

  if (!session || session.user?.role !== "admin") {
    redirect("/auth/admin-login");
  }

  // Fetch all candidates with their election info and vote counts
  const candidates = await prisma.candidate.findMany({
    include: {
      election: true,
      _count: {
        select: { votes: true },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="mb-5">
        <h1 className="text-2xl font-semibold tracking-tight">Candidates</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          View all candidates across all elections. To add or manage candidates,
          go to the specific election page.
        </p>
      </div>

      {candidates.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center">
            <p className="mb-3 text-sm text-muted-foreground">
              No candidates registered yet.
            </p>
            <Link href="/admin/elections">
              <Button>Go to Elections</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {candidates.map((candidate) => (
            <Card key={candidate.id} className="flex flex-col">
              <CardHeader>
                <div className="flex items-center gap-4 mb-3">
                  {candidate.imageUrl ? (
                    <div className="relative size-12 shrink-0 overflow-hidden rounded-full">
                      <Image
                        src={candidate.imageUrl}
                        alt={candidate.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div className="flex size-12 shrink-0 items-center justify-center rounded-full bg-muted">
                      <span className="text-lg font-semibold">
                        {candidate.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <CardTitle className="truncate text-base">
                      {candidate.name}
                    </CardTitle>
                    <CardDescription className="line-clamp-2 mt-1">
                      {candidate.description || "No description provided"}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="flex-1 flex flex-col justify-between">
                <div className="mb-4 space-y-3">
                  <div className="text-sm">
                    <p className="text-muted-foreground mb-1">Election</p>
                    <Link
                      href={`/admin/elections/${candidate.election.id}`}
                      className="font-medium text-primary hover:underline"
                    >
                      {candidate.election.title}
                    </Link>
                  </div>
                  <div className="text-sm">
                    <p className="text-muted-foreground">Election Status</p>
                    <Badge
                      variant={
                        candidate.election.status === "active"
                          ? "default"
                          : candidate.election.status === "upcoming"
                            ? "secondary"
                            : "outline"
                      }
                      className="mt-1"
                    >
                      {candidate.election.status}
                    </Badge>
                  </div>
                  <div className="text-sm">
                    <p className="text-muted-foreground">Total Votes</p>
                    <p className="font-medium">
                      {candidate._count.votes}
                    </p>
                  </div>
                </div>

                <Link
                  href={`/admin/elections/${candidate.election.id}`}
                  className="block"
                >
                  <Button variant="outline" className="w-full">
                    Manage in Election
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </main>
  );
}
