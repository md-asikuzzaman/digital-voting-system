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
import { ElectionActions } from "./_components/ElectionActions";
import { CountdownTimer } from "@/components/shared/CountdownTimer";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { StatsCard } from "@/components/shared/StatsCard";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { BarChart3, CheckCircle2, Clock3, ListChecks } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getEffectiveElectionStatus } from "@/lib/election";

export default async function AdminPage() {
  const session = await auth();

  if (!session || session.user?.role !== "admin") {
    redirect("/auth/admin-login");
  }

  // Fetch all elections with candidates and vote counts
  const elections = await prisma.election.findMany({
    include: {
      candidates: true,
      _count: {
        select: { votes: true },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  const liveElections = elections.map((election) => ({
    ...election,
    effectiveStatus: getEffectiveElectionStatus(
      election.status,
      election.endDate,
    ),
  }));

  const totalVotes = liveElections.reduce(
    (sum, election) => sum + election._count.votes,
    0,
  );
  const activeElections = liveElections.filter(
    (election) => election.effectiveStatus === "active",
  ).length;
  const upcomingElections = liveElections.filter(
    (election) => election.effectiveStatus === "upcoming",
  ).length;
  const pendingFaceReviews = await prisma.user.count({
    where: {
      faceStatus: "pending",
      faceProfile: { isNot: null },
    },
  });

  return (
    <div className="w-full">
      <div className="mb-5 flex flex-col gap-3 border-b pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Overview</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Elections, turnout, and voter verification.
          </p>
        </div>
        <p className="text-sm text-muted-foreground">
          Signed in as{" "}
          <span className="font-medium text-foreground">
            {session.user?.name || "Admin"}
          </span>
        </p>
      </div>

      <div>
        <Link href="/admin/verification">
          <Card className="mb-4 transition-colors hover:bg-muted/20">
            <CardContent className="flex flex-col gap-2 p-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-medium">Face verification review</p>
                <p className="text-sm text-muted-foreground">
                  Review voter submissions.
                </p>
              </div>
              <Badge>{pendingFaceReviews} pending</Badge>
            </CardContent>
          </Card>
        </Link>

        <div className="mb-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <StatsCard
            title="Total Elections"
            value={liveElections.length}
            icon={ListChecks}
            iconClassName="text-emerald-700"
          />
          <StatsCard
            title="Active Elections"
            value={activeElections}
            icon={BarChart3}
            iconClassName="text-green-700"
          />
          <StatsCard
            title="Upcoming Elections"
            value={upcomingElections}
            icon={Clock3}
            iconClassName="text-amber-700"
          />
          <StatsCard
            title="Total Votes"
            value={totalVotes}
            icon={CheckCircle2}
            iconClassName="text-teal-700"
          />
        </div>

        <div>
          <Card>
            <CardHeader className="px-4 pb-3 pt-4">
              <CardTitle className="text-base">Elections</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {liveElections.length === 0 ? (
                <div className="px-4 py-10 text-center">
                  <p className="text-sm text-muted-foreground">
                    No elections yet.
                  </p>
                  <Link href="/admin/elections">
                    <Button size="sm" className="mt-3">
                      Create election
                    </Button>
                  </Link>
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Title</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Votes</TableHead>
                      <TableHead>Candidates</TableHead>
                      <TableHead>Window</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {liveElections.map((election) => {
                      const countdownTarget =
                        election.effectiveStatus === "upcoming"
                          ? election.startDate
                          : election.endDate;

                      return (
                        <TableRow key={election.id}>
                          <TableCell className="font-medium">
                            <div>
                              <div className="font-medium">
                                {election.title}
                              </div>
                              <div className="max-w-[240px] truncate text-xs text-muted-foreground">
                                {election.description || "No description"}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <StatusBadge status={election.effectiveStatus} />
                          </TableCell>
                          <TableCell>{election._count.votes}</TableCell>
                          <TableCell>{election.candidates.length}</TableCell>
                          <TableCell>
                            {election.effectiveStatus === "finished" ? (
                              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700 dark:bg-slate-950 dark:text-slate-300">
                                Ended
                              </span>
                            ) : (
                              <div className="min-w-[240px]">
                                <CountdownTimer
                                  targetDate={countdownTarget}
                                  type={
                                    election.effectiveStatus === "upcoming"
                                      ? "start"
                                      : "end"
                                  }
                                  status={election.effectiveStatus}
                                />
                              </div>
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="flex justify-end gap-2">
                              <Link href={`/admin/elections/${election.id}`}>
                                <Button variant="outline" size="sm">
                                  Manage
                                </Button>
                              </Link>
                              <Link href={`/results/${election.id}`}>
                                <Button variant="outline" size="sm">
                                  Results
                                </Button>
                              </Link>
                              <ElectionActions
                                electionId={election.id}
                                currentStatus={election.effectiveStatus}
                              />
                            </div>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
