import { NextResponse } from "next/server";
import { getEffectiveElectionStatus } from "@/lib/election";
import { prisma } from "@/lib/prisma";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ electionId: string }> },
) {
  try {
    const { electionId } = await params;

    const election = await prisma.election.findUnique({
      where: { id: electionId },
      include: {
        candidates: {
          include: { _count: { select: { votes: true } } },
        },
        _count: { select: { votes: true } },
      },
    });

    if (!election)
      return NextResponse.json(
        { error: "Election not found" },
        { status: 404 },
      );

    if (
      getEffectiveElectionStatus(election.status, election.endDate) !==
      "finished"
    ) {
      return NextResponse.json(
        { error: "Results are not available until the election is finished" },
        { status: 403 },
      );
    }

    // Prepare result summary
    const totalVotes = election._count.votes;
    const results = election.candidates.map((c) => ({
      id: c.id,
      name: c.name,
      description: c.description,
      votes: c._count.votes,
      percent:
        totalVotes > 0
          ? Math.round((c._count.votes / totalVotes) * 10000) / 100
          : 0,
    }));

    return NextResponse.json({
      election: { id: election.id, title: election.title },
      totalVotes,
      results,
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
