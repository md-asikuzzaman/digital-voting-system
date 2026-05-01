import { auth } from "@/lib/auth";
import { getElectionStatus } from "@/lib/election";
import { prisma } from "@/lib/prisma";
import { generateVerificationCode, sendVerificationCode } from "@/lib/email";
import { NextResponse } from "next/server";

/**
 * POST /api/vote/send-verification-code
 * Send verification code to user's email
 */
export async function POST(req: Request) {
  try {
    const session = await auth();

    if (!session || session.user?.role !== "voter") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { electionId } = await req.json();

    if (!electionId) {
      return NextResponse.json(
        { error: "Election ID is required" },
        { status: 400 },
      );
    }

    // Check if election exists and is active
    const election = await prisma.election.findUnique({
      where: { id: electionId },
    });

    if (!election) {
      return NextResponse.json(
        { error: "Election not found" },
        { status: 404 },
      );
    }

    if (getElectionStatus(election.startDate, election.endDate) !== "active") {
      return NextResponse.json(
        { error: "This election is not currently active" },
        { status: 400 },
      );
    }

    // Check if user has already voted
    const existingVote = await prisma.vote.findUnique({
      where: {
        voterId_electionId: {
          voterId: session.user.id,
          electionId,
        },
      },
    });

    if (existingVote) {
      return NextResponse.json(
        { error: "You have already voted in this election" },
        { status: 400 },
      );
    }

    // Delete any existing unused verification codes
    await prisma.voteVerification.deleteMany({
      where: {
        voterId: session.user.id,
        electionId,
        used: false,
      },
    });

    // Generate verification code
    const code = generateVerificationCode();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Save verification code to database
    await prisma.voteVerification.create({
      data: {
        voterId: session.user.id,
        electionId,
        code,
        expiresAt,
      },
    });

    // Send verification code via email
    if (!session.user.email) {
      return NextResponse.json(
        { error: "User email not found" },
        { status: 400 },
      );
    }

    const emailResult = await sendVerificationCode(
      session.user.email,
      code,
      election.title,
    );

    if (!emailResult.success) {
      return NextResponse.json(
        { error: emailResult.error || "Failed to send verification code" },
        { status: 500 },
      );
    }

    return NextResponse.json(
      { success: true, message: "Verification code sent to your email" },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error sending verification code:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
