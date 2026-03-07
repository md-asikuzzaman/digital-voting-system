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
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Trophy, User } from "lucide-react";
import Image from "next/image";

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
        orderBy: { votesCount: "desc" },
      },
      _count: {
        select: { votes: true },
      },
    },
  });

  if (!election) {
    notFound();
  }

  const totalVotes = election._count.votes;

  // Find the highest vote count
  const highestVoteCount = election.candidates[0]?.votesCount || 0;

  // Find all candidates with the highest vote count (for tie detection)
  const winners = election.candidates.filter(
    (c) => c.votesCount === highestVoteCount && highestVoteCount > 0,
  );

  const isTied = winners.length > 1;

  return (
    <div className="container mx-auto py-8 px-4">
      {/* Header */}
      <div className="mb-8">
        <Link href={session?.user?.role === "admin" ? "/admin" : "/dashboard"}>
          <Button variant="ghost" size="sm" className="mb-4">
            ← Back to Dashboard
          </Button>
        </Link>

        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-bold">Election Results</h1>
              <Badge
                variant={
                  election.status === "finished" ? "outline" : "secondary"
                }
              >
                {election.status}
              </Badge>
            </div>
            <h2 className="text-xl text-muted-foreground mb-4">
              {election.title}
            </h2>
            <div className="flex gap-6 text-sm">
              <div>
                <span className="text-muted-foreground">Total Votes: </span>
                <span className="font-bold text-lg">{totalVotes}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Candidates: </span>
                <span className="font-bold text-lg">
                  {election.candidates.length}
                </span>
              </div>
            </div>
          </div>
        </div>

        {election.status !== "finished" && (
          <Card className="bg-yellow-50 dark:bg-yellow-950 border-yellow-200 dark:border-yellow-800 mb-6">
            <CardContent className="py-4">
              <p className="text-yellow-700 dark:text-yellow-300">
                {election.status === "active"
                  ? "⚠️ Election is still active. Results shown here are preliminary."
                  : "⚠️ Election has not started yet. No results available."}
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Winner Card */}
      {election.status === "finished" &&
        winners.length > 0 &&
        totalVotes > 0 && (
          <Card className="mb-8 border-yellow-400 bg-gradient-to-br from-yellow-50 to-yellow-100 dark:from-yellow-950 dark:to-yellow-900">
            <CardHeader>
              <div className="flex items-center gap-2 mb-2">
                <Trophy className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
                <CardTitle className="text-2xl">
                  {isTied ? `Tied (${winners.length} Candidates)` : "Winner"}
                </CardTitle>
              </div>
              {isTied && (
                <CardDescription className="text-base text-yellow-700 dark:text-yellow-300">
                  Multiple candidates have tied with the highest vote count
                </CardDescription>
              )}
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {winners.map((winner) => (
                  <div key={winner.id} className="flex items-center gap-4">
                    {winner.imageUrl ? (
                      <div className="relative w-20 h-20 rounded-full overflow-hidden">
                        <Image
                          src={winner.imageUrl}
                          alt={winner.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                    ) : (
                      <div className="w-20 h-20 rounded-full bg-muted flex items-center justify-center">
                        <User className="h-10 w-10 text-muted-foreground" />
                      </div>
                    )}
                    <div className="flex-1">
                      <h3 className="text-2xl font-bold">{winner.name}</h3>
                      <p className="text-lg font-semibold text-yellow-700 dark:text-yellow-300">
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
        <h2 className="text-2xl font-bold mb-4">All Candidates</h2>
        {election.candidates.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">
                No candidates in this election.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {election.candidates.map((candidate, index) => {
              const percentage =
                totalVotes > 0
                  ? Math.round((candidate.votesCount / totalVotes) * 100)
                  : 0;

              // Check if this candidate is a winner (has the highest vote count)
              const isWinner =
                candidate.votesCount === highestVoteCount &&
                election.status === "finished" &&
                totalVotes > 0 &&
                highestVoteCount > 0;

              return (
                <Card
                  key={candidate.id}
                  className={isWinner ? "border-yellow-400" : ""}
                >
                  <CardContent className="p-6">
                    <div className="flex items-center gap-4 mb-4">
                      {candidate.imageUrl ? (
                        <div className="relative w-16 h-16 rounded-full overflow-hidden flex-shrink-0">
                          <Image
                            src={candidate.imageUrl}
                            alt={candidate.name}
                            fill
                            className="object-cover"
                          />
                        </div>
                      ) : (
                        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center flex-shrink-0">
                          <User className="h-8 w-8 text-muted-foreground" />
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className="text-xl font-bold truncate">
                            {candidate.name}
                          </h3>
                          {isWinner && (
                            <Trophy className="h-5 w-5 text-yellow-600 flex-shrink-0" />
                          )}
                        </div>
                        {candidate.description && (
                          <p className="text-sm text-muted-foreground line-clamp-1">
                            {candidate.description}
                          </p>
                        )}
                      </div>
                      <div className="text-right flex-shrink-0">
                        <p className="text-2xl font-bold">
                          {candidate.votesCount}
                        </p>
                        <p className="text-sm text-muted-foreground">votes</p>
                      </div>
                    </div>

                    {/* Progress Bar */}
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
                            isWinner ? "bg-yellow-500" : "bg-primary"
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
  );
}
