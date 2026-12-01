"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getEffectiveElectionStatus } from "@/lib/election";
import { revalidatePath } from "next/cache";
import {
  compareFaces,
  faceDescriptorSchema,
} from "@/lib/face-descriptor";

export async function castVote(
  candidateId: string,
  electionId: string,
  liveDescriptor: number[],
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return { success: false, error: "You must be logged in to vote." };
    }
    if (session.user.role !== "voter") {
      return { success: false, error: "Only voters can cast votes." };
    }

    const parsedDescriptor = faceDescriptorSchema.safeParse(liveDescriptor);
    if (!parsedDescriptor.success) {
      return { success: false, error: "Invalid face scan. Please try again." };
    }

    const [voter, election, candidate] = await Promise.all([
      prisma.user.findUnique({
        where: { id: session.user.id },
        select: {
          role: true,
          faceStatus: true,
          faceProfile: { select: { descriptor: true } },
        },
      }),
      prisma.election.findUnique({
        where: { id: electionId },
        select: { status: true, endDate: true },
      }),
      prisma.candidate.findUnique({
        where: { id: candidateId },
        select: { electionId: true },
      }),
    ]);

    if (
      !voter ||
      voter.role !== "voter" ||
      voter.faceStatus !== "verified" ||
      !voter.faceProfile
    ) {
      return {
        success: false,
        error: "Complete admin-approved face verification before voting.",
      };
    }

    if (
      !election ||
      getEffectiveElectionStatus(election.status, election.endDate) !== "active"
    ) {
      return {
        success: false,
        error: "This election is not active or its voting period has ended.",
      };
    }

    if (!candidate || candidate.electionId !== electionId) {
      return { success: false, error: "Invalid candidate for this election." };
    }

    const registeredDescriptor = faceDescriptorSchema.safeParse(
      voter.faceProfile.descriptor,
    );
    if (!registeredDescriptor.success) {
      throw new Error("Stored face descriptor is invalid");
    }

    const faceMatch = compareFaces(
      registeredDescriptor.data,
      parsedDescriptor.data,
    );
    if (!faceMatch.matched) {
      return {
        success: false,
        error:
          "Face verification failed: your live face does not match your approved profile. Your vote was not cast.",
      };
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
