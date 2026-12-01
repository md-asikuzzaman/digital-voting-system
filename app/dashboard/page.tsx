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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-emerald-50">
      {/* Header Section */}
      <div className="bg-gradient-to-r from-emerald-600 via-green-600 to-teal-700 text-white py-12 px-4 shadow-lg">
        <div className="container mx-auto">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="mb-2 flex items-center gap-2">
                <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
                  <span className="text-lg font-bold">
                    {session.user?.name?.charAt(0).toUpperCase()}
                  </span>
                </div>
                <div>
                  <h1 className="text-4xl font-bold">
                    Welcome back, {session.user?.name || "Voter"}!
                  </h1>
                </div>
              </div>
              <p className="text-emerald-50 text-lg mt-2">
                Your secure voting dashboard - Cast your vote and stay informed
              </p>
            </div>

            {/* Logout Button */}
            <form
              action={async () => {
                "use server";
                await signOut({ redirectTo: "/" });
              }}
            >
              <Button
                type="submit"
                className="flex items-center gap-2 bg-white text-emerald-700 hover:bg-emerald-50 font-semibold shadow-lg"
              >
                <LogOut className="h-4 w-4" />
                Logout
              </Button>
            </form>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="container mx-auto px-4 -mt-8 relative z-10 mb-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow bg-white">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium">
                    Active Elections
                  </p>
                  <p className="text-3xl font-bold text-emerald-700 mt-1">
                    {activeElections}
                  </p>
                </div>
                <div className="w-12 h-12 rounded-lg bg-emerald-100 flex items-center justify-center">
                  <BarChart3 className="h-6 w-6 text-emerald-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow bg-white">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium">
                    Upcoming Elections
                  </p>
                  <p className="text-3xl font-bold text-green-700 mt-1">
                    {upcomingElections}
                  </p>
                </div>
                <div className="w-12 h-12 rounded-lg bg-green-100 flex items-center justify-center">
                  <Calendar className="h-6 w-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="border-0 shadow-lg hover:shadow-xl transition-shadow bg-white">
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm font-medium">
                    Votes Submitted
                  </p>
                  <p className="text-3xl font-bold text-teal-700 mt-1">
                    {votesSubmitted}
                  </p>
                </div>
                <div className="w-12 h-12 rounded-lg bg-teal-100 flex items-center justify-center">
                  <CheckCircle className="h-6 w-6 text-teal-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Profile + History Section */}
      <div className="container mx-auto px-4 mb-12">
        <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
          <Card className="border-emerald-100 shadow-lg overflow-hidden">
            <div className="h-1 bg-gradient-to-r from-emerald-600 via-green-600 to-teal-600" />
            <CardHeader>
              <CardTitle className="text-2xl">Profile</CardTitle>
              <CardDescription>
                Your voter identity and account details.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex items-center gap-4">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-600 text-xl font-bold text-white shadow-md">
                  {session.user?.name?.charAt(0).toUpperCase() || "V"}
                </div>
                <div>
                  <p className="text-lg font-semibold text-gray-950">
                    {voterProfile?.name || session.user?.name || "Voter"}
                  </p>
                  <p className="text-sm text-gray-600">
                    {voterProfile?.email || session.user?.email}
                  </p>
                </div>
              </div>

              <div className="flex flex-col gap-3 rounded-xl border border-emerald-100 bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm font-semibold text-gray-950">
                    Face verification
                  </p>
                  <p className="mt-1 flex items-center gap-1 text-sm text-gray-600">
                    {voterProfile?.faceStatus === "verified" ? (
                      <>
                        <BadgeCheck className="h-4 w-4 text-emerald-600" />
                        <span className="font-medium text-emerald-700">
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
                <div className="rounded-xl border border-emerald-100 bg-emerald-50/70 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Member since
                  </p>
                  <p className="mt-1 font-semibold text-gray-950">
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

                <div className="rounded-xl border border-green-100 bg-green-50/70 p-4">
                  <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                    Ballots cast
                  </p>
                  <p className="mt-1 font-semibold text-gray-950">
                    {votingHistory.length}
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-teal-100 bg-teal-50/70 p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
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

          <Card className="border-emerald-100 shadow-lg overflow-hidden">
            <div className="h-1 bg-gradient-to-r from-amber-500 via-yellow-500 to-lime-500" />
            <CardHeader>
              <CardTitle className="text-2xl">Voting History</CardTitle>
              <CardDescription>
                Recent votes you have submitted across elections.
              </CardDescription>
            </CardHeader>
            <CardContent>
              {votingHistory.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-gray-200 bg-gray-50/60 py-14 text-center">
                  <CheckCircle className="mx-auto mb-4 h-10 w-10 text-emerald-400" />
                  <p className="text-lg font-semibold text-gray-900">
                    No voting history yet
                  </p>
                  <p className="mt-2 text-sm text-gray-600">
                    Your submitted ballots will appear here after you vote.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {votingHistory.slice(0, 5).map((vote) => {
                    const liveStatus = vote.election.status;

                    return (
                      <div
                        key={vote.id}
                        className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm transition-shadow hover:shadow-md"
                      >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <p className="font-semibold text-gray-950">
                              {vote.election.title}
                            </p>
                            <p className="text-sm text-gray-600">
                              Voted for {vote.candidate.name}
                            </p>
                            <p className="mt-1 text-xs text-gray-500">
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

      {/* Elections Section */}
      <div className="container mx-auto px-4 pb-16">
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Elections</h2>
          <p className="text-gray-600">
            {elections.length === 0
              ? "No elections available at the moment"
              : `${elections.length} election${elections.length !== 1 ? "s" : ""} available for you to vote`}
          </p>
        </div>

        {liveElections.length === 0 ? (
          <Card className="border-0 shadow-md">
            <CardContent className="py-16 text-center">
              <Users className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-600 text-lg font-medium">
                No elections at the moment
              </p>
              <p className="text-gray-500 mt-2">
                Check back later for active and upcoming elections
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {liveElections.map((election) => {
              const hasVoted = votedElections.has(election.id);
              const isActive = election.effectiveStatus === "active";
              const isUpcoming = election.effectiveStatus === "upcoming";

              return (
                <Card
                  key={election.id}
                  className={`flex flex-col border-0 shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden group ${
                    isActive ? "ring-2 ring-emerald-200" : ""
                  }`}
                >
                  <div
                    className={`h-1 ${
                      isActive
                        ? "bg-emerald-600"
                        : isUpcoming
                          ? "bg-amber-500"
                          : "bg-red-500"
                    }`}
                  ></div>

                  <CardHeader>
                    <div className="flex items-start justify-between mb-2 gap-2">
                      <CardTitle className="text-xl text-gray-900 flex-1 group-hover:text-emerald-700 transition-colors">
                        {election.title}
                      </CardTitle>
                      <StatusBadge status={election.effectiveStatus} />
                    </div>
                    <CardDescription className="line-clamp-2 text-gray-600">
                      {election.description || "No description provided"}
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="flex-1 flex flex-col justify-between">
                    <div className="space-y-4 mb-6">
                      {isUpcoming && (
                        <div className="rounded-lg overflow-hidden">
                          <CountdownTimer
                            targetDate={election.startDate}
                            type="start"
                            status={election.effectiveStatus}
                          />
                        </div>
                      )}
                      {isActive && (
                        <div className="rounded-lg overflow-hidden">
                          <CountdownTimer
                            targetDate={election.endDate}
                            type="end"
                            status={election.effectiveStatus}
                          />
                        </div>
                      )}

                      <div className="grid grid-cols-2 gap-3 pt-2">
                        <div className="bg-emerald-50 rounded-lg p-3 border border-emerald-100">
                          <p className="text-xs font-medium text-gray-600 uppercase tracking-wide">
                            Candidates
                          </p>
                          <p className="text-2xl font-bold text-emerald-700 mt-1">
                            {election.candidates.length}
                          </p>
                        </div>
                        <div className="bg-green-50 rounded-lg p-3 border border-green-100">
                          <p className="text-xs font-medium text-gray-600 uppercase tracking-wide">
                            Total Votes
                          </p>
                          <p className="text-2xl font-bold text-green-700 mt-1">
                            {election._count.votes}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-sm border-t border-gray-100 pt-3">
                        <div>
                          <p className="text-xs text-gray-500 font-medium">
                            START
                          </p>
                          <p className="font-semibold text-gray-900 mt-1">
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
                          <p className="text-xs text-gray-500 font-medium">
                            END
                          </p>
                          <p className="font-semibold text-gray-900 mt-1">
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

                    <div className="space-y-2 border-t border-gray-100 pt-4">
                      {hasVoted && (
                        <div className="flex items-center gap-2 px-3 py-2 bg-emerald-50 rounded-lg border border-emerald-200">
                          <CheckCircle className="h-4 w-4 text-emerald-600" />
                          <span className="text-sm font-medium text-emerald-700">
                            You have voted
                          </span>
                        </div>
                      )}

                      <Link
                        href={`/elections/${election.id}`}
                        className="block"
                      >
                        <Button
                          className={`w-full font-semibold transition-all ${
                            isActive && !hasVoted
                              ? "bg-emerald-600 hover:bg-emerald-700 text-white shadow-md hover:shadow-lg"
                              : "bg-gray-100 hover:bg-gray-200 text-gray-900"
                          }`}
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
      </div>
    </div>
  );
}
