"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { deleteCandidate, updateCandidate } from "@/app/actions/candidate";
import { Edit3, Trash2, User } from "lucide-react";
import Image from "next/image";

interface CandidateCardProps {
  candidate: {
    id: string;
    name: string;
    description: string | null;
    imageUrl: string | null;
    votesCount: number;
  };
  voteCount: number;
  canManage?: boolean;
}

export function CandidateCard({
  candidate,
  voteCount,
  canManage = true,
}: CandidateCardProps) {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [name, setName] = useState(candidate.name);
  const [description, setDescription] = useState(candidate.description ?? "");
  const [imageUrl, setImageUrl] = useState(candidate.imageUrl ?? "");

  useEffect(() => {
    if (isEditing) {
      setName(candidate.name);
      setDescription(candidate.description ?? "");
      setImageUrl(candidate.imageUrl ?? "");
    }
  }, [candidate, isEditing]);

  async function handleSave() {
    setIsSaving(true);

    try {
      const result = await updateCandidate(candidate.id, {
        name: name.trim(),
        description: description.trim(),
        imageUrl: imageUrl.trim() || undefined,
      });

      if (result.success) {
        toast.success(result.message);
        setIsEditing(false);
        router.refresh();
      } else {
        toast.error(result.error);
      }
    } catch (error) {
      toast.error("Failed to update candidate");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDelete() {
    if (!confirm(`Are you sure you want to delete ${candidate.name}?`)) {
      return;
    }

    try {
      const result = await deleteCandidate(candidate.id);
      if (result.success) {
        toast.success(result.message);
        router.refresh();
      } else {
        toast.error(result.error);
      }
    } catch (error) {
      toast.error("Failed to delete candidate");
    }
  }

  const detailsDisabled = !canManage;

  return (
    <Card className="overflow-hidden">
      <CardHeader className="p-0">
        {candidate.imageUrl ? (
          <div className="relative w-full h-48 bg-muted">
            <Image
              src={candidate.imageUrl}
              alt={candidate.name}
              fill
              className="object-cover"
            />
          </div>
        ) : (
          <div className="w-full h-48 bg-muted flex items-center justify-center">
            <User className="h-16 w-16 text-muted-foreground" />
          </div>
        )}
      </CardHeader>
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-2">
          <CardTitle className="text-lg">{candidate.name}</CardTitle>
          <Badge variant="secondary">{voteCount} votes</Badge>
        </div>
        {candidate.description && (
          <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
            {candidate.description}
          </p>
        )}

        <div className="flex gap-2">
          <Dialog open={isEditing} onOpenChange={setIsEditing}>
            <DialogTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="flex-1"
                disabled={detailsDisabled}
              >
                <Edit3 className="h-4 w-4 mr-2" />
                Edit
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Edit Candidate</DialogTitle>
                <DialogDescription>
                  Update the candidate details for this upcoming election.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Name</label>
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Description</label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={4}
                    className="flex min-h-24 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Image URL</label>
                  <Input
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://..."
                  />
                  <p className="text-xs text-muted-foreground">
                    Leave empty to remove the photo.
                  </p>
                </div>
              </div>

              <DialogFooter>
                <Button variant="outline" onClick={() => setIsEditing(false)}>
                  Cancel
                </Button>
                <Button onClick={handleSave} disabled={isSaving}>
                  {isSaving ? "Saving..." : "Save Changes"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>

          <Button
            variant="destructive"
            size="sm"
            onClick={handleDelete}
            className="flex-1"
            disabled={detailsDisabled}
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Delete
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
