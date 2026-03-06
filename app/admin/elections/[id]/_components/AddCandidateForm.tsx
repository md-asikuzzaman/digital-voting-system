"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { createCandidate } from "@/app/actions/candidate";

interface AddCandidateFormProps {
  electionId: string;
}

export function AddCandidateForm({ electionId }: AddCandidateFormProps) {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setIsLoading(true);

    const formData = new FormData(e.currentTarget);

    try {
      const result = await createCandidate({
        name: formData.get("name") as string,
        description: formData.get("description") as string,
        imageUrl: formData.get("imageUrl") as string,
        electionId,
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
          <Label htmlFor="name">Candidate Name *</Label>
          <Input
            id="name"
            name="name"
            placeholder="e.g., John Doe"
            required
            minLength={2}
            disabled={isLoading}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="imageUrl">Photo URL (optional)</Label>
          <Input
            id="imageUrl"
            name="imageUrl"
            type="url"
            placeholder="https://example.com/photo.jpg"
            disabled={isLoading}
          />
        </div>
      </div>

      <div className="space-y-2">
        <Label htmlFor="description">Description (optional)</Label>
        <Input
          id="description"
          name="description"
          placeholder="Brief description or bio of the candidate"
          disabled={isLoading}
        />
      </div>

      <Button type="submit" disabled={isLoading}>
        {isLoading ? "Adding..." : "Add Candidate"}
      </Button>
    </form>
  );
}
