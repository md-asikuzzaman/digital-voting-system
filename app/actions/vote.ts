"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function castVote(candidateId: string, electionId: string) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "You must be logged in to vote." };
    }
    if (session.user.role !== "voter") {
      return { success: false, error: "Only voters can cast votes." };
    }

    const voter = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true, faceStatus: true },
    });
    if (
      !voter ||
      voter.role !== "voter" ||
      voter.faceStatus !== "verified"
    ) {
      return {
        success: false,
        error: "Complete admin-approved face verification before voting.",
      };
    }

    const election = await prisma.election.findUnique({
      where: { id: electionId },
      select: { status: true },
    });
    if (!election || election.status !== "active") {
      return { success: false, error: "This election is not active." };
    }

    const candidate = await prisma.candidate.findUnique({
      where: { id: candidateId },
      select: { electionId: true },
    });
    if (!candidate || candidate.electionId !== electionId) {
      return { success: false, error: "Invalid candidate for this election." };
    }

    await prisma.vote.create({
      data: {
        voterId: session.user.id,
        candidateId,
        electionId,
      },
    });

    revalidatePath(`/elections/${electionId}`);
    revalidatePath(`/results/${electionId}`);
    revalidatePath("/dashboard");
    revalidatePath("/admin");

    return { success: true, message: "Your vote has been cast successfully." };
  } catch (error) {
    console.error("Error casting vote:", error);
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return { success: false, error: "You have already voted in this election." };
    }
    return { success: false, error: "Could not cast your vote. Please try again." };
  }
}

export async function hasUserVoted(electionId: string) {
  const session = await auth();
  if (!session?.user?.id) {
    return false;
  }

  const vote = await prisma.vote.findUnique({
    where: {
      voterId_electionId: {
        voterId: session.user.id,
        electionId,
      },
    },
    select: { id: true },
  });

  return Boolean(vote);
}
