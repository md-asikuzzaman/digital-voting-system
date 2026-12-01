"use server";

import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import { z } from "zod";

const descriptorSchema = z.array(z.number().finite()).length(128);
const statusSchema = z.enum(["pending", "verified", "rejected"]);

export async function submitFaceVerification(descriptor: number[]) {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== "voter") {
    return { success: false, error: "Only signed-in voters can submit verification" };
  }

  const parsed = descriptorSchema.safeParse(descriptor);
  if (!parsed.success) {
    return { success: false, error: "Invalid face scan. Please try again." };
  }

  try {
    const [existingProfile, user] = await Promise.all([
      prisma.faceProfile.findUnique({ where: { userId: session.user.id }, select: { id: true } }),
      prisma.user.findUnique({ where: { id: session.user.id }, select: { role: true } }),
    ]);

    if (!user || user.role !== "voter") {
      return { success: false, error: "Your account could not be found." };
    }
    if (existingProfile) {
      return { success: false, error: "Face verification can only be submitted once." };
    }

    await prisma.faceProfile.create({
      data: {
        userId: session.user.id,
        descriptor: parsed.data,
      },
    });
    await prisma.user.update({
      where: { id: session.user.id },
      data: { faceStatus: "pending" },
    });

    revalidatePath("/profile");
    revalidatePath("/admin/verification");
    return { success: true, message: "Face scan submitted for admin review." };
  } catch (error) {
    console.error("Error submitting face verification:", error);
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === "P2002"
    ) {
      return {
        success: false,
        error: "Face verification can only be submitted once.",
      };
    }
    return { success: false, error: "Could not submit face verification." };
  }
}

export async function updateFaceVerificationStatus(
  userId: string,
  status: "pending" | "verified" | "rejected",
) {
  const session = await auth();
  if (!session?.user || session.user.role !== "admin") {
    return { success: false, error: "Unauthorized" };
  }

  const parsed = statusSchema.safeParse(status);
  if (!parsed.success || !userId) {
    return { success: false, error: "Invalid verification update." };
  }

  try {
    const admin = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: { role: true },
    });
    if (admin?.role !== "admin") {
      return { success: false, error: "Unauthorized" };
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, role: true, faceProfile: { select: { id: true } } },
    });
    if (!user || user.role !== "voter" || !user.faceProfile) {
      return { success: false, error: "Voter face submission not found." };
    }

    await prisma.user.update({
      where: { id: userId },
      data: { faceStatus: parsed.data },
    });

    revalidatePath("/admin/verification");
    revalidatePath("/profile");
    revalidatePath("/dashboard");
    return { success: true, message: `Face verification marked ${parsed.data}.` };
  } catch (error) {
    console.error("Error updating face verification status:", error);
    return { success: false, error: "Could not update verification status." };
  }
}
