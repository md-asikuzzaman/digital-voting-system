"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { castVote } from "@/app/actions/vote";
import { toast } from "sonner";

interface VoteButtonProps {
  candidateId: string;
  candidateName: string;
  electionId: string;
}

export function VoteButton({
  candidateId,
  candidateName,
  electionId,
}: VoteButtonProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  async function handleVote() {
    if (!confirm(`Cast your vote for ${candidateName}? This cannot be undone.`)) {
      return;
    }

    setIsLoading(true);
    try {
      const result = await castVote(candidateId, electionId);
      if (result.success) {
        toast.success(result.message);
        router.refresh();
      } else {
        toast.error(result.error);
      }
    } catch (error) {
      console.error("Vote submission failed:", error);
      toast.error("Could not cast your vote. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Button onClick={handleVote} disabled={isLoading} className="w-full">
      {isLoading ? "Submitting vote..." : "Vote for this candidate"}
    </Button>
  );
}
