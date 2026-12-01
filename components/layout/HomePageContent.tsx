import Link from "next/link";
import { ArrowRight, Check, ShieldCheck } from "lucide-react";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Footer from "./Footer";
import { HomeProfileShortcut } from "./HomeProfileShortcut";

type HomeElection = {
  id: string;
  title: string;
  description: string | null;
  status: "upcoming" | "active" | "finished";
  candidatesCount: number;
  votesCount: number;
};

export function HomePageContent({
  user,
  totalVotes,
  availableElectionCount,
  elections,
}: {
  user: { name?: string | null; role?: string | null } | null;
  totalVotes: number;
  availableElectionCount: number;
  elections: HomeElection[];
}) {
  const availableElections = elections.filter(
    (election) => election.status !== "finished",
  );
  const dashboardHref = user?.role === "admin" ? "/admin" : "/dashboard";

  return (
    <>
      <main className="min-h-[calc(100vh-3.5rem)] bg-background">
        <section className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[1.4fr_0.8fr] lg:py-12">
          <div className="flex flex-col justify-center">
            <div className="mb-3 inline-flex w-fit items-center gap-2 rounded-md bg-primary/10 px-2.5 py-1.5 text-sm font-medium text-primary">
              <ShieldCheck className="size-4" />
              Secure digital elections
            </div>
            <h1 className="max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
              A clear, secure way to make your vote count.
            </h1>
            <p className="mt-3 max-w-xl text-muted-foreground">
              Review election information, verify your voter profile, and cast
              one ballot in each active election.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {user ? (
                <>
                  <Link href={dashboardHref}>
                    <Button className="gap-2">
                      Go to dashboard
                      <ArrowRight className="size-4" />
                    </Button>
                  </Link>
                  {user.role !== "admin" && (
                    <Link href="/elections">
                      <Button variant="outline">Browse elections</Button>
                    </Link>
                  )}
                </>
              ) : (
                <>
                  <Link href="/auth/register">
                    <Button className="gap-2">
                      Create account
                      <ArrowRight className="size-4" />
                    </Button>
                  </Link>
                  <Link href="/auth/login">
                    <Button variant="outline">Sign in</Button>
                  </Link>
                </>
              )}
            </div>
          </div>

          <Card className="self-center">
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Election overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-md bg-muted/60 p-3">
                  <p className="text-sm text-muted-foreground">
                    Available elections
                  </p>
                  <p className="mt-1 text-2xl font-semibold">
                    {availableElectionCount}
                  </p>
                </div>
                <div className="rounded-md bg-muted/60 p-3">
                  <p className="text-sm text-muted-foreground">
                    Votes recorded
                  </p>
                  <p className="mt-1 text-2xl font-semibold">{totalVotes}</p>
                </div>
              </div>
              {availableElections[0] ? (
                <Link
                  href={`/elections/${availableElections[0].id}`}
                  className="flex items-center justify-between gap-3 rounded-md border p-3 transition-colors hover:bg-muted/50"
                >
                  <span className="min-w-0">
                    <span className="block text-xs text-muted-foreground">
                      Featured election
                    </span>
                    <span className="mt-1 block truncate text-sm font-medium">
                      {availableElections[0].title}
                    </span>
                  </span>
                  <StatusBadge status={availableElections[0].status} />
                </Link>
              ) : (
                <p className="rounded-md border border-dashed p-3 text-sm text-muted-foreground">
                  No elections are currently available.
                </p>
              )}
            </CardContent>
          </Card>
        </section>

        {!user && availableElections.length > 0 && (
          <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6">
            <div className="mb-4 flex items-center justify-between gap-4">
              <h2 className="text-lg font-semibold">Current elections</h2>
              <div className="flex items-center gap-4">
                <Link
                  href="/elections"
                  className="text-sm font-medium text-primary hover:underline"
                >
                  View all
                </Link>
                <Link
                  href="/auth/login"
                  className="text-sm font-medium text-primary hover:underline"
                >
                  Sign in
                </Link>
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {availableElections.map((election) => (
                <Card key={election.id}>
                  <CardContent className="space-y-3 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-medium">{election.title}</h3>
                      <StatusBadge status={election.status} />
                    </div>
                    <p className="line-clamp-2 min-h-10 text-sm text-muted-foreground">
                      {election.description || "No description provided"}
                    </p>
                    <div className="flex items-center justify-between text-xs text-muted-foreground">
                      <span>{election.candidatesCount} candidates</span>
                      <span>{election.votesCount} votes</span>
                    </div>
                    <Link href={`/elections/${election.id}`} className="block">
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full"
                      >
                        View details
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        )}

        <section className="border-t bg-muted/20">
          <div className="mx-auto grid max-w-7xl gap-3 px-4 py-5 text-sm sm:grid-cols-3 sm:px-6">
            {[
              "Admin-reviewed voter verification",
              "One ballot per election",
              "Clear election results",
            ].map((item) => (
              <div
                key={item}
                className="flex items-center gap-2 text-muted-foreground"
              >
                <Check className="size-4 shrink-0 text-primary" />
                {item}
              </div>
            ))}
          </div>
        </section>

        <HomeProfileShortcut role={user?.role} />
      </main>
      <Footer />
    </>
  );
}
