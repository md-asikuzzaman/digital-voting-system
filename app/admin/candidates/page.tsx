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
import Image from "next/image";
import Link from "next/link";

export default async function AdminCandidatesPage() {
  const session = await auth();

  if (!session || session.user?.role !== "admin") {
    redirect("/auth/admin-login");
  }

  // Fetch all candidates with their election info and vote counts
  const candidates = await prisma.candidate.findMany({
    include: {
      election: true,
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
        <h1 className="text-3xl font-bold mb-2">All Candidates</h1>
        <p className="text-muted-foreground">
          View all candidates across all elections. To add or manage candidates,
          go to the specific election page.
        </p>
      </div>

      {candidates.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <p className="text-muted-foreground text-lg mb-4">
              No candidates registered yet.
            </p>
            <Link href="/admin/elections">
              <Button>Go to Elections</Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {candidates.map((candidate) => (
            <Card key={candidate.id} className="flex flex-col">
              <CardHeader>
                <div className="flex items-center gap-4 mb-3">
                  {candidate.imageUrl ? (
                    <div className="relative w-16 h-16 rounded-full overflow-hidden flex-shrink-0">
                      <Image
                        src={candidate.imageUrl}
                        alt={candidate.name}
                        fill
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center flex-shrink-0">
                      <span className="text-white text-2xl font-bold">
                        {candidate.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <CardTitle className="text-xl truncate">
                      {candidate.name}
                    </CardTitle>
                    <CardDescription className="line-clamp-2 mt-1">
                      {candidate.description || "No description provided"}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="flex-1 flex flex-col justify-between">
                <div className="space-y-3 mb-4">
                  <div className="text-sm">
                    <p className="text-muted-foreground mb-1">Election</p>
                    <Link
                      href={`/admin/elections/${candidate.election.id}`}
                      className="font-medium text-blue-600 hover:underline"
                    >
                      {candidate.election.title}
                    </Link>
                  </div>
                  <div className="text-sm">
                    <p className="text-muted-foreground">Election Status</p>
                    <Badge
                      variant={
                        candidate.election.status === "active"
                          ? "default"
                          : candidate.election.status === "upcoming"
                            ? "secondary"
                            : "outline"
                      }
                      className="mt-1"
                    >
                      {candidate.election.status}
                    </Badge>
                  </div>
                  <div className="text-sm">
                    <p className="text-muted-foreground">Total Votes</p>
                    <p className="font-medium text-lg">
                      {candidate._count.votes}
                    </p>
                  </div>
                </div>

                <Link
                  href={`/admin/elections/${candidate.election.id}`}
                  className="block"
                >
                  <Button variant="outline" className="w-full">
                    Manage in Election
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
