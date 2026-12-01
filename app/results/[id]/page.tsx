import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Trophy, User } from "lucide-react";
import Image from "next/image";
import { StatusBadge } from "@/components/shared/StatusBadge";

export default async function ResultsPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  const { id } = await params;

  const election = await prisma.election.findUnique({
    where: { id },
    include: {
      candidates: {
        include: { _count: { select: { votes: true } } },
      },
      _count: {
        select: { votes: true },
      },
    },
  });

  if (!election) {
    notFound();
  }

  const candidates = election.candidates
    .map((candidate) => ({
      ...candidate,
      votesCount: candidate._count.votes,
    }))
    .sort((a, b) => b.votesCount - a.votesCount);
  const totalVotes = election._count.votes;
  const status = election.status;

  // Find the highest vote count
  const highestVoteCount = candidates[0]?.votesCount || 0;

  // Find all candidates with the highest vote count (for tie detection)
  const winners = candidates.filter(
    (c) => c.votesCount === highestVoteCount && highestVoteCount > 0,
  );

  const isTied = winners.length > 1;

  return (
    <main className="min-h-screen bg-muted/30">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <Link href={session?.user?.role === "admin" ? "/admin" : "/dashboard"}>
          <Button variant="ghost" size="sm" className="mb-3 -ml-2">
            ← Back to Dashboard
          </Button>
        </Link>

        <Card className="mb-5">
          <CardContent className="p-4 sm:p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-semibold tracking-tight">
                    Results
                  </h1>
                  <StatusBadge status={status} />
                </div>
                <h2 className="mb-4 text-sm text-muted-foreground">
                  {election.title}
                </h2>
                <div className="grid max-w-3xl gap-2 text-sm sm:grid-cols-3">
                  <div className="rounded-md bg-muted/60 p-3">
                    <span className="text-muted-foreground">Total Votes</span>
                    <div className="mt-1 text-xl font-semibold">
                      {totalVotes}
                    </div>
                  </div>
                  <div className="rounded-md bg-muted/60 p-3">
                    <span className="text-muted-foreground">Candidates</span>
                    <div className="mt-1 text-xl font-semibold">
                      {election.candidates.length}
                    </div>
                  </div>
                  <div className="rounded-md bg-muted/60 p-3">
                    <span className="text-muted-foreground">Status</span>
                    <div className="mt-1 font-medium capitalize">
                      {status}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {status !== "finished" && (
              <Card className="mt-4 shadow-none">
                <CardContent className="py-3">
                  <p className="text-sm text-muted-foreground">
                    {status === "active"
                      ? "Election is still active. These results are preliminary until voting closes."
                      : "Election has not started yet. No official results are available."}
                  </p>
                </CardContent>
              </Card>
            )}
          </CardContent>
        </Card>

        {/* Winner Card */}
        {status === "finished" && winners.length > 0 && totalVotes > 0 && (
          <Card className="mb-5 border-amber-300 bg-amber-50/60">
            <CardHeader>
              <div className="flex items-center gap-2 mb-2">
                <Trophy className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
                <CardTitle className="text-base">
                  {isTied ? `Tie (${winners.length} candidates)` : "Winner"}
                </CardTitle>
              </div>
              {isTied && (
                <CardDescription className="text-sm">
                  These candidates received the same number of votes.
                </CardDescription>
              )}
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {winners.map((winner) => (
                  <div key={winner.id} className="flex items-center gap-4">
                    {winner.imageUrl ? (
                      <div className="relative size-12 overflow-hidden rounded-full">
                        <Image
                          src={winner.imageUrl}
                          alt={winner.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                    ) : (
                      <div className="flex size-12 items-center justify-center rounded-full bg-muted">
                        <User className="size-6 text-muted-foreground" />
                      </div>
                    )}
                    <div className="flex-1">
                      <h3 className="font-semibold">{winner.name}</h3>
                      <p className="text-sm font-medium text-amber-800">
                        {winner.votesCount} votes (
                        {Math.round((winner.votesCount / totalVotes) * 100)}%)
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* All Results */}
        <div>
          <h2 className="mb-3 text-base font-semibold">All candidates</h2>
          {candidates.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center">
                <p className="text-sm text-muted-foreground">
                  No candidates in this election.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {candidates.map((candidate) => {
                const percentage =
                  totalVotes > 0
                    ? Math.round((candidate.votesCount / totalVotes) * 100)
                    : 0;

                const isWinner =
                  candidate.votesCount === highestVoteCount &&
                  status === "finished" &&
                  totalVotes > 0 &&
                  highestVoteCount > 0;

                return (
                  <Card
                    key={candidate.id}
                    className={isWinner ? "border-yellow-400 shadow-md" : ""}
                  >
                    <CardContent className="p-4">
                      <div className="mb-3 flex items-center gap-3">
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
                            <User className="size-5 text-muted-foreground" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="truncate font-medium">
                              {candidate.name}
                            </h3>
                            {isWinner && (
                              <Trophy className="size-4 shrink-0 text-amber-600" />
                            )}
                          </div>
                          {candidate.description && (
                            <p className="text-sm text-muted-foreground line-clamp-1">
                              {candidate.description}
                            </p>
                          )}
                        </div>
                        <div className="text-right flex-shrink-0">
                          <p className="text-xl font-semibold">
                            {candidate.votesCount}
                          </p>
                          <p className="text-sm text-muted-foreground">votes</p>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span className="text-muted-foreground">
                            Vote Share
                          </span>
                          <span className="font-bold">{percentage}%</span>
                        </div>
                        <div className="w-full bg-muted rounded-full h-3 overflow-hidden">
                          <div
                            className={`h-full transition-all ${
                              isWinner ? "bg-amber-500" : "bg-primary"
                            }`}
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
