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
import { Button } from "@/components/ui/button";
import { hasUserVoted } from "@/app/actions/vote";
import { VoteButton } from "./_components/VoteButton";
import { User, CheckCircle2 } from "lucide-react";
import Image from "next/image";
import { CountdownTimer } from "@/components/shared/CountdownTimer";
import { StatusBadge } from "@/components/shared/StatusBadge";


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

  const status = election.status;
  const userHasVoted = await hasUserVoted(election.id);
  const isActive = status === "active";
  const voter = session.user?.role === "voter"
    ? await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { faceStatus: true },
      })
    : null;
  const canVote =
    isActive &&
    !userHasVoted &&
    session.user?.role === "voter" &&
    voter?.faceStatus === "verified";

  return (
    <main className="min-h-screen bg-muted/30">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
        <Link href={session.user?.role === "admin" ? "/admin" : "/dashboard"}>
          <Button variant="ghost" size="sm" className="mb-3 -ml-2">
            ← Back to Dashboard
          </Button>
        </Link>

        <Card className="mb-5 overflow-hidden">
          <CardContent className="p-4 sm:p-5">
            {userHasVoted && (
              <Card className="mb-4 border-primary/20 bg-primary/5 shadow-none">
                <CardContent className="py-3">
                  <div className="flex items-center gap-2 text-primary">
                    <CheckCircle2 className="h-5 w-5" />
                    <p className="font-medium">
                      You have already voted in this election
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
            <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
              <div className="flex-1">
                <div className="mb-2 flex flex-wrap items-center gap-2">
                  <h1 className="text-2xl font-semibold tracking-tight">
                    {election.title}
                  </h1>
                  <StatusBadge status={status} />
                </div>
                <p className="mb-4 max-w-3xl text-sm text-muted-foreground">
                  {election.description || "No description provided"}
                </p>

                {status === "upcoming" && (
                  <div className="mb-5">
                    <CountdownTimer
                      targetDate={election.startDate}
                      type="start"
                      status={status}
                    />
                  </div>
                )}
                {status === "active" && (
                  <div className="mb-5">
                    <CountdownTimer
                      targetDate={election.endDate}
                      type="end"
                      status={status}
                    />
                  </div>
                )}

                <div className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
                  <div className="rounded-md bg-muted/60 p-3">
                    <p className="text-xs text-muted-foreground">
                      Start Date
                    </p>
                    <p className="mt-1 font-medium">
                      {new Date(election.startDate).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="rounded-md bg-muted/60 p-3">
                    <p className="text-xs text-muted-foreground">
                      End Date
                    </p>
                    <p className="mt-1 font-medium">
                      {new Date(election.endDate).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="rounded-md bg-muted/60 p-3">
                    <p className="text-xs text-muted-foreground">
                      Candidates
                    </p>
                    <p className="mt-1 font-medium">
                      {election.candidates.length}
                    </p>
                  </div>
                  <div className="rounded-md bg-muted/60 p-3">
                    <p className="text-xs text-muted-foreground">
                      Total Votes
                    </p>
                    <p className="mt-1 font-medium">
                      {election._count.votes}
                    </p>
                  </div>
                </div>
              </div>

              {!isActive && (
                <Card className="shadow-none lg:max-w-sm">
                  <CardContent className="py-3">
                    <p className="text-sm text-muted-foreground">
                      {status === "upcoming"
                        ? "This election has not started yet"
                        : "This election has ended"}
                    </p>
                  </CardContent>
                </Card>
              )}
            </div>
          </CardContent>
        </Card>

        <div>
          <h2 className="mb-3 text-base font-semibold">
            Candidates ({election.candidates.length})
          </h2>
          {election.candidates.length === 0 ? (
            <Card>
              <CardContent className="py-10 text-center">
                <p className="text-sm text-muted-foreground">
                  No candidates have been added to this election yet.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
              {election.candidates.map((candidate) => (
                <Card key={candidate.id} className="overflow-hidden">
                  <CardHeader className="p-0">
                    {candidate.imageUrl ? (
                      <div className="relative h-40 w-full bg-muted">
                        <Image
                          src={candidate.imageUrl}
                          alt={candidate.name}
                          fill
                          className="object-cover"
                        />
                      </div>
                    ) : (
                      <div className="flex h-40 w-full items-center justify-center bg-muted">
                        <User className="size-10 text-muted-foreground" />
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
                    {status === "finished" && (
                      <div className="mb-3 inline-flex rounded-full border border-slate-200 bg-slate-100 px-3 py-1 text-sm font-medium text-slate-700 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300">
                        {candidate._count.votes} votes
                      </div>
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

        {session.user?.role === "voter" &&
          voter?.faceStatus !== "verified" &&
          isActive &&
          !userHasVoted && (
            <Card className="mb-5 shadow-none">
              <CardContent className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-sm text-muted-foreground">
                  Admin-approved face verification is required before voting.
                </p>
                <Link href="/profile">
                  <Button variant="outline" size="sm">
                    Go to profile
                  </Button>
                </Link>
              </CardContent>
            </Card>
          )}

        {status === "finished" && (
          <div className="mt-8 text-center">
            <Link href={`/results/${election.id}`}>
              <Button size="lg">View Full Results</Button>
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}
