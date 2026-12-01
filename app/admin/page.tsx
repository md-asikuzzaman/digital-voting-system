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
    effectiveStatus: election.status,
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
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-green-50">
      <div className="border-b border-emerald-100 bg-white/80 backdrop-blur">
        <div className="container mx-auto px-4 py-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h1 className="mt-2 text-4xl font-bold text-gray-950">
                Admin Dashboard
              </h1>
              <p className="mt-3 max-w-2xl text-gray-600">
                Manage elections, monitor voting progress, and keep candidate
                rosters aligned with the election lifecycle.
              </p>
            </div>

            <Card className="border-emerald-200 bg-emerald-50 shadow-sm p-0">
              <CardContent className="flex items-center gap-4 p-3">
                <div className="rounded-xl bg-emerald-600 p-3 text-white">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <div>
                  <p className="text-sm text-emerald-800">Signed in as</p>
                  <p className="font-semibold text-emerald-950">
                    {session.user?.name || "Admin"}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        <Link href="/admin/verification">
          <Card className="mb-6 border-emerald-100 transition-shadow hover:shadow-md">
            <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="font-semibold text-gray-950">
                  Face verification review
                </p>
                <p className="text-sm text-muted-foreground">
                  Review voter submissions and manage approval status.
                </p>
              </div>
              <Badge>{pendingFaceReviews} pending</Badge>
            </CardContent>
          </Card>
        </Link>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4 mb-8">
          <StatsCard
            title="Total Elections"
            value={liveElections.length}
            description="All elections in the system"
            icon={ListChecks}
            iconClassName="text-emerald-700"
          />
          <StatsCard
            title="Active Elections"
            value={activeElections}
            description="Currently open for voting"
            icon={BarChart3}
            iconClassName="text-green-700"
          />
          <StatsCard
            title="Upcoming Elections"
            value={upcomingElections}
            description="Waiting to start"
            icon={Clock3}
            iconClassName="text-amber-700"
          />
          <StatsCard
            title="Total Votes"
            value={totalVotes}
            description="Cast across all elections"
            icon={CheckCircle2}
            iconClassName="text-teal-700"
          />
        </div>

        <div>
          <Card className="border-emerald-100 shadow-sm">
            <CardHeader className="border-b border-emerald-50 bg-emerald-50/40">
              <CardTitle className="text-2xl">Elections Overview</CardTitle>
              <CardDescription>
                Review election status, participation, and key management actions.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {liveElections.length === 0 ? (
                <div className="py-16 text-center">
                  <p className="text-muted-foreground">
                    No elections created yet. Create your first election from
                    the elections management area.
                  </p>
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
                              <div className="font-semibold text-gray-950">
                                {election.title}
                              </div>
                              <div className="text-sm text-muted-foreground line-clamp-1">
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
