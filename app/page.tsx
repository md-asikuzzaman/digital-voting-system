import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getEffectiveElectionStatus } from "@/lib/election";
import { HomePageContent } from "@/components/layout/HomePageContent";

export default async function HomePage() {
  const now = new Date();
  const availableElectionsWhere = {
    OR: [
      { status: "upcoming" as const, endDate: { gt: now } },
      { status: "active" as const, endDate: { gt: now } },
    ],
  };
  const [session, elections, totalVotes, availableElectionCount] =
    await Promise.all([
      auth(),
      prisma.election.findMany({
        where: availableElectionsWhere,
        include: {
          _count: { select: { votes: true } },
          candidates: { select: { id: true } },
        },
        orderBy: { startDate: "desc" },
        take: 6,
      }),
      prisma.vote.count(),
      prisma.election.count({ where: availableElectionsWhere }),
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
        status: getEffectiveElectionStatus(election.status, election.endDate),
        candidatesCount: election.candidates.length,
        votesCount: election._count.votes,
      }))}
    />
  );
}
