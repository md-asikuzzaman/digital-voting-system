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
import { getElectionStatus } from "@/lib/election";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { CreateElectionForm } from "../_components/CreateElectionForm";
import { ElectionActions } from "../_components/ElectionActions";
import { CountdownTimer } from "@/components/shared/CountdownTimer";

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

  // derive live status for each election (do not rely on stored `status` field)
  const electionsWithLiveStatus = elections.map((election) => ({
    ...election,
    effectiveStatus: getElectionStatus(election.startDate, election.endDate),
  }));

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Manage Elections</h1>
        <p className="text-muted-foreground">
          Create new elections, update statuses, and manage election details.
        </p>
      </div>

      {/* Create Election Section */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Create New Election</CardTitle>
          <CardDescription>
            Set up a new election with title, description, and dates.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CreateElectionForm />
        </CardContent>
      </Card>

      {/* Elections List */}
      <div className="space-y-6">
        <h2 className="text-2xl font-semibold">All Elections</h2>

        {electionsWithLiveStatus.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground text-lg">
                No elections created yet. Create your first election above!
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {electionsWithLiveStatus.map((election) => {
              const status = election.effectiveStatus;
              return (
                <Card key={election.id} className="flex flex-col">
                  <CardHeader>
                    <div className="flex items-start justify-between mb-2">
                      <CardTitle className="text-xl">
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

                    <div className="space-y-3 mb-4">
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

                    <div className="space-x-3 flex flex-1">
                      <Link
                        href={`/admin/elections/${election.id}`}
                        className="block flex-1"
                      >
                        <Button variant="outline" className="w-full">
                          Manage Candidates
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
