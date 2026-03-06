"use client";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { updateElectionStatus, deleteElection } from "@/app/actions/election";
import { MoreVertical } from "lucide-react";

interface ElectionActionsProps {
  electionId: string;
  currentStatus: "upcoming" | "active" | "finished";
}

export function ElectionActions({
  electionId,
  currentStatus,
}: ElectionActionsProps) {
  const router = useRouter();

  async function handleStatusChange(
    newStatus: "upcoming" | "active" | "finished",
  ) {
    try {
      const result = await updateElectionStatus(electionId, newStatus);
      if (result.success) {
        toast.success(result.message);
        router.refresh();
      } else {
        toast.error(result.error);
      }
    } catch (error) {
      toast.error("Failed to update election status");
    }
  }

  async function handleDelete() {
    if (
      !confirm(
        "Are you sure you want to delete this election? This will also delete all candidates and votes.",
      )
    ) {
      return;
    }

    try {
      const result = await deleteElection(electionId);
      if (result.success) {
        toast.success(result.message);
        router.refresh();
      } else {
        toast.error(result.error);
      }
    } catch (error) {
      toast.error("Failed to delete election");
    }
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm">
          <MoreVertical className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Actions</DropdownMenuLabel>
        <DropdownMenuSeparator />

        <DropdownMenuLabel className="text-xs text-muted-foreground font-normal">
          Update Status
        </DropdownMenuLabel>
        {currentStatus !== "upcoming" && (
          <DropdownMenuItem onClick={() => handleStatusChange("upcoming")}>
            Mark as Upcoming
          </DropdownMenuItem>
        )}
        {currentStatus !== "active" && (
          <DropdownMenuItem onClick={() => handleStatusChange("active")}>
            Mark as Active
          </DropdownMenuItem>
        )}
        {currentStatus !== "finished" && (
          <DropdownMenuItem onClick={() => handleStatusChange("finished")}>
            Mark as Finished
          </DropdownMenuItem>
        )}

        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleDelete} className="text-destructive">
          Delete Election
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
