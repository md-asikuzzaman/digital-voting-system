"use server";

import { auth } from "@/lib/auth";
import { getElectionStatus } from "@/lib/election";
import { prisma } from "@/lib/prisma";
import cloudinary from "@/lib/cloudinary";
import { revalidatePath } from "next/cache";
import { z } from "zod";

// Validation schema for candidate creation
const candidateSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  description: z.string().optional(),
  imageUrl: z.string().url("Must be a valid URL").optional(),
  electionId: z.string().min(1, "Election ID is required"),
});

/**
 * Server action to create a new candidate (admin only)
 */
export async function createCandidate(formData: {
  name: string;
  description?: string;
  imageUrl?: string;
  electionId: string;
}) {
  try {
    const session = await auth();

    // Check if user is admin
    if (!session || session.user?.role !== "admin") {
      return {
        success: false,
        error: "Only administrators can create candidates",
      };
    }

    // Validate input
    const validation = candidateSchema.safeParse(formData);
    if (!validation.success) {
      return {
        success: false,
        error: validation.error.errors[0].message,
      };
    }

    const { name, description, imageUrl, electionId } = validation.data;

    // Check if election exists
    const election = await prisma.election.findUnique({
      where: { id: electionId },
    });

    if (!election) {
      return {
        success: false,
        error: "Election not found",
      };
    }

    if (
      election.status !== "upcoming" ||
      getElectionStatus(election.startDate, election.endDate) !== "upcoming"
    ) {
      return {
        success: false,
        error: "Candidates can only be managed before the election starts",
      };
    }

    // Create candidate
    const candidate = await prisma.candidate.create({
      data: {
        name,
        description: description || "",
        imageUrl: imageUrl || null,
        electionId,
      },
    });

    // Revalidate related pages
    revalidatePath("/admin");
    revalidatePath(`/elections/${electionId}`);

    return {
      success: true,
      message: "Candidate created successfully",
      candidate,
    };
  } catch (error) {
    console.error("Error creating candidate:", error);
    return {
      success: false,
      error: "Failed to create candidate. Please try again.",
    };
  }
}

/**
 * Server action to update a candidate
 */
export async function updateCandidate(
  candidateId: string,
  formData: {
    name?: string;
    description?: string;
    imageUrl?: string;
  },
) {
  try {
    const session = await auth();

    if (!session || session.user?.role !== "admin") {
      return { success: false, error: "Unauthorized" };
    }

    // Get candidate to find electionId for revalidation
    const candidate = await prisma.candidate.findUnique({
      where: { id: candidateId },
    });

    if (!candidate) {
      return { success: false, error: "Candidate not found" };
    }

    const election = await prisma.election.findUnique({
      where: { id: candidate.electionId },
    });

    if (
      !election ||
      election.status !== "upcoming" ||
      getElectionStatus(election.startDate, election.endDate) !== "upcoming"
    ) {
      return {
        success: false,
        error: "Candidates can only be edited before the election starts",
      };
    }

    // Update candidate
    const updated = await prisma.candidate.update({
      where: { id: candidateId },
      data: formData,
    });

    revalidatePath("/admin");
    revalidatePath(`/elections/${candidate.electionId}`);

    return {
      success: true,
      message: "Candidate updated successfully",
      candidate: updated,
    };
  } catch (error) {
    console.error("Error updating candidate:", error);
    return { success: false, error: "Failed to update candidate" };
  }
}

/**
 * Server action to delete a candidate
 */
export async function deleteCandidate(candidateId: string) {
  try {
    const session = await auth();

    if (!session || session.user?.role !== "admin") {
      return { success: false, error: "Unauthorized" };
    }

    // Get candidate to find electionId and check for votes
    const candidate = await prisma.candidate.findUnique({
      where: { id: candidateId },
      include: { _count: { select: { votes: true } } },
    });

    if (!candidate) {
      return { success: false, error: "Candidate not found" };
    }

    const election = await prisma.election.findUnique({
      where: { id: candidate.electionId },
    });

    if (
      !election ||
      election.status !== "upcoming" ||
      getElectionStatus(election.startDate, election.endDate) !== "upcoming"
    ) {
      return {
        success: false,
        error: "Candidates can only be removed before the election starts",
      };
    }

    // Prevent deletion if candidate has votes
    if (candidate._count.votes > 0) {
      return {
        success: false,
        error: "Cannot delete candidate with existing votes",
      };
    }

    // Delete image from Cloudinary if it exists
    if (candidate.imageUrl && candidate.imageUrl.includes("cloudinary.com")) {
      try {
        // Extract public_id from Cloudinary URL
        const urlParts = candidate.imageUrl.split("/");
        const uploadIndex = urlParts.indexOf("upload");
        if (uploadIndex !== -1 && uploadIndex < urlParts.length - 1) {
          // Get everything after /upload/ and remove file extension
          const publicIdParts = urlParts.slice(uploadIndex + 2);
          const publicIdWithExt = publicIdParts.join("/");
          const publicId = publicIdWithExt.substring(
            0,
            publicIdWithExt.lastIndexOf("."),
          );

          await cloudinary.uploader.destroy(publicId);
        }
      } catch (error) {
        // Log error but don't fail the deletion
        console.error("Error deleting image from Cloudinary:", error);
      }
    }

    await prisma.candidate.delete({
      where: { id: candidateId },
    });

    revalidatePath("/admin");
    revalidatePath(`/elections/${candidate.electionId}`);

    return { success: true, message: "Candidate deleted successfully" };
  } catch (error) {
    console.error("Error deleting candidate:", error);
    return { success: false, error: "Failed to delete candidate" };
  }
}
