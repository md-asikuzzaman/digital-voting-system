import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { HomePageContent } from "@/components/layout/HomePageContent";

export default async function HomePage() {
  const [session, elections, totalVotes, availableElectionCount] =
    await Promise.all([
      auth(),
      prisma.election.findMany({
        where: { status: { in: ["upcoming", "active"] } },
        include: {
          _count: { select: { votes: true } },
          candidates: { select: { id: true } },
        },
        orderBy: { startDate: "desc" },
        take: 6,
      }),
      prisma.vote.count(),
      prisma.election.count({
        where: { status: { in: ["upcoming", "active"] } },
      }),
    ]);

  return (
    <HomePageContent
      user={
        session?.user
          ? {
              name: session.user.name,
              role: session.user.role,
            }
          : null
      }
      totalVotes={totalVotes}
      availableElectionCount={availableElectionCount}
      elections={elections.map((election) => ({
        id: election.id,
        title: election.title,
        description: election.description,
        status: election.status,
        candidatesCount: election.candidates.length,
        votesCount: election._count.votes,
      }))}
    />
  );
}
