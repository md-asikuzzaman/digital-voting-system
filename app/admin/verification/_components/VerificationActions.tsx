"use client";

import { updateFaceVerificationStatus } from "@/app/actions/face-verification";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { useState } from "react";

export function VerificationActions({
  userId,
  status,
}: {
  userId: string;
  status: "unverified" | "pending" | "verified" | "rejected";
}) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);

  async function updateStatus(nextStatus: "pending" | "verified" | "rejected") {
    setSaving(true);
    try {
      const result = await updateFaceVerificationStatus(userId, nextStatus);
      if (!result.success) {
        toast.error(result.error);
        return;
      }
      toast.success(result.message);
      router.refresh();
    } catch (error) {
      console.error("Verification status update failed:", error);
      toast.error("Could not update verification status.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      {status !== "verified" && (
        <Button
          size="sm"
          disabled={saving}
          onClick={() => void updateStatus("verified")}
        >
          Approve
        </Button>
      )}
      {status !== "rejected" && (
        <Button
          size="sm"
          variant="outline"
          disabled={saving}
          onClick={() => void updateStatus("rejected")}
        >
          Reject
        </Button>
      )}
      {status !== "pending" && (
        <Button
          size="sm"
          variant="ghost"
          disabled={saving}
          onClick={() => void updateStatus("pending")}
        >
          Set pending
        </Button>
      )}
    </div>
  );
}
