import { auth, signOut } from "@/lib/auth";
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
import Link from "next/link";
import { hasUserVoted } from "@/app/actions/vote";
import {
  BadgeCheck,
  BarChart3,
  Calendar,
  CheckCircle,
  LogOut,
  Users,
} from "lucide-react";
import { CountdownTimer } from "@/components/shared/CountdownTimer";
import { StatusBadge } from "@/components/shared/StatusBadge";

export default async function VoterDashboard() {
  const session = await auth();

  if (!session || session.user?.role !== "voter") {
    redirect("/auth/login");
  }

  // Fetch all elections and derive their live status from the dates
  const elections = await prisma.election.findMany({
    include: {
      candidates: true,
      _count: {
        select: { votes: true },
      },
    },
    orderBy: {
      startDate: "desc",
    },
  });

  const voterProfile = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      name: true,
      email: true,
      createdAt: true,
      faceStatus: true,
      votes: {
        orderBy: {
          createdAt: "desc",
        },
        include: {
          election: true,
          candidate: true,
        },
      },
    },
  });

  const votingHistory = voterProfile?.votes ?? [];

  const liveElections = elections
    .map((election) => ({
      ...election,
      effectiveStatus: election.status,
    }))
    .filter((election) => election.effectiveStatus !== "finished");

  // Check which elections the user has voted in
  const votedElectionIds = await Promise.all(
    liveElections.map(async (election) => {
      const voted = await hasUserVoted(election.id);
      return voted ? election.id : null;
    }),
  );

  const votedElections = new Set(votedElectionIds.filter(Boolean));

  // Calculate stats
  const activeElections = liveElections.filter(
    (e) => e.effectiveStatus === "active",
  ).length;
  const upcomingElections = liveElections.filter(
    (e) => e.effectiveStatus === "upcoming",
  ).length;
  const votesSubmitted = votedElections.size;
  const lastVote = votingHistory[0];

  return (
    <main className="min-h-screen bg-muted/30">
      <div className="border-b bg-background px-4 py-5 sm:px-6">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3">
                <div className="flex size-9 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <span className="text-sm font-semibold">
                    {session.user?.name?.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <h1 className="text-xl font-semibold tracking-tight">
                    Welcome, {session.user?.name || "Voter"}
                  </h1>
                  <p className="text-sm text-muted-foreground">
                    Your voting overview
                  </p>
                </div>
              </div>
            </div>

            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: "/" });
              }}
            >
              <Button
                type="submit"
                variant="outline"
                size="sm"
                className="gap-2"
              >
                <LogOut className="h-4 w-4" />
                Sign out
              </Button>
            </form>
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
        <div className="grid gap-3 sm:grid-cols-3">
          <Card>
            <CardContent className="flex items-center justify-between p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Active elections</p>
                  <p className="mt-1 text-2xl font-semibold">{activeElections}</p>
                </div>
                <BarChart3 className="size-5 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Upcoming elections</p>
                  <p className="mt-1 text-2xl font-semibold">{upcomingElections}</p>
                </div>
                <Calendar className="size-5 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">Ballots cast</p>
                  <p className="mt-1 text-2xl font-semibold">{votesSubmitted}</p>
                </div>
                <CheckCircle className="size-5 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="mt-4 grid gap-4 xl:grid-cols-[0.85fr_1.15fr]">
          <Card>
            <CardHeader className="px-4 pb-2 pt-4">
              <CardTitle className="text-base">Your profile</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 px-4 pb-4">
              <div className="flex items-center gap-4">
                <div className="flex size-10 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                  {session.user?.name?.charAt(0).toUpperCase() || "V"}
                </div>
                <div>
                  <p className="font-medium">
                    {voterProfile?.name || session.user?.name || "Voter"}
                  </p>
                  <p className="text-sm text-muted-foreground">
                    {voterProfile?.email || session.user?.email}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-3 rounded-md border p-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-medium">Face verification</p>
                  <p className="mt-1 flex items-center gap-1 text-sm text-muted-foreground">
                    {voterProfile?.faceStatus === "verified" ? (
                      <>
                        <BadgeCheck className="h-4 w-4 text-emerald-600" />
                        <span className="font-medium text-primary">
                          Verified
                        </span>
                      </>
                    ) : (
                      <span className="capitalize">
                        {voterProfile?.faceStatus || "pending"}
                      </span>
                    )}
                  </p>
                </div>
                <Link href="/profile">
                  <Button variant="outline" size="sm">
                    View profile
                  </Button>
                </Link>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-md bg-muted/60 p-3">
                  <p className="text-xs font-medium text-muted-foreground">
                    Member since
                  </p>
                  <p className="mt-1 font-medium">
                    {voterProfile?.createdAt
                      ? new Date(voterProfile.createdAt).toLocaleDateString(
                          "en-US",
                          {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          },
                        )
                      : "N/A"}
                  </p>
                </div>

                <div className="rounded-md bg-muted/60 p-3">
                  <p className="text-xs font-medium text-muted-foreground">
                    Ballots cast
                  </p>
                  <p className="mt-1 font-medium">
                    {votingHistory.length}
                  </p>
                </div>
              </div>

              <div className="rounded-md bg-muted/60 p-3">
                <p className="text-xs font-medium text-muted-foreground">
                  Last vote
                </p>
                {lastVote ? (
                  <div className="mt-2 space-y-1">
                    <p className="font-semibold text-gray-950">
                      {lastVote.election.title}
                    </p>
                    <p className="text-sm text-gray-600">
                      {lastVote.candidate.name}
                    </p>
                    <p className="text-xs text-gray-500">
                      {new Date(lastVote.createdAt).toLocaleString()}
                    </p>
                  </div>
                ) : (
                  <p className="mt-2 text-sm text-gray-600">
                    You have not cast a vote yet.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="px-4 pb-2 pt-4">
              <CardTitle className="text-base">Voting history</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4">
              {votingHistory.length === 0 ? (
                <div className="rounded-md border border-dashed py-10 text-center">
                  <CheckCircle className="mx-auto mb-2 size-6 text-muted-foreground" />
                  <p className="text-sm font-medium">No voting history yet</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Your ballots will appear here after you vote.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {votingHistory.slice(0, 5).map((vote) => {
                    const liveStatus = vote.election.status;

                    return (
                      <div
                        key={vote.id}
                        className="rounded-md border p-3"
                      >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <p className="font-medium">
                              {vote.election.title}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              Voted for {vote.candidate.name}
                            </p>
                            <p className="mt-1 text-xs text-muted-foreground">
                              {new Date(vote.createdAt).toLocaleString()}
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <StatusBadge status={liveStatus} />
                            <Link href={`/results/${vote.election.id}`}>
                              <Button variant="outline" size="sm">
                                View Results
                              </Button>
                            </Link>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

      <section className="mt-6 border-t pt-5">
        <div className="mb-4">
          <h2 className="text-lg font-semibold">Elections</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {elections.length === 0
              ? "No elections available at the moment"
              : `${elections.length} election${elections.length !== 1 ? "s" : ""} available for you to vote`}
          </p>
        </div>

        {liveElections.length === 0 ? (
          <Card>
            <CardContent className="py-10 text-center">
              <Users className="mx-auto mb-2 size-7 text-muted-foreground" />
              <p className="text-sm font-medium">
                No elections at the moment
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Check back later for active and upcoming elections
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {liveElections.map((election) => {
              const hasVoted = votedElections.has(election.id);
              const isActive = election.effectiveStatus === "active";
              const isUpcoming = election.effectiveStatus === "upcoming";

              return (
                <Card
                  key={election.id}
                  className="flex flex-col"
                >
                  <CardHeader className="px-4 pb-2 pt-4">
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-base">
                        {election.title}
                      </CardTitle>
                      <StatusBadge status={election.effectiveStatus} />
                    </div>
                    <CardDescription className="line-clamp-2">
                      {election.description || "No description provided"}
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="flex flex-1 flex-col justify-between px-4 pb-4">
                    <div className="mb-4 space-y-3">
                      {isUpcoming && (
                        <div className="overflow-hidden rounded-md">
                          <CountdownTimer
                            targetDate={election.startDate}
                            type="start"
                            status={election.effectiveStatus}
                          />
                        </div>
                      )}
                      {isActive && (
                        <div className="overflow-hidden rounded-md">
                          <CountdownTimer
                            targetDate={election.endDate}
                            type="end"
                            status={election.effectiveStatus}
                          />
                        </div>
                      )}

                      <div className="grid grid-cols-2 gap-2">
                        <div className="rounded-md bg-muted/60 p-3">
                          <p className="text-xs text-muted-foreground">
                            Candidates
                          </p>
                          <p className="mt-1 text-lg font-semibold">
                            {election.candidates.length}
                          </p>
                        </div>
                        <div className="rounded-md bg-muted/60 p-3">
                          <p className="text-xs text-muted-foreground">
                            Total Votes
                          </p>
                          <p className="mt-1 text-lg font-semibold">
                            {election._count.votes}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 border-t pt-3 text-sm">
                        <div>
                          <p className="text-xs text-muted-foreground">
                            Start
                          </p>
                          <p className="mt-1 font-medium">
                            {new Date(election.startDate).toLocaleDateString(
                              "en-US",
                              {
                                month: "short",
                                day: "numeric",
                              },
                            )}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-muted-foreground">
                            End
                          </p>
                          <p className="mt-1 font-medium">
                            {new Date(election.endDate).toLocaleDateString(
                              "en-US",
                              {
                                month: "short",
                                day: "numeric",
                              },
                            )}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2 border-t pt-3">
                      {hasVoted && (
                        <div className="flex items-center gap-2 rounded-md bg-muted/60 px-3 py-2">
                          <CheckCircle className="size-4 text-primary" />
                          <span className="text-sm font-medium">
                            You have voted
                          </span>
                        </div>
                      )}

                      <Link
                        href={`/elections/${election.id}`}
                        className="block"
                      >
                        <Button
                          className="w-full"
                          disabled={!isActive && !hasVoted && !isUpcoming}
                        >
                          {hasVoted
                            ? "View Results"
                            : isActive
                              ? "Vote Now"
                              : "View Details"}
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </section>
      </div>
    </main>
  );
}
