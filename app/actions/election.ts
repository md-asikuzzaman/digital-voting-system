"use server";

import { auth } from "@/lib/auth";
import { parseElectionDateTime } from "@/lib/date";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { z } from "zod";

// Validation schema for election creation
const electionSchema = z.object({
  title: z.string().trim().min(3, "Title must be at least 3 characters"),
  description: z.string().trim().max(2000).optional(),
  startDate: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: "Invalid start date",
  }),
  endDate: z.string().refine((val) => !isNaN(Date.parse(val)), {
    message: "Invalid end date",
  }),
});
const electionStatusSchema = z.enum(["upcoming", "active", "finished"]);

/**
 * Server action to create a new election (admin only)
 */
export async function createElection(formData: {
  title: string;
  description?: string;
  startDate: string;
  endDate: string;
}) {
  try {
    const session = await auth();

    // Check if user is admin
    if (!session || session.user?.role !== "admin") {
      return {
        success: false,
        error: "Only administrators can create elections",
      };
    }

    // Validate input
    const validation = electionSchema.safeParse(formData);
    if (!validation.success) {
      return {
        success: false,
        error: validation.error.issues[0].message,
      };
    }

    const { title, description, startDate, endDate } = validation.data;

    let start: Date;
    let end: Date;

    try {
      start = parseElectionDateTime(startDate, "Start date");
      end = parseElectionDateTime(endDate, "End date");
    } catch (error) {
      return {
        success: false,
        error:
          error instanceof Error ? error.message : "Invalid election dates",
      };
    }

    if (end <= start) {
      return {
        success: false,
        error: "End date must be after start date",
      };
    }

    // Keep new elections closed while the administrator prepares the roster.
    const election = await prisma.election.create({
      data: {
        title,
        description: description || "",
        startDate: start,
        endDate: end,
        status: "upcoming",
      },
    });

    // Revalidate admin and public pages
    revalidatePath("/admin");
    revalidatePath("/admin/elections");
    revalidatePath("/");

    return {
      success: true,
      message: "Election created successfully",
      election,
    };
  } catch (error) {
    console.error("Error creating election:", error);
    return {
      success: false,
      error: "Failed to create election. Please try again.",
    };
  }
}

export async function updateElection(
  electionId: string,
  formData: {
    title: string;
    description?: string;
    startDate: string;
    endDate: string;
  },
) {
  try {
    const session = await auth();
    if (!session || session.user?.role !== "admin") {
      return { success: false, error: "Unauthorized" };
    }
    if (!electionId) {
      return { success: false, error: "Election ID is required" };
    }

    const validation = electionSchema.safeParse(formData);
    if (!validation.success) {
      return { success: false, error: validation.error.issues[0].message };
    }

    const { title, description, startDate, endDate } = validation.data;
    let start: Date;
    let end: Date;
    try {
      start = parseElectionDateTime(startDate, "Start date");
      end = parseElectionDateTime(endDate, "End date");
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : "Invalid election dates",
      };
    }
    if (end <= start) {
      return { success: false, error: "End date must be after start date" };
    }

    const election = await prisma.election.findUnique({
      where: { id: electionId },
      select: { id: true },
    });
    if (!election) {
      return { success: false, error: "Election not found" };
    }

    await prisma.election.update({
      where: { id: electionId },
      data: {
        title,
        description: description || "",
        startDate: start,
        endDate: end,
      },
    });

    revalidatePath("/admin");
    revalidatePath("/admin/elections");
    revalidatePath(`/admin/elections/${electionId}`);
    revalidatePath("/elections");
    revalidatePath(`/elections/${electionId}`);
    revalidatePath("/");

    return { success: true, message: "Election updated successfully" };
  } catch (error) {
    console.error("Error updating election:", error);
    return { success: false, error: "Failed to update election" };
  }
}

/**
 * Server action to update election status
 */
export async function updateElectionStatus(
  electionId: string,
  status: "upcoming" | "active" | "finished",
) {
  try {
    const session = await auth();

    if (!session || session.user?.role !== "admin") {
      return { success: false, error: "Unauthorized" };
    }

    const statusResult = electionStatusSchema.safeParse(status);
    if (!statusResult.success || !electionId) {
      return { success: false, error: "Invalid election status update" };
    }

    if (statusResult.data === "active") {
      const election = await prisma.election.findUnique({
        where: { id: electionId },
        select: { endDate: true },
      });
      if (!election) {
        return { success: false, error: "Election not found" };
      }
      if (election.endDate <= new Date()) {
        return {
          success: false,
          error: "An election cannot be activated after its end time.",
        };
      }
    }

    await prisma.election.update({
      where: { id: electionId },
      data: { status: statusResult.data },
    });

    revalidatePath("/admin");
    revalidatePath("/admin/elections");
    revalidatePath("/admin/results");
    revalidatePath("/");
    revalidatePath(`/elections/${electionId}`);
    revalidatePath(`/results/${electionId}`);

    return {
      success: true,
      message: `Election status updated to ${statusResult.data}`,
    };
  } catch (error) {
    console.error("Error updating election status:", error);
    return { success: false, error: "Failed to update election status" };
  }
}

/**
 * Server action to delete an election
 */
export async function deleteElection(electionId: string) {
  try {
    const session = await auth();

    if (!session || session.user?.role !== "admin") {
      return { success: false, error: "Unauthorized" };
    }

    // Delete related votes and candidates first, then the election
    await prisma.$transaction([
      prisma.vote.deleteMany({ where: { electionId } }),
      prisma.candidate.deleteMany({ where: { electionId } }),
      prisma.election.delete({ where: { id: electionId } }),
    ]);

    revalidatePath("/admin");
    revalidatePath("/admin/elections");
    revalidatePath("/admin/results");
    revalidatePath("/");
    revalidatePath(`/elections/${electionId}`);
    revalidatePath(`/results/${electionId}`);

    return { success: true, message: "Election deleted successfully" };
  } catch (error) {
    console.error("Error deleting election:", error);
    return { success: false, error: "Failed to delete election" };
  }
}
