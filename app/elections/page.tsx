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
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { hasUserVoted } from "@/app/actions/vote";
import { CountdownTimer } from "@/components/shared/CountdownTimer";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { getEffectiveElectionStatus } from "@/lib/election";

export default async function ElectionsPage() {
  const session = await auth();

  if (!session) {
    redirect("/auth/login?callbackUrl=/elections");
  }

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

  let votedElectionIds: Set<string> = new Set();

  if (session.user?.role === "voter") {
    const votedElections = await Promise.all(
      elections.map(async (election) => {
        const voted = await hasUserVoted(election.id);
        return voted ? election.id : null;
      }),
    );
    votedElectionIds = new Set(votedElections.filter(Boolean) as string[]);
  }

  return (
    <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6">
      <div className="mb-5">
        <h1 className="text-2xl font-semibold tracking-tight">Elections</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Browse and participate in available elections.
        </p>
      </div>

      {elections.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center">
            <p className="text-sm text-muted-foreground">
              No elections available at the moment.
            </p>
            {session.user?.role === "admin" && (
              <Link href="/admin">
                <Button className="mt-4">Create Election</Button>
              </Link>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {elections.map((election) => {
            const status = getEffectiveElectionStatus(
              election.status,
              election.endDate,
            );
            const hasVoted = votedElectionIds.has(election.id);
            const isActive = status === "active";
            const isUpcoming = status === "upcoming";
            const isFinished = status === "finished";

            return (
              <Card key={election.id} className="flex flex-col">
                <CardHeader>
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="text-base">{election.title}</CardTitle>
                    <StatusBadge status={status} />
                  </div>
                  <CardDescription className="line-clamp-2 min-h-10">
                    {election.description || "No description provided"}
                  </CardDescription>
                </CardHeader>

                <CardContent className="flex-1 flex flex-col justify-between">
                  <div className="mb-4 space-y-3">
                    {isUpcoming && (
                      <CountdownTimer
                        targetDate={election.startDate}
                        type="start"
                        status={status}
                      />
                    )}
                    {isActive && (
                      <CountdownTimer
                        targetDate={election.endDate}
                        type="end"
                        status={status}
                      />
                    )}

                    <div className="grid grid-cols-2 gap-3 text-sm">
                      <div>
                        <p className="text-muted-foreground">Start date</p>
                        <p className="font-medium">
                          {new Date(election.startDate).toLocaleDateString(
                            "en-US",
                            {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            },
                          )}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">End date</p>
                        <p className="font-medium">
                          {new Date(election.endDate).toLocaleDateString(
                            "en-US",
                            {
                              year: "numeric",
                              month: "short",
                              day: "numeric",
                            },
                          )}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Candidates</p>
                        <p className="font-medium">
                          {election.candidates.length}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Votes</p>
                        <p className="font-medium">{election._count.votes}</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {session.user?.role === "voter" && hasVoted && (
                      <div className="w-full rounded-md border border-emerald-200 bg-emerald-50 px-3 py-2 text-center text-sm font-medium text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-300">
                        ✓ You have voted
                      </div>
                    )}

                    <div className="flex gap-2">
                      <Link
                        href={`/elections/${election.id}`}
                        className="flex-1"
                      >
                        <Button
                          variant={
                            isActive &&
                            !hasVoted &&
                            session.user?.role === "voter"
                              ? "default"
                              : "outline"
                          }
                          className="w-full"
                        >
                          {hasVoted
                            ? "View Details"
                            : isActive && session.user?.role === "voter"
                              ? "Vote Now"
                              : isFinished
                                ? "View Results"
                                : "View Election"}
                        </Button>
                      </Link>

                      {isFinished && (
                        <Link href={`/results/${election.id}`}>
                          <Button variant="secondary">Results</Button>
                        </Link>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </main>
  );
}
