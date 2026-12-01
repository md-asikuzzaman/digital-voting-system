"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { createElection, updateElection } from "@/app/actions/election";

type ElectionFormValues = {
  id: string;
  title: string;
  description: string | null;
  startDate: Date;
  endDate: Date;
};

function toLocalDateTimeValue(value: Date) {
  const date = new Date(value);
  date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
  return date.toISOString().slice(0, 16);
}

export function CreateElectionForm({
  election,
}: {
  election?: ElectionFormValues;
}) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  function toUTCISOString(value: string) {
    return new Date(value).toISOString();
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);

    try {
      const values = {
        title: formData.get("title") as string,
        description: formData.get("description") as string,
        startDate: toUTCISOString(formData.get("startDate") as string),
        endDate: toUTCISOString(formData.get("endDate") as string),
      };
      const result = election
        ? await updateElection(election.id, values)
        : await createElection(values);

      if (result.success) {
        toast.success(result.message);
        if (!election) {
          (e.target as HTMLFormElement).reset();
        }
        router.refresh();
      } else {
        toast.error(result.error);
      }
    } catch (error) {
      toast.error("An unexpected error occurred");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="title">Election Title *</Label>
          <Input
            id="title"
            name="title"
            placeholder="e.g., Student Council Election 2024"
            defaultValue={election?.title}
            required
            minLength={3}
            disabled={isLoading}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="description">Description</Label>
          <Input
            id="description"
            name="description"
            placeholder="Brief description of the election"
            defaultValue={election?.description ?? ""}
            disabled={isLoading}
          />
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="startDate">Start Date & Time *</Label>
          <Input
            id="startDate"
            name="startDate"
            type="datetime-local"
            defaultValue={
              election ? toLocalDateTimeValue(election.startDate) : undefined
            }
            required
            disabled={isLoading}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="endDate">End Date & Time *</Label>
          <Input
            id="endDate"
            name="endDate"
            type="datetime-local"
            defaultValue={
              election ? toLocalDateTimeValue(election.endDate) : undefined
            }
            required
            disabled={isLoading}
          />
        </div>
      </div>

      <Button type="submit" disabled={isLoading}>
        {isLoading
          ? election
            ? "Saving..."
            : "Creating..."
          : election
            ? "Save Changes"
            : "Create Election"}
      </Button>
    </form>
  );
}
