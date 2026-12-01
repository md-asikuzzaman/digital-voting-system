import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  BadgeCheck,
  BarChart3,
  Calendar,
  CheckCircle,
} from "lucide-react";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { getEffectiveElectionStatus } from "@/lib/election";

export default async function VoterDashboard() {
  const session = await auth();

  if (!session || session.user?.role !== "voter") {
    redirect("/auth/login");
  }

  const [activeElections, upcomingElections] = await Promise.all([
    prisma.election.count({ where: { status: "active" } }),
    prisma.election.count({ where: { status: "upcoming" } }),
  ]);

  const voterProfile = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: {
      name: true,
      email: true,
      createdAt: true,
      faceStatus: true,
      faceProfile: { select: { id: true } },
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

  const votesSubmitted = votingHistory.length;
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
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
        <div className="grid gap-3 sm:grid-cols-3">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">
                    Active elections
                  </p>
                  <p className="mt-1 text-2xl font-semibold">
                    {activeElections}
                  </p>
                </div>
                <BarChart3 className="size-5 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">
                    Upcoming elections
                  </p>
                  <p className="mt-1 text-2xl font-semibold">
                    {upcomingElections}
                  </p>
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
                  <p className="mt-1 text-2xl font-semibold">
                    {votesSubmitted}
                  </p>
                </div>
                <CheckCircle className="size-5 text-muted-foreground" />
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="mt-4">
          <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-medium">Ready to vote?</p>
              <p className="text-sm text-muted-foreground">
                Browse available elections and cast your vote.
              </p>
            </div>
            <Link href="/elections">
              <Button>Browse elections</Button>
            </Link>
          </CardContent>
        </Card>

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
                        {voterProfile?.faceProfile
                          ? voterProfile.faceStatus
                          : "unverified"}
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
                  <p className="mt-1 font-medium">{votingHistory.length}</p>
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
                    const liveStatus = getEffectiveElectionStatus(
                      vote.election.status,
                      vote.election.endDate,
                    );

                    return (
                      <div key={vote.id} className="rounded-md border p-3">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <p className="font-medium">{vote.election.title}</p>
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

      </div>
    </main>
  );
}
