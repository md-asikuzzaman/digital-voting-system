import Link from "next/link";
import { auth } from "@/lib/auth";
import { getElectionStatus } from "@/lib/election";
import { prisma } from "@/lib/prisma";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Vote,
  Shield,
  CheckCircle2,
  TrendingUp,
  ArrowRight,
  BadgeCheck,
  Clock3,
} from "lucide-react";
import { StatusBadge } from "@/components/shared/StatusBadge";
import Screen from "@/components/Screen";

export default async function HomePage() {
  const session = await auth();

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
    take: 6,
  });

  const liveElections = elections
    .map((election) => ({
      ...election,
      effectiveStatus: getElectionStatus(election.startDate, election.endDate),
    }))
    .filter((election) => election.effectiveStatus !== "finished");

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-green-50">
      <Screen />
      <section className="relative overflow-hidden border-b border-emerald-100">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.16),transparent_35%),radial-gradient(circle_at_bottom_left,rgba(34,197,94,0.16),transparent_30%)]" />
        <div className="container relative mx-auto px-4 py-20 lg:py-24">
          <div className="grid gap-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/80 px-4 py-2 text-sm font-medium text-emerald-800 shadow-sm backdrop-blur">
                <BadgeCheck className="h-4 w-4" />
                Secure university voting platform
              </div>
              <h1 className="mt-6 text-5xl font-bold tracking-tight text-gray-950 md:text-6xl">
                Digital Voting System
              </h1>
              <p className="mt-6 text-lg leading-8 text-gray-600 md:text-xl">
                A clean, secure election flow for students and administrators.
                Verify by code, vote once, and follow every election with live
                status and transparent results.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                {session ? (
                  <>
                    <Link
                      href={
                        session.user?.role === "admin" ? "/admin" : "/dashboard"
                      }
                    >
                      <Button size="lg" className="gap-2">
                        Go to Dashboard
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Link href={`/elections/${elections[0]?.id || ""}`}>
                      <Button size="lg" variant="outline">
                        View Elections
                      </Button>
                    </Link>
                  </>
                ) : (
                  <>
                    <Link href="/auth/register">
                      <Button size="lg" className="gap-2">
                        Get Started
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Link href="/auth/login">
                      <Button size="lg" variant="outline">
                        Sign In
                      </Button>
                    </Link>
                  </>
                )}
              </div>
              <div className="mt-10 grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-emerald-100 bg-white/80 p-4 shadow-sm backdrop-blur">
                  <Shield className="h-5 w-5 text-emerald-700" />
                  <p className="mt-3 text-sm font-semibold text-gray-950">
                    Verified voting
                  </p>
                  <p className="mt-1 text-sm text-gray-600">
                    Email code protection for every ballot.
                  </p>
                </div>
                <div className="rounded-2xl border border-emerald-100 bg-white/80 p-4 shadow-sm backdrop-blur">
                  <Clock3 className="h-5 w-5 text-emerald-700" />
                  <p className="mt-3 text-sm font-semibold text-gray-950">
                    Live countdowns
                  </p>
                  <p className="mt-1 text-sm text-gray-600">
                    Start and end times update automatically.
                  </p>
                </div>
                <div className="rounded-2xl border border-emerald-100 bg-white/80 p-4 shadow-sm backdrop-blur">
                  <TrendingUp className="h-5 w-5 text-emerald-700" />
                  <p className="mt-3 text-sm font-semibold text-gray-950">
                    Transparent results
                  </p>
                  <p className="mt-1 text-sm text-gray-600">
                    Results appear as soon as voting ends.
                  </p>
                </div>
              </div>
            </div>

            <Card className="border-emerald-100 bg-white/90 shadow-2xl backdrop-blur">
              <CardHeader className="border-b border-emerald-50 bg-emerald-50/50">
                <CardTitle className="text-2xl">Election Snapshot</CardTitle>
                <CardDescription>
                  A quick look at what is happening right now.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 p-6">
                <div className="grid grid-cols-2 gap-4">
                  <div className="rounded-2xl bg-emerald-50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Live Elections
                    </p>
                    <p className="mt-2 text-3xl font-bold text-emerald-700">
                      {liveElections.length}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-green-50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-gray-500">
                      Total Votes
                    </p>
                    <p className="mt-2 text-3xl font-bold text-green-700">
                      {elections.reduce(
                        (sum, election) => sum + election._count.votes,
                        0,
                      )}
                    </p>
                  </div>
                </div>

                {liveElections[0] ? (
                  <div className="rounded-2xl border border-emerald-100 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-medium text-gray-500">
                          Featured election
                        </p>
                        <p className="mt-1 font-semibold text-gray-950">
                          {liveElections[0].title}
                        </p>
                      </div>
                      <StatusBadge status={liveElections[0].effectiveStatus} />
                    </div>
                    <p className="mt-3 line-clamp-2 text-sm text-gray-600">
                      {liveElections[0].description ||
                        "No description provided"}
                    </p>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-dashed border-emerald-200 p-6 text-center text-sm text-gray-600">
                    No elections are currently available.
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
      {/* Features Section */}
      <section className="py-16 lg:py-20">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center text-gray-950 mb-12">
            Why Choose Our Platform?
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="border-emerald-100 shadow-sm">
              <CardHeader>
                <Shield className="h-10 w-10 mb-2 text-emerald-700" />
                <CardTitle>Secure</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  End-to-end encryption and secure authentication protect your
                  vote
                </p>
              </CardContent>
            </Card>

            <Card className="border-emerald-100 shadow-sm">
              <CardHeader>
                <CheckCircle2 className="h-10 w-10 mb-2 text-emerald-700" />
                <CardTitle>One Vote</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Database-level constraints ensure each user votes only once
                </p>
              </CardContent>
            </Card>

            <Card className="border-emerald-100 shadow-sm">
              <CardHeader>
                <Vote className="h-10 w-10 mb-2 text-emerald-700" />
                <CardTitle>Easy to Use</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Intuitive interface makes voting simple and accessible
                </p>
              </CardContent>
            </Card>

            <Card className="border-emerald-100 shadow-sm">
              <CardHeader>
                <TrendingUp className="h-10 w-10 mb-2 text-emerald-700" />
                <CardTitle>Real-time Results</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  View live statistics and results as soon as elections close
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
      {/* Active Elections Section */}
      {!session && liveElections.length > 0 && (
        <section className="py-16 bg-white/70 border-y border-emerald-100">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-3xl font-bold text-gray-950">
                  Active & Upcoming Elections
                </h2>
                <p className="text-muted-foreground mt-2">
                  Browse current elections and cast your vote
                </p>
              </div>
              {session && (
                <Link href="/dashboard">
                  <Button variant="outline">View All</Button>
                </Link>
              )}
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {liveElections.map((election) => {
                return (
                  <Card
                    key={election.id}
                    className="border-emerald-100 shadow-sm hover:shadow-md transition-shadow"
                  >
                    <CardHeader>
                      <div className="flex items-start justify-between mb-2">
                        <CardTitle className="text-xl">
                          {election.title}
                        </CardTitle>
                        <StatusBadge status={election.effectiveStatus} />
                      </div>
                      <CardDescription className="line-clamp-2">
                        {election.description || "No description provided"}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                        <div>
                          <p className="text-muted-foreground">Candidates</p>
                          <p className="font-bold">
                            {election.candidates.length}
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Votes Cast</p>
                          <p className="font-bold">{election._count.votes}</p>
                        </div>
                      </div>
                      <Link href={`/elections/${election.id}`}>
                        <Button
                          variant={
                            election.effectiveStatus === "active"
                              ? "default"
                              : "outline"
                          }
                          className="w-full"
                        >
                          {election.effectiveStatus === "active"
                            ? "Vote Now"
                            : "View Details"}
                        </Button>
                      </Link>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>
      )}
      {/* CTA Section */}
      {!session && (
        <section className="py-16">
          <div className="container mx-auto px-4">
            <Card className="overflow-hidden border-emerald-100 bg-gradient-to-r from-emerald-700 via-green-700 to-teal-700 text-white shadow-2xl">
              <CardContent className="py-12 text-center">
                <h2 className="text-3xl font-bold mb-4">
                  Ready to Make Your Voice Heard?
                </h2>
                <p className="text-lg mb-8 opacity-90">
                  Join thousands of voters using our secure platform
                </p>
                <div className="flex gap-4 justify-center">
                  <Link href="/auth/register">
                    <Button size="lg" variant="secondary">
                      Create Account
                    </Button>
                  </Link>
                  <Link href="/auth/login">
                    <Button
                      size="lg"
                      variant="outline"
                      className="bg-transparent text-white border-white/70 hover:bg-white/10"
                    >
                      Sign In
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>
      )}
    </div>
  );
}
