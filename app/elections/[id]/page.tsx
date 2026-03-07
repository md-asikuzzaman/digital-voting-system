import Link from "next/link";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect, notFound } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { hasUserVoted } from "@/app/actions/vote";
import { VoteButton } from "./_components/VoteButton";
import { User, CheckCircle2 } from "lucide-react";
import Image from "next/image";
import { CountdownTimer } from "@/components/shared/CountdownTimer";

export default async function ElectionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  const { id } = await params;

  if (!session) {
    redirect(`/auth/login?callbackUrl=/elections/${id}`);
  }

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

  const userHasVoted = await hasUserVoted(election.id);
  const isActive = election.status === "active";
  const canVote = isActive && !userHasVoted && session.user?.role === "voter";

  return (
    <div className="container mx-auto py-8 px-4">
      {/* Election Header */}
      <div className="mb-8">
        <Link href={session.user?.role === "admin" ? "/admin" : "/dashboard"}>
          <Button variant="ghost" size="sm" className="mb-4">
            ← Back to Dashboard
          </Button>
        </Link>

        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-bold">{election.title}</h1>
              <Badge
                variant={
                  election.status === "active"
                    ? "default"
                    : election.status === "upcoming"
                      ? "secondary"
                      : "outline"
                }
              >
                {election.status}
              </Badge>
            </div>
            <p className="text-muted-foreground mb-4">
              {election.description || "No description provided"}
            </p>

            {/* Countdown Timer */}
            {election.status === "upcoming" && (
              <div className="mb-4">
                <CountdownTimer
                  targetDate={election.startDate}
                  type="start"
                  status={election.status}
                />
              </div>
            )}
            {election.status === "active" && (
              <div className="mb-4">
                <CountdownTimer
                  targetDate={election.endDate}
                  type="end"
                  status={election.status}
                />
              </div>
            )}

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground">Start Date</p>
                <p className="font-medium">
                  {new Date(election.startDate).toLocaleDateString()}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">End Date</p>
                <p className="font-medium">
                  {new Date(election.endDate).toLocaleDateString()}
                </p>
              </div>
              <div>
                <p className="text-muted-foreground">Candidates</p>
                <p className="font-medium">{election.candidates.length}</p>
              </div>
              <div>
                <p className="text-muted-foreground">Total Votes</p>
                <p className="font-medium">{election._count.votes}</p>
              </div>
            </div>
          </div>
        </div>

        {userHasVoted && (
          <Card className="bg-green-50 dark:bg-green-950 border-green-200 dark:border-green-800">
            <CardContent className="py-4">
              <div className="flex items-center gap-2 text-green-700 dark:text-green-300">
                <CheckCircle2 className="h-5 w-5" />
                <p className="font-medium">
                  You have already voted in this election
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {!isActive && (
          <Card className="bg-yellow-50 dark:bg-yellow-950 border-yellow-200 dark:border-yellow-800">
            <CardContent className="py-4">
              <p className="text-yellow-700 dark:text-yellow-300">
                {election.status === "upcoming"
                  ? "This election has not started yet"
                  : "This election has ended"}
              </p>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Candidates Section */}
      <div>
        <h2 className="text-2xl font-bold mb-4">
          Candidates ({election.candidates.length})
        </h2>
        {election.candidates.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">
                No candidates have been added to this election yet.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {election.candidates.map((candidate) => (
              <Card key={candidate.id} className="overflow-hidden">
                <CardHeader className="p-0">
                  {candidate.imageUrl ? (
                    <div className="relative w-full h-48 bg-muted">
                      <Image
                        src={candidate.imageUrl}
                        alt={candidate.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div className="w-full h-48 bg-muted flex items-center justify-center">
                      <User className="h-16 w-16 text-muted-foreground" />
                    </div>
                  )}
                </CardHeader>
                <CardContent className="p-4">
                  <CardTitle className="text-lg mb-2">
                    {candidate.name}
                  </CardTitle>
                  {candidate.description && (
                    <CardDescription className="mb-4">
                      {candidate.description}
                    </CardDescription>
                  )}
                  {election.status === "finished" && (
                    <Badge variant="secondary" className="mb-3">
                      {candidate.votesCount} votes
                    </Badge>
                  )}
                  {canVote ? (
                    <VoteButton
                      candidateId={candidate.id}
                      candidateName={candidate.name}
                      electionId={election.id}
                    />
                  ) : (
                    <Button disabled className="w-full">
                      {userHasVoted
                        ? "Already Voted"
                        : !isActive
                          ? "Voting Closed"
                          : "Cannot Vote"}
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* View Results Link */}
      {election.status === "finished" && (
        <div className="mt-8 text-center">
          <Link href={`/results/${election.id}`}>
            <Button size="lg">View Full Results</Button>
          </Link>
        </div>
      )}
    </div>
  );
}
