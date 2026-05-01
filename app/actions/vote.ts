"use server";

import { auth } from "@/lib/auth";
import { getElectionStatus } from "@/lib/election";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { sendVoteConfirmation } from "@/lib/email";

/**
 * Server action to cast a vote (requires email verification)
 * @param candidateId - ID of the candidate to vote for
 * @param electionId - ID of the election
 * @returns Success/error response
 */
export async function castVote(candidateId: string, electionId: string) {
  try {
    const session = await auth();

    // Check if user is authenticated
    if (!session || !session.user) {
      return { success: false, error: "You must be logged in to vote" };
    }

    // Check if user is a voter
    if (session.user.role !== "voter") {
      return { success: false, error: "Only voters can cast votes" };
    }

    const voterId = session.user.id;

    // Check if election exists and is active
    const election = await prisma.election.findUnique({
      where: { id: electionId },
    });

    if (!election) {
      return { success: false, error: "Election not found" };
    }

    const electionStatus = getElectionStatus(
      election.startDate,
      election.endDate,
    );

    if (electionStatus !== "active") {
      return {
        success: false,
        error: "This election is not currently active for voting",
      };
    }

    // Check if user has already voted in this election
    const existingVote = await prisma.vote.findUnique({
      where: {
        voterId_electionId: {
          voterId,
          electionId,
        },
      },
    });

    if (existingVote) {
      return {
        success: false,
        error: "You have already voted in this election",
      };
    }

    // Check if a valid verification code was used
    const verification = await prisma.voteVerification.findFirst({
      where: {
        voterId,
        electionId,
        used: true,
        expiresAt: {
          gt: new Date(),
        },
      },
    });

    if (!verification) {
      return {
        success: false,
        error: "verification_required",
        requiresVerification: true,
      };
    }

    // Check if candidate belongs to this election
    const candidate = await prisma.candidate.findUnique({
      where: { id: candidateId },
      include: {
        election: true,
      },
    });

    if (!candidate || candidate.electionId !== electionId) {
      return { success: false, error: "Invalid candidate for this election" };
    }

    // Create vote and increment candidate vote count in a transaction
    await prisma.$transaction([
      prisma.vote.create({
        data: {
          voterId,
          candidateId,
          electionId,
        },
      }),
      prisma.candidate.update({
        where: { id: candidateId },
        data: {
          votesCount: {
            increment: 1,
          },
        },
      }),
    ]);

    // Send vote confirmation email
    if (!session.user.email) {
      return { success: false, error: "User email not found" };
    }

    await sendVoteConfirmation(
      session.user.email,
      candidate.name,
      election.title,
    );

    // Revalidate the election page to show updated results
    revalidatePath(`/elections/${electionId}`);
    revalidatePath(`/dashboard`);

    return {
      success: true,
      message: "Your vote has been cast successfully!",
    };
  } catch (error) {
    console.error("Error casting vote:", error);
    return {
      success: false,
      error: "An error occurred while casting your vote. Please try again.",
    };
  }
}

/**
 * Check if user has voted in an election
 * @param electionId - ID of the election
 * @returns Boolean indicating if user has voted
 */
export async function hasUserVoted(electionId: string) {
  try {
    const session = await auth();

    if (!session || !session.user) {
      return false;
    }

    const vote = await prisma.vote.findUnique({
      where: {
        voterId_electionId: {
          voterId: session.user.id,
          electionId,
        },
      },
    });

    return !!vote;
  } catch (error) {
    console.error("Error checking vote status:", error);
    return false;
  }
}
