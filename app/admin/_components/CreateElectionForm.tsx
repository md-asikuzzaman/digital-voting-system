"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { createElection } from "@/app/actions/election";

export function CreateElectionForm() {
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
      const result = await createElection({
        title: formData.get("title") as string,
        description: formData.get("description") as string,
        startDate: toUTCISOString(formData.get("startDate") as string),
        endDate: toUTCISOString(formData.get("endDate") as string),
      });

      if (result.success) {
        toast.success(result.message);
        (e.target as HTMLFormElement).reset();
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
    <form onSubmit={handleSubmit} className="space-y-4 max-w-2xl">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="title">Election Title *</Label>
          <Input
            id="title"
            name="title"
            placeholder="e.g., Student Council Election 2024"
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
            required
            disabled={isLoading}
          />
        </div>
      </div>

      <Button type="submit" disabled={isLoading}>
        {isLoading ? "Creating..." : "Create Election"}
      </Button>
    </form>
  );
}
