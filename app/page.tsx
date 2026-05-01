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
import { Vote, Shield, CheckCircle2, TrendingUp } from "lucide-react";
import { StatusBadge } from "@/components/shared/StatusBadge";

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
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-primary/10 to-background py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-5xl font-bold mb-6">Digital Voting System</h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Secure, transparent, and easy-to-use online voting platform. Cast
            your vote and make your voice heard.
          </p>
          <div className="flex gap-4 justify-center">
            {session ? (
              <>
                <Link
                  href={
                    session.user?.role === "admin" ? "/admin" : "/dashboard"
                  }
                >
                  <Button size="lg">Go to Dashboard</Button>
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
                  <Button size="lg">Get Started</Button>
                </Link>
                <Link href="/auth/login">
                  <Button size="lg" variant="outline">
                    Sign In
                  </Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center mb-12">
            Why Choose Our Platform?
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader>
                <Shield className="h-10 w-10 mb-2 text-primary" />
                <CardTitle>Secure</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  End-to-end encryption and secure authentication protect your
                  vote
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CheckCircle2 className="h-10 w-10 mb-2 text-primary" />
                <CardTitle>One Vote</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Database-level constraints ensure each user votes only once
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <Vote className="h-10 w-10 mb-2 text-primary" />
                <CardTitle>Easy to Use</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Intuitive interface makes voting simple and accessible
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <TrendingUp className="h-10 w-10 mb-2 text-primary" />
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
      {liveElections.length > 0 && (
        <section className="py-16 bg-muted/50">
          <div className="container mx-auto px-4">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-3xl font-bold">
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
                  <Card key={election.id}>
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
            <Card className="bg-primary text-primary-foreground">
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
                      className="bg-transparent"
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
