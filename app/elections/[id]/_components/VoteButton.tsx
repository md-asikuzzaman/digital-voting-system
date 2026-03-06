"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { castVote } from "@/app/actions/vote";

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
    if (!confirm(`Are you sure you want to vote for ${candidateName}?`)) {
      return;
    }

    setIsLoading(true);

    try {
      const result = await castVote(candidateId, electionId);

      if (result.success) {
        toast.success(result.message || "Vote cast successfully!");
        router.refresh();
      } else {
        toast.error(result.error || "Failed to cast vote");
      }
    } catch (error) {
      toast.error("An unexpected error occurred");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <Button onClick={handleVote} disabled={isLoading} className="w-full">
      {isLoading ? "Voting..." : "Vote for this Candidate"}
    </Button>
  );
}
