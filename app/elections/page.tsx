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
import { hasUserVoted } from "@/app/actions/vote";
import { CountdownTimer } from "@/components/shared/CountdownTimer";

export default async function ElectionsPage() {
  const session = await auth();

  if (!session) {
    redirect("/auth/login?callbackUrl=/elections");
  }

  // Fetch all elections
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

  // Check which elections the user has voted in (only for voters)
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
    <div className="container mx-auto py-8 px-4">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">All Elections</h1>
        <p className="text-muted-foreground">
          Browse and participate in available elections.
        </p>
      </div>

      {/* Elections Grid */}
      {elections.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground text-lg">
              No elections available at the moment. Check back later!
            </p>
            {session.user?.role === "admin" && (
              <Link href="/admin">
                <Button className="mt-4">Create Election</Button>
              </Link>
            )}
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {elections.map((election) => {
            const hasVoted = votedElectionIds.has(election.id);
            const isActive = election.status === "active";
            const isUpcoming = election.status === "upcoming";
            const isFinished = election.status === "finished";

            return (
              <Card key={election.id} className="flex flex-col">
                <CardHeader>
                  <div className="flex items-start justify-between mb-2">
                    <CardTitle className="text-xl">{election.title}</CardTitle>
                    <Badge
                      variant={
                        isActive
                          ? "default"
                          : isUpcoming
                            ? "secondary"
                            : "outline"
                      }
                    >
                      {election.status}
                    </Badge>
                  </div>
                  <CardDescription className="line-clamp-2">
                    {election.description || "No description provided"}
                  </CardDescription>
                </CardHeader>

                <CardContent className="flex-1 flex flex-col justify-between">
                  <div className="space-y-3 mb-4">
                    {/* Countdown Timer */}
                    {isUpcoming && (
                      <CountdownTimer
                        targetDate={election.startDate}
                        type="start"
                        status={election.status}
                      />
                    )}
                    {isActive && (
                      <CountdownTimer
                        targetDate={election.endDate}
                        type="end"
                        status={election.status}
                      />
                    )}

                    <div className="text-sm">
                      <p className="text-muted-foreground">Start Date</p>
                      <p className="font-medium">
                        {new Date(election.startDate).toLocaleDateString(
                          "en-US",
                          {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          },
                        )}
                      </p>
                    </div>
                    <div className="text-sm">
                      <p className="text-muted-foreground">End Date</p>
                      <p className="font-medium">
                        {new Date(election.endDate).toLocaleDateString(
                          "en-US",
                          {
                            year: "numeric",
                            month: "long",
                            day: "numeric",
                          },
                        )}
                      </p>
                    </div>
                    <div className="text-sm">
                      <p className="text-muted-foreground">Candidates</p>
                      <p className="font-medium">
                        {election.candidates.length}
                      </p>
                    </div>
                    <div className="text-sm">
                      <p className="text-muted-foreground">Total Votes</p>
                      <p className="font-medium">{election._count.votes}</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    {session.user?.role === "voter" && hasVoted && (
                      <Badge
                        variant="outline"
                        className="w-full justify-center py-2"
                      >
                        ✓ You have voted
                      </Badge>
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
    </div>
  );
}
