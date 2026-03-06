"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import { deleteCandidate } from "@/app/actions/candidate";
import { Trash2, User } from "lucide-react";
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
}

export function CandidateCard({ candidate, voteCount }: CandidateCardProps) {
  const router = useRouter();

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
        <Button
          variant="destructive"
          size="sm"
          onClick={handleDelete}
          className="w-full"
        >
          <Trash2 className="h-4 w-4 mr-2" />
          Delete Candidate
        </Button>
      </CardContent>
    </Card>
  );
}
