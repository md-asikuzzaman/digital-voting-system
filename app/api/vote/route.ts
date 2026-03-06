import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const voteSchema = z.object({
  voterId: z.string().min(1),
  candidateId: z.string().min(1),
  electionId: z.string().min(1),
});

// Voting endpoint: ensures one vote per voter per election
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const parsed = voteSchema.safeParse(body);
    if (!parsed.success)
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });

    const { voterId, candidateId, electionId } = parsed.data;

    // Check election exists and is active
    const election = await prisma.election.findUnique({
      where: { id: electionId },
    });
    if (!election)
      return NextResponse.json(
        { error: "Election not found" },
        { status: 404 },
      );

    if (election.status !== "active") {
      return NextResponse.json(
        { error: "Election is not active" },
        { status: 400 },
      );
    }

    // Check voter hasn't voted in this election
    const existing = await prisma.vote.findUnique({
      where: { voterId_electionId: { voterId, electionId } },
    });
    if (existing)
      return NextResponse.json({ error: "Already voted" }, { status: 409 });

    // Create vote and increment candidate votesCount atomically
    const vote = await prisma.vote.create({
      data: { voterId, candidateId, electionId },
    });

    await prisma.candidate.update({
      where: { id: candidateId },
      data: { votesCount: { increment: 1 } },
    });

    return NextResponse.json({ vote }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
