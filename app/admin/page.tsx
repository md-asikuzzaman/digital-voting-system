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
import { CreateElectionForm } from "./_components/CreateElectionForm";
import { ElectionActions } from "./_components/ElectionActions";
import { CountdownTimer } from "@/components/shared/CountdownTimer";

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

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Admin Dashboard</h1>
        <p className="text-muted-foreground">
          Manage elections, candidates, and view voting results.
        </p>
      </div>

      {/* Create Election Section */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Create New Election</CardTitle>
          <CardDescription>
            Set up a new election with title, dates, and description.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CreateElectionForm />
        </CardContent>
      </Card>

      {/* Elections List */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-4">All Elections</h2>
        {elections.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">
                No elections created yet. Create your first election above!
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {elections.map((election) => (
              <Card key={election.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <CardTitle className="text-xl">
                          {election.title}
                        </CardTitle>
                        <Badge
                          variant={
                            election.status === "active"
                              ? "default"
                              : election.status === "upcoming"
                                ? "secondary"
                                : "outline"
                          }
                        >
                          {election.status}
                        </Badge>
                      </div>
                      <CardDescription className="mb-3">
                        {election.description || "No description"}
                      </CardDescription>

                      {/* Countdown Timer */}
                      {election.status !== "finished" && (
                        <div className="mb-3">
                          <CountdownTimer
                            targetDate={
                              election.status === "upcoming"
                                ? election.startDate
                                : election.endDate
                            }
                            type={
                              election.status === "upcoming" ? "start" : "end"
                            }
                            status={election.status}
                          />
                        </div>
                      )}

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Start Date</p>
                          <p className="font-medium">
                            {new Date(election.startDate).toLocaleDateString()}
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">End Date</p>
                          <p className="font-medium">
                            {new Date(election.endDate).toLocaleDateString()}
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Candidates</p>
                          <p className="font-medium">
                            {election.candidates.length}
                          </p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Total Votes</p>
                          <p className="font-medium">{election._count.votes}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    <Link href={`/admin/elections/${election.id}`}>
                      <Button variant="default" size="sm">
                        Manage Candidates
                      </Button>
                    </Link>
                    <Link href={`/results/${election.id}`}>
                      <Button variant="outline" size="sm">
                        View Results
                      </Button>
                    </Link>
                    <ElectionActions
                      electionId={election.id}
                      currentStatus={election.status}
                    />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
