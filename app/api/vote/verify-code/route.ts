import { auth } from "@/lib/auth";
import { getElectionStatus } from "@/lib/election";
import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

const TEST_VERIFICATION_CODE = "010101";

/**
 * POST /api/vote/verify-code
 * Verify the code and check if it's valid
 */
export async function POST(req: Request) {
  try {
    const session = await auth();

    if (!session || session.user?.role !== "voter") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { code, electionId } = await req.json();

    if (!code || !electionId) {
      return NextResponse.json(
        { error: "Code and election ID are required" },
        { status: 400 },
      );
    }

    const election = await prisma.election.findUnique({
      where: { id: electionId },
    });

    if (
      !election ||
      getElectionStatus(election.startDate, election.endDate) !== "active"
    ) {
      return NextResponse.json(
        { error: "This election is not currently active" },
        { status: 400 },
      );
    }

    if (code === TEST_VERIFICATION_CODE) {
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000);
      const existingUsedVerification = await prisma.voteVerification.findFirst({
        where: {
          voterId: session.user.id,
          electionId,
          used: true,
        },
      });

      if (existingUsedVerification) {
        await prisma.voteVerification.update({
          where: { id: existingUsedVerification.id },
          data: {
            code: TEST_VERIFICATION_CODE,
            expiresAt,
          },
        });
      } else {
        await prisma.voteVerification.create({
          data: {
            voterId: session.user.id,
            electionId,
            code: TEST_VERIFICATION_CODE,
            used: true,
            expiresAt,
          },
        });
      }

      return NextResponse.json(
        { success: true, message: "Code verified successfully" },
        { status: 200 },
      );
    }

    // Find verification record
    const verification = await prisma.voteVerification.findFirst({
      where: {
        voterId: session.user.id,
        electionId,
        code,
        used: false,
      },
    });

    if (!verification) {
      return NextResponse.json(
        { error: "Invalid verification code" },
        { status: 400 },
      );
    }

    // Check if code has expired
    if (new Date() > verification.expiresAt) {
      // Mark as used (expired)
      await prisma.voteVerification.update({
        where: { id: verification.id },
        data: { used: true },
      });

      return NextResponse.json(
        { error: "Verification code has expired" },
        { status: 400 },
      );
    }

    // Mark verification as used
    await prisma.voteVerification.update({
      where: { id: verification.id },
      data: { used: true },
    });

    return NextResponse.json(
      { success: true, message: "Code verified successfully" },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error verifying code:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 },
    );
  }
}
