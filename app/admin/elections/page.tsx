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
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { CreateElectionForm } from "../_components/CreateElectionForm";
import { ElectionActions } from "../_components/ElectionActions";
import { CountdownTimer } from "@/components/shared/CountdownTimer";
import { getEffectiveElectionStatus } from "@/lib/election";

export default async function AdminElectionsPage() {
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

  const electionsWithLiveStatus = elections.map((election) => ({
    ...election,
    effectiveStatus: getEffectiveElectionStatus(
      election.status,
      election.endDate,
    ),
  }));

  return (
    <div className="w-full">
      <div className="mb-5">
        <h1 className="text-2xl font-semibold tracking-tight">
          Manage elections
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Create new elections, update statuses, and manage election details.
        </p>
      </div>

      <Card className="mb-5">
        <CardHeader>
          <CardTitle className="text-base">Create election</CardTitle>
          <CardDescription>
            New elections start as Upcoming so you can prepare the candidate
            roster before opening voting.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CreateElectionForm />
        </CardContent>
      </Card>

      <div className="space-y-3">
        <h2 className="text-base font-semibold">All elections</h2>

        {electionsWithLiveStatus.length === 0 ? (
          <Card>
            <CardContent className="py-10 text-center">
              <p className="text-sm text-muted-foreground">
                No elections created yet.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {electionsWithLiveStatus.map((election) => {
              const status = election.effectiveStatus;
              return (
                <Card key={election.id} className="flex flex-col">
                  <CardHeader>
                    <div className="flex items-start justify-between gap-2">
                      <CardTitle className="text-base">
                        {election.title}
                      </CardTitle>
                      <StatusBadge status={status} />
                    </div>
                    <CardDescription className="line-clamp-2">
                      {election.description || "No description provided"}
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="flex-1 flex flex-col justify-between">
                    {/* Countdown Timer */}
                    {status !== "finished" && (
                      <div className="mb-4">
                        <CountdownTimer
                          targetDate={
                            status === "upcoming"
                              ? election.startDate
                              : election.endDate
                          }
                          type={status === "upcoming" ? "start" : "end"}
                          status={status}
                        />
                      </div>
                    )}

                    <div className="mb-4 space-y-3">
                      <div className="text-sm">
                        <p className="text-muted-foreground">Start Date</p>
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
                      <div className="text-sm">
                        <p className="text-muted-foreground">End Date</p>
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

                    <div className="flex flex-1 gap-2">
                      <Link
                        href={`/admin/elections/${election.id}`}
                        className="block flex-1"
                      >
                        <Button variant="outline" size="sm" className="w-full">
                          Manage
                        </Button>
                      </Link>

                      <ElectionActions
                        electionId={election.id}
                        currentStatus={status}
                      />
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
