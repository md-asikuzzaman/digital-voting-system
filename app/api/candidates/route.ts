import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { getElectionStatus } from "@/lib/election";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const candidateSchema = z.object({
  name: z.string().min(1),
  description: z.string().optional(),
  imageUrl: z.string().url().optional().or(z.literal("")),
  electionId: z.string().min(1),
});

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user || session.user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = candidateSchema.safeParse(body);
    if (!parsed.success)
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });

    const { name, description, imageUrl, electionId } = parsed.data;

    // Ensure election exists
    const election = await prisma.election.findUnique({
      where: { id: electionId },
    });
    if (!election)
      return NextResponse.json(
        { error: "Election not found" },
        { status: 404 },
      );

    if (
      election.status !== "upcoming" ||
      getElectionStatus(election.startDate, election.endDate) !== "upcoming"
    ) {
      return NextResponse.json(
        { error: "Candidates can only be added before the election starts" },
        { status: 400 },
      );
    }

    const candidate = await prisma.candidate.create({
      data: {
        name,
        description: description || "",
        imageUrl: imageUrl || null,
        electionId,
      },
    });

    return NextResponse.json({ candidate }, { status: 201 });
  } catch (err) {
    console.error(err);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
