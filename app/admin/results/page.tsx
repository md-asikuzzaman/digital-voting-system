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
import Link from "next/link";
import { Progress } from "@/components/ui/progress";
import Image from "next/image";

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
    <div className="container mx-auto py-8 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Election Results</h1>
        <p className="text-muted-foreground">
          View results and vote counts for all elections.
        </p>
      </div>

      {elections.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground text-lg mb-4">
              No elections found.
            </p>
            <Link href="/admin/elections">
              <Button>Create Election</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-8">
          {elections.map((election) => {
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
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <CardTitle className="text-2xl">
                        {election.title}
                      </CardTitle>
                      <CardDescription className="mt-1">
                        {election.description || "No description provided"}
                      </CardDescription>
                    </div>
                    <Badge
                      variant={
                        election.status === "active"
                          ? "default"
                          : election.status === "finished"
                            ? "outline"
                            : "secondary"
                      }
                    >
                      {election.status}
                    </Badge>
                  </div>
                  <div className="flex gap-6 text-sm mt-4">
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
                    <div className="text-center py-8">
                      <p className="text-muted-foreground">
                        No candidates registered for this election.
                      </p>
                      <Link href={`/admin/elections/${election.id}`}>
                        <Button variant="outline" className="mt-4">
                          Add Candidates
                        </Button>
                      </Link>
                    </div>
                  ) : totalVotes === 0 ? (
                    <div className="text-center py-8">
                      <p className="text-muted-foreground">
                        No votes cast yet. Results will appear once voting
                        begins.
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-6">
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
                            className={`p-4 rounded-lg border-2 ${
                              isWinner
                                ? "border-yellow-400 bg-yellow-50 dark:bg-yellow-950/20"
                                : "border-transparent bg-muted/50"
                            }`}
                          >
                            <div className="flex items-center gap-4 mb-3">
                              <div className="text-2xl font-bold text-muted-foreground w-8">
                                #{index + 1}
                              </div>
                              {candidate.imageUrl ? (
                                <div className="relative w-12 h-12 rounded-full overflow-hidden flex-shrink-0">
                                  <Image
                                    src={candidate.imageUrl}
                                    alt={candidate.name}
                                    fill
                                    className="object-cover"
                                  />
                                </div>
                              ) : (
                                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                                  <span className="text-white text-lg font-bold">
                                    {candidate.name.charAt(0).toUpperCase()}
                                  </span>
                                </div>
                              )}
                              <div className="flex-1">
                                <div className="flex items-center gap-2">
                                  <h3 className="font-semibold text-lg">
                                    {candidate.name}
                                  </h3>
                                  {isWinner && (
                                    <Badge className="bg-yellow-500 text-white">
                                      {isTied ? "🤝 Tied" : "🏆 Winner"}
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
                                <div className="text-2xl font-bold">
                                  {voteCount}
                                </div>
                                <div className="text-sm text-muted-foreground">
                                  {percentage.toFixed(1)}%
                                </div>
                              </div>
                            </div>
                            <Progress value={percentage} className="h-2" />
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div className="flex gap-3 mt-6">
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
    </div>
  );
}
