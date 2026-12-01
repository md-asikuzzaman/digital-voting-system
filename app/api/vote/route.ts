import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getEffectiveElectionStatus } from "@/lib/election";
import { compareFaces, faceDescriptorSchema } from "@/lib/face-descriptor";
import { z } from "zod";

const voteSchema = z.object({
  candidateId: z.string().min(1),
  electionId: z.string().min(1),
  descriptor: faceDescriptorSchema,
});

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id || session.user.role !== "voter") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const parsed = voteSchema.safeParse(body);
    if (!parsed.success)
      return NextResponse.json({ error: "Invalid input" }, { status: 400 });

    const { candidateId, electionId, descriptor } = parsed.data;

    const [election, voter, candidate] = await Promise.all([
      prisma.election.findUnique({
        where: { id: electionId },
        select: { status: true, endDate: true },
      }),
      prisma.user.findUnique({
        where: { id: session.user.id },
        select: {
          role: true,
          faceStatus: true,
          faceProfile: { select: { descriptor: true } },
        },
      }),
      prisma.candidate.findUnique({
        where: { id: candidateId },
        select: { electionId: true },
      }),
    ]);

    if (!election) {
      return NextResponse.json(
        { error: "Election not found" },
        { status: 404 },
      );
    }
    if (
      !voter ||
      voter.role !== "voter" ||
      voter.faceStatus !== "verified" ||
      !voter.faceProfile
    ) {
      return NextResponse.json(
        { error: "Admin-approved face verification is required" },
        { status: 403 },
      );
    }

    const registeredDescriptor = faceDescriptorSchema.safeParse(
      voter.faceProfile.descriptor,
    );
    if (!registeredDescriptor.success) {
      throw new Error("Stored face descriptor is invalid");
    }

    const faceMatch = compareFaces(registeredDescriptor.data, descriptor);
    if (!faceMatch.matched) {
      return NextResponse.json(
        { error: "Live face does not match the approved face profile" },
        { status: 403 },
      );
    }

    if (!candidate || candidate.electionId !== electionId) {
      return NextResponse.json(
        { error: "Invalid candidate for this election" },
        { status: 400 },
      );
    }
    if (
      getEffectiveElectionStatus(election.status, election.endDate) !== "active"
    ) {
      return NextResponse.json(
        { error: "Election is not active or its voting period has ended" },
        { status: 400 },
      );
    }

    const vote = await prisma.vote.create({
      data: {
        voterId: session.user.id,
        candidateId,
        electionId,
      },
    });

    return NextResponse.json({ vote }, { status: 201 });
  } catch (err) {
    console.error(err);
    if (
      typeof err === "object" &&
      err !== null &&
      "code" in err &&
      err.code === "P2002"
    ) {
      return NextResponse.json({ error: "Already voted" }, { status: 409 });
    }
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
