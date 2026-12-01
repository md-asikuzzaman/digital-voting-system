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
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Progress } from "@/components/ui/progress";
import Image from "next/image";
import { StatusBadge } from "@/components/shared/StatusBadge";

export default async function AdminResultsPage() {
  const session = await auth();

  if (!session || session.user?.role !== "admin") {
    redirect("/auth/admin-login");
  }

  // Fetch all elections with candidates and their vote counts
  const elections = await prisma.election.findMany({
    include: {
      candidates: {
        include: {
          _count: {
            select: { votes: true },
          },
        },
        orderBy: {
          votes: {
            _count: "desc",
          },
        },
      },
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
        <h1 className="text-2xl font-semibold tracking-tight">Results</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          View results and vote counts for all elections.
        </p>
      </div>

      {elections.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center">
            <p className="mb-3 text-sm text-muted-foreground">
              No elections found.
            </p>
            <Link href="/admin/elections">
              <Button>Create Election</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {elections.map((election) => {
            const status = election.status;
            const totalVotes = election._count.votes;

            // Find the highest vote count
            const highestVoteCount = election.candidates[0]?._count.votes || 0;

            // Check if multiple candidates have the highest vote count (tie)
            const winners = election.candidates.filter(
              (c) =>
                c._count.votes === highestVoteCount && highestVoteCount > 0,
            );
            const isTied = winners.length > 1;

            return (
              <Card key={election.id}>
                <CardHeader>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <CardTitle className="text-base">
                        {election.title}
                      </CardTitle>
                      <CardDescription className="mt-1">
                        {election.description || "No description provided"}
                      </CardDescription>
                    </div>
                    <StatusBadge status={status} />
                  </div>
                  <div className="mt-3 flex gap-5 text-sm">
                    <div>
                      <span className="text-muted-foreground">
                        Total Votes:
                      </span>
                      <span className="font-bold ml-2">{totalVotes}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Candidates:</span>
                      <span className="font-bold ml-2">
                        {election.candidates.length}
                      </span>
                    </div>
                  </div>
                </CardHeader>

                <CardContent>
                  {election.candidates.length === 0 ? (
                    <div className="py-8 text-center">
                      <p className="text-sm text-muted-foreground">
                        No candidates registered for this election.
                      </p>
                      <Link href={`/admin/elections/${election.id}`}>
                        <Button variant="outline" className="mt-4">
                          Add Candidates
                        </Button>
                      </Link>
                    </div>
                  ) : totalVotes === 0 ? (
                    <div className="py-8 text-center">
                      <p className="text-sm text-muted-foreground">
                        No votes cast yet. Results will appear once voting
                        begins.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {election.candidates.map((candidate, index) => {
                        const voteCount = candidate._count.votes;
                        const percentage =
                          totalVotes > 0 ? (voteCount / totalVotes) * 100 : 0;

                        // Check if this candidate has the highest vote count
                        const isWinner =
                          voteCount === highestVoteCount &&
                          highestVoteCount > 0 &&
                          totalVotes > 0;

                        return (
                          <div
                            key={candidate.id}
                            className={`rounded-md border p-3 ${
                              isWinner
                                ? "border-yellow-400 bg-yellow-50 dark:bg-yellow-950/20"
                                : "border-transparent bg-muted/50"
                            }`}
                          >
                            <div className="mb-3 flex items-center gap-3">
                              <div className="w-6 text-sm font-medium text-muted-foreground">
                                #{index + 1}
                              </div>
                              {candidate.imageUrl ? (
                                <div className="relative size-10 shrink-0 overflow-hidden rounded-full">
                                  <Image
                                    src={candidate.imageUrl}
                                    alt={candidate.name}
                                    fill
                                    className="object-cover"
                                  />
                                </div>
                              ) : (
                                <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-muted">
                                  <span className="font-semibold">
                                    {candidate.name.charAt(0).toUpperCase()}
                                  </span>
                                </div>
                              )}
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <h3 className="font-medium">
                                    {candidate.name}
                                  </h3>
                                  {isWinner && (
                                    <Badge>
                                        {isTied ? "Tied" : "Winner"}
                                    </Badge>
                                  )}
                                </div>
                                {candidate.description && (
                                  <p className="text-sm text-muted-foreground">
                                    {candidate.description}
                                  </p>
                                )}
                              </div>
                              <div className="text-right">
                                <div className="text-xl font-semibold">
                                  {voteCount}
                                </div>
                                <div className="text-sm text-muted-foreground">
                                  {percentage.toFixed(1)}%
                                </div>
                              </div>
                            </div>
                            <Progress value={percentage} className="h-1.5" />
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="mt-4 flex flex-wrap gap-2">
                    <Link
                      href={`/admin/elections/${election.id}`}
                      className="flex-1"
                    >
                      <Button variant="outline" className="w-full">
                        Manage Election
                      </Button>
                    </Link>
                    <Link href={`/results/${election.id}`} className="flex-1">
                      <Button variant="default" className="w-full">
                        View Public Results
                      </Button>
                    </Link>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </main>
  );
}
