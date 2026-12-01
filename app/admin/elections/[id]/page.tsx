import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect, notFound } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { AddCandidateForm } from "./_components/AddCandidateForm";
import { CandidateCard } from "./_components/CandidateCard";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { CreateElectionForm } from "../../_components/CreateElectionForm";

export default async function ManageElectionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();
  const { id } = await params;

  if (!session || session.user?.role !== "admin") {
    redirect("/auth/admin-login");
  }

  const election = await prisma.election.findUnique({
    where: { id },
    include: {
      candidates: {
        include: {
          _count: {
            select: { votes: true },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      },
      _count: {
        select: { votes: true },
      },
    },
  });

  if (!election) {
    notFound();
  }

  const status = election.status;
  const canManageCandidates =
    status === "upcoming" && election._count.votes === 0;
  const candidateManagementMessage =
    election._count.votes > 0
      ? "The candidate roster is locked because votes have been cast."
      : status !== "upcoming"
        ? "Set the election status to Upcoming before managing candidates."
        : "Candidates can be managed until voting begins.";

  return (
    <div className="container mx-auto py-8 px-4">
      {/* Election Header */}
      <div className="mb-8">
        <Link href="/admin">
          <Button variant="ghost" size="sm" className="mb-4">
            ← Back to Dashboard
          </Button>
        </Link>
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-3xl font-bold">{election.title}</h1>
              <StatusBadge status={status} />
            </div>
            <p className="text-muted-foreground mb-4">
              {election.description || "No description"}
            </p>
            <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm">
              <div>
                <span className="text-muted-foreground">Start: </span>
                <span className="font-medium">
                  {new Date(election.startDate).toLocaleString()}
                </span>
              </div>
              <div>
                <span className="text-muted-foreground">End: </span>
                <span className="font-medium">
                  {new Date(election.endDate).toLocaleString()}
                </span>
              </div>
              <div>
                <span className="text-muted-foreground">Total Votes: </span>
                <span className="font-medium">{election._count.votes}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Election information</CardTitle>
          <CardDescription>
            Update the title, description, and voting dates.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CreateElectionForm election={election} />
        </CardContent>
      </Card>

      <Card className="mb-8">
        <CardHeader>
          <CardTitle>Candidate Management</CardTitle>
          <CardDescription>{candidateManagementMessage}</CardDescription>
        </CardHeader>
        <CardContent>
          <AddCandidateForm
            electionId={election.id}
            disabled={!canManageCandidates}
          />
          {!canManageCandidates && election._count.votes === 0 && (
            <Link href="/admin/elections">
              <Button variant="outline" className="mt-4">
                Manage election status
              </Button>
            </Link>
          )}
        </CardContent>
      </Card>

      {/* Candidates List */}
      <div>
        <h2 className="text-2xl font-bold mb-4">
          Candidates ({election.candidates.length})
        </h2>
        {!canManageCandidates && election.candidates.length > 0 && (
          <p className="mb-4 text-sm text-muted-foreground">
            {candidateManagementMessage}
          </p>
        )}
        {election.candidates.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <p className="text-muted-foreground">
                {canManageCandidates
                  ? "No candidates yet. Add the first candidate using the form above."
                  : "No candidates have been added to this election."}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {election.candidates.map((candidate) => (
              <CandidateCard
                key={candidate.id}
                candidate={candidate}
                voteCount={candidate._count.votes}
                canManage={canManageCandidates}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
