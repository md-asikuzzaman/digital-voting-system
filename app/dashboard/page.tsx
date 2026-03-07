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
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { hasUserVoted } from "@/app/actions/vote";
import { LogOut } from "lucide-react";
import { CountdownTimer } from "@/components/shared/CountdownTimer";

export default async function VoterDashboard() {
  const session = await auth();

  if (!session || session.user?.role !== "voter") {
    redirect("/auth/login");
  }

  // Fetch all elections (active and upcoming)
  const elections = await prisma.election.findMany({
    where: {
      OR: [{ status: "active" }, { status: "upcoming" }],
    },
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

  // Check which elections the user has voted in
  const votedElectionIds = await Promise.all(
    elections.map(async (election) => {
      const voted = await hasUserVoted(election.id);
      return voted ? election.id : null;
    }),
  );

  const votedElections = new Set(votedElectionIds.filter(Boolean));

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-8">
        <div className="flex items-start justify-between mb-4">
          <div className="flex-1">
            <h1 className="text-3xl font-bold mb-2">Voter Dashboard</h1>
            <p className="text-muted-foreground">
              Welcome back, {session.user?.name || "Voter"}! Cast your vote in
              active elections.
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
              variant="outline"
              size="sm"
              className="flex items-center gap-2"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </form>
        </div>
      </div>

      {elections.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground text-lg">
              No active elections at the moment. Check back later!
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {elections.map((election) => {
            const hasVoted = votedElections.has(election.id);
            const isActive = election.status === "active";
            const isUpcoming = election.status === "upcoming";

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
                    {hasVoted && (
                      <Badge
                        variant="outline"
                        className="w-full justify-center py-2"
                      >
                        ✓ You have voted
                      </Badge>
                    )}

                    <Link href={`/elections/${election.id}`} className="block">
                      <Button
                        variant={isActive && !hasVoted ? "default" : "outline"}
                        className="w-full"
                        disabled={!isActive}
                      >
                        {hasVoted
                          ? "View Details"
                          : isActive
                            ? "Vote Now"
                            : "View Election"}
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
  );
}
